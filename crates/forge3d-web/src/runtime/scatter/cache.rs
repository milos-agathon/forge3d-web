//! Device-owned jobs. Completion only fills a private slot, never a scene.
use super::*;
use js_sys::Promise;
use std::{
    cell::{OnceCell, RefCell},
    collections::HashMap,
    rc::Rc,
};
use wasm_bindgen::JsValue;
use wgpu::{util::TextureBlitter, RenderPipeline, TextureFormat as Format};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub(super) enum Key {
    World {
        features: ShaderFeatures,
        format: Format,
        capture: Option<CapturePass>,
        samples: u32,
        depth: bool,
        linear: bool,
        optical: Option<u32>,
    },
    Pick(ShaderFeatures,u32),
    Ground(ShaderFeatures,u32),
    Resolve(u32),
    Shadow(ShaderFeatures, i32, u32, u32),
    Mip(Format),
    Blit(Format),
}
impl Key {
    pub(super) fn world(
        features: ShaderFeatures,
        format: Format,
        capture: Option<CapturePass>,
        samples: u32,
        depth: bool,
        linear: bool,
        optical: Option<f32>,
    ) -> Self {
        Self::World {
            features,
            format,
            capture,
            samples,
            depth,
            linear,
            optical: optical.map(f32::to_bits),
        }
    }
    pub(super) fn shadow(features: ShaderFeatures, b: wgpu::DepthBiasState) -> Self {
        Self::Shadow(
            features,
            b.constant,
            b.slope_scale.to_bits(),
            b.clamp.to_bits(),
        )
    }
}

pub(super) enum Product {
    Draw(RenderPipeline),
    Blit(TextureBlitter),
}
#[cfg(target_arch = "wasm32")]
pub(super) type Job =
    std::pin::Pin<Box<dyn std::future::Future<Output = Result<Product, JsValue>>>>;
#[cfg(not(target_arch = "wasm32"))]
pub(super) type Job = Product;

pub(super) fn compile(device: &wgpu::Device, desc: &wgpu::RenderPipelineDescriptor<'_>) -> Job {
    #[cfg(target_arch = "wasm32")]
    {
        let job = device.create_webgpu_render_pipeline_async(desc);
        Box::pin(async move { job.await.map(Product::Draw) })
    }
    #[cfg(not(target_arch = "wasm32"))]
    Product::Draw(device.create_render_pipeline(desc))
}

fn blit(device: &wgpu::Device, format: Format) -> Job {
    #[cfg(target_arch = "wasm32")]
    {
        let (job, finish) = wgpu::util::TextureBlitterBuilder::new(device, format)
            .build_with(|desc| device.create_webgpu_render_pipeline_async(desc));
        Box::pin(async move { job.await.map(|p| Product::Blit(finish(p))) })
    }
    #[cfg(not(target_arch = "wasm32"))]
    Product::Blit(TextureBlitter::new(device, format))
}

#[derive(Default)]
struct Generation {
    keys: Vec<Key>,
    id: u32,
}
impl Generation {
    fn select(&mut self, keys: Vec<Key>) -> u32 {
        if keys != self.keys {
            self.keys = keys;
            self.id = self.id.wrapping_add(1);
        }
        self.id
    }
}

type ResultCell = OnceCell<Result<Product, JsValue>>;
struct Slot {
    result: Rc<ResultCell>,
    #[cfg(target_arch = "wasm32")]
    done: Promise,
}
#[derive(Default)]
pub(in crate::runtime) struct Cache {
    encoding_miss: std::cell::Cell<bool>,
    jobs: RefCell<HashMap<Key, Slot>>,
    generation: RefCell<Generation>,
    #[cfg(target_arch = "wasm32")]
    lanes: RefCell<[Option<Promise>; 2]>,
}

pub(in crate::runtime) struct Preparation {
    generation: u32,
    pending: Vec<(Promise, std::rc::Weak<ResultCell>)>,
    failure: Option<std::rc::Weak<ResultCell>>,
}
impl Preparation {
    pub(in crate::runtime) fn usable(&self) -> Result<bool, WebError> {
        if self.failure.is_some() {
            return Err(invalid("Object pipeline compilation failed").with_reason("failed"));
        }
        Ok(self.pending.is_empty())
    }
    pub(in crate::runtime) fn require(&self) -> Result<(), WebError> {
        Self::require_usable(self.usable()?)
    }
    fn require_usable(usable: bool) -> Result<(), WebError> {
        if usable {
            Ok(())
        } else {
            Err(invalid("Object pipelines pending").with_reason("pending"))
        }
    }
    pub(in crate::runtime) fn js(self) -> Result<JsValue, JsValue> {
        let obj = js_sys::Object::new();
        let count = self.pending.len();
        let failed = self.failure.is_some();
        let ready = wasm_bindgen_futures::future_to_promise(async move {
            let mut failure =
                self.failure
                    .map(|slot| match slot.upgrade().as_ref().and_then(|s| s.get()) {
                        Some(Err(e)) => e.clone(),
                        _ => "Object pipeline cache retired".into(),
                    });
            for (promise, slot) in self.pending {
                if let Err(e) = wasm_bindgen_futures::JsFuture::from(promise).await {
                    failure.get_or_insert(e);
                }
                match slot.upgrade().as_ref().and_then(|s| s.get()) {
                    Some(Ok(_)) => {}
                    Some(Err(e)) => {
                        failure.get_or_insert(e.clone());
                    }
                    None => {
                        failure.get_or_insert_with(|| "Object pipeline cache retired".into());
                    }
                }
            }
            match failure {
                Some(e) => Err(e),
                None => Ok(JsValue::UNDEFINED),
            }
        });
        js_sys::Reflect::set(&obj, &"generation".into(), &self.generation.into())?;
        js_sys::Reflect::set(&obj, &"pending".into(), &count.into())?;
        js_sys::Reflect::set(&obj, &"failed".into(), &failed.into())?;
        js_sys::Reflect::set(&obj, &"ready".into(), &ready)?;
        Ok(obj.into())
    }
}

impl Cache {
    // Seed both pick lanes before their first job. Display lanes stay independent.
    #[cfg(target_arch = "wasm32")]
    pub(in crate::runtime) fn wait_for_warmup(&self, done: Promise) {
        self.lanes.borrow_mut().fill(Some(done));
    }

    fn start(&self, r: &Forge3DRuntime, k: Key, index: usize) -> Slot {
        let result = Rc::new(OnceCell::new());
        let make = factory(r, k);
        #[cfg(target_arch = "wasm32")]
        {
            let mut lanes = self.lanes.borrow_mut();
            let lane = &mut lanes[index % 2];
            let previous = lane.take();
            let weak = Rc::downgrade(&result);
            // Internal barriers always settle successfully, including for implicit render
            // requests with no JS listener. Only public readiness propagates errors.
            let done = wasm_bindgen_futures::future_to_promise(async move {
                if let Some(p) = previous {
                    wasm_bindgen_futures::JsFuture::from(p).await?;
                }
                if weak.strong_count() > 0 {
                    let value = make().await;
                    if let Some(slot) = weak.upgrade() {
                        let _ = slot.set(value);
                    }
                }
                Ok(JsValue::UNDEFINED)
            });
            *lane = Some(done.clone());
            Slot { result, done }
        }
        #[cfg(not(target_arch = "wasm32"))]
        {
            let _ = index;
            let _ = result.set(Ok(make()));
            Slot { result }
        }
    }
    // The preview always resolves to half precision, even on a terrain-only
    // frame. Queue this small job before uploads and object specializations
    // can delay the first presentation. Never wait for it at device startup.
    #[cfg(target_arch = "wasm32")]
    pub(in crate::runtime) fn prime_preview_resolve(&self, r: &Forge3DRuntime) {
        let key = Key::Blit(Format::Rgba16Float);
        self.jobs
            .borrow_mut()
            .entry(key)
            .or_insert_with(|| self.start(r, key, 0));
    }

    pub(in crate::runtime) fn prepare(&self, r: &Forge3DRuntime) -> Result<Preparation, WebError> {
        Ok(self.prepare_keys(plan(r)?, |key, index| self.start(r, key, index)))
    }

    // A separate Cache owns the generation, job lanes and failures. Only replay
    // features already installed on the submitted frame.
    pub(in crate::runtime) fn prepare_pick(&self, r: &Forge3DRuntime) -> Preparation {
        let mut keys = Vec::new();
        if r.picking && (r.terrain.is_some() || r.scatter.is_some()) {
            let n = pick::samples(r);
            keys.push(Key::Resolve(n));
            if let Some(t) = &r.terrain {
                keys.push(Key::Ground(t.features, n));
            }
            if let Some(s) = &r.scatter {
                keys.push(Key::Pick(s.features, n));
            }
        }
        self.prepare_keys(keys, |key, index| self.start(r, key, index))
    }

    fn prepare_keys(
        &self,
        keys: Vec<Key>,
        mut start: impl FnMut(Key, usize) -> Slot,
    ) -> Preparation {
        let mut jobs = self.jobs.borrow_mut();
        let mut state = Preparation {
            generation: self.generation.borrow_mut().select(keys.clone()),
            pending: vec![],
            failure: None,
        };
        for key in keys {
            let index = jobs.len();
            let slot = jobs.entry(key).or_insert_with(|| start(key, index));
            match slot.result.get() {
                Some(Ok(_)) => {}
                Some(Err(_)) => state.failure = Some(Rc::downgrade(&slot.result)),
                #[cfg(target_arch = "wasm32")]
                None => state
                    .pending
                    .push((slot.done.clone(), Rc::downgrade(&slot.result))),
                #[cfg(not(target_arch = "wasm32"))]
                None => unreachable!(),
            }
        }
        state
    }
    // Pass encoders cannot submit independently. Discard the entire frame on
    // an unexpected miss, including offline samples and readback frames.
    pub(in crate::runtime) fn begin_encoding(&self) {
        self.encoding_miss.set(false);
    }

    pub(in crate::runtime) fn check_encoding(&self) -> Result<(), WebError> {
        if self.encoding_miss.get() {
            return Err(invalid("Object pipeline missing during encoding")
                .with_reason("missing_during_encoding"));
        }
        Ok(())
    }

    pub(super) fn pipeline(&self, key: Key) -> Option<RenderPipeline> {
        let jobs = self.jobs.borrow();
        let Some(Ok(Product::Draw(p))) = jobs.get(&key).and_then(|slot| slot.result.get()) else {
            self.encoding_miss.set(true);
            return None;
        };
        Some(p.clone())
    }
    pub(in crate::runtime) fn copy(
        &self,
        device: &wgpu::Device,
        encoder: &mut wgpu::CommandEncoder,
        source: &wgpu::TextureView,
        output: &wgpu::TextureView,
    ) {
        let jobs = self.jobs.borrow();
        let key = Key::Blit(output.texture().format());
        let Some(Ok(Product::Blit(b))) = jobs.get(&key).and_then(|slot| slot.result.get()) else {
            self.encoding_miss.set(true);
            return;
        };
        b.copy(device, encoder, source, output);
    }
}

fn plan(r: &Forge3DRuntime) -> Result<Vec<Key>, WebError> {
    let mut keys = vec![];
    let mut add = |key| {
        if !keys.contains(&key) {
            keys.push(key)
        }
    };
    let fmt = r.surface_state.as_ref().map(|s| s.config.format);
    let Some(s) = &r.scatter else {
        if r.postfx.is_some()
            && r.scene.is_none()
            && r.environment.is_none()
            && r.clear_color == [0.0; 4]
            && r.terrain
                .as_ref()
                .is_some_and(|t| t.material.multisample_coverage)
        {
            add(Key::Blit(if r.transmission_preview.is_some() {
                Format::Rgba16Float
            } else {
                Format::Rgba32Float
            }));
        }
        return Ok(keys);
    };
    let fmt = fmt.ok_or_else(|| invalid("missing surface"))?;
    let f = crate::runtime::shader_variants::runtime_lighting_features(r)?;
    let capture = if f.capture_blend() {
        Format::Rgba16Float
    } else {
        Format::Rgba32Float
    };
    let materials = &r.lighting.as_ref().unwrap().material_state;
    // Plan from authored batches, including temporarily culled draws.
    let sampled = r.scene.is_none() && r.environment.is_none();
    let coverage = sampled
        && s.batches.iter().any(|b| {
            scatter_material(&b.input, materials)
                .is_some_and(|m| m.raster.alpha != MaterialAlpha::Legacy)
        });
    let glass = s.batches.iter().any(|b| transmissive(&b.input, materials));
    let preview = r.transmission_preview.filter(|_| sampled && glass);
    let exposure = preview.map_or(0.0, |p| p.exposure_scale);
    for depth in [true, false] {
        add(Key::world(f, fmt, None, 1, depth, false, None));
        add(Key::world(
            f,
            fmt,
            Some(CapturePass::Primary),
            1,
            depth,
            false,
            None,
        ));
        if coverage {
            let target = if r.postfx.is_some() {
                Format::Rgba16Float
            } else {
                fmt
            };
            add(Key::world(f, target, None, 4, depth, false, None));
            add(Key::Blit(if r.postfx.is_some() { capture } else { fmt }));
            if glass {
                add(Key::world(
                    f,
                    target,
                    None,
                    4,
                    depth,
                    false,
                    Some(if r.postfx.is_some() { exposure } else { 0.0 }),
                ));
            }
        }
        if glass {
            if preview.is_some() {
                add(Key::world(
                    f,
                    Format::Rgba16Float,
                    None,
                    4,
                    depth,
                    true,
                    None,
                ));
            }
            add(Key::world(
                f,
                capture,
                Some(CapturePass::Primary),
                1,
                depth,
                false,
                Some(exposure),
            ));
            add(Key::Mip(if preview.is_some() {
                Format::Rgba16Float
            } else {
                capture
            }));
            if r.postfx.is_none() {
                add(Key::world(f, fmt, None, 1, depth, false, Some(0.0)));
                add(Key::Mip(if preview.is_some() {
                    Format::Rgba16Float
                } else {
                    fmt
                }));
                add(Key::Blit(fmt));
            }
        }
    }
    add(Key::world(
        f,
        fmt,
        Some(CapturePass::Surface),
        1,
        true,
        false,
        None,
    ));
    if let Some((_, bias)) = r.shadows.as_ref().and_then(|s| s.scatter_depth()) {
        if s.batches.iter().any(|b| b.input.casts_shadow) {
            add(Key::shadow(f, bias));
        }
    }
    Ok(keys)
}

// Layout profiles are fixed per variant: standard, optical, cascade, mip or blit.
// Keep only immutable device handles while queued, never a borrow of the scene.
fn factory(r: &Forge3DRuntime, k: Key) -> Box<dyn FnOnce() -> Job> {
    let device = r.context.as_ref().unwrap().device.clone();
    match k {
        Key::Resolve(n) => return Box::new(move || pick::resolve_job(&device,n)),
        Key::Ground(f,n) => {
            let layout = r.terrain_pipeline_cache.as_ref().unwrap().layout_for(f).clone();
            return Box::new(move || pick::ground_job(&device,&layout,f,n));
        }
        Key::Blit(fmt) => return Box::new(move || blit(&device, fmt)),
        Key::Mip(fmt) => return Box::new(move || transmission::mip_pipeline(&device, fmt)),
        _ => {}
    }
    let s = r.scatter.as_ref().unwrap();
    let lighting = r.lighting.as_ref().unwrap().bind_group_layout.clone();
    let textures = r.textures.as_ref().unwrap();
    // The device limit is fixed for the lifetime of this pipeline cache.
    let sampled = device.limits().max_sampled_textures_per_shader_stage;
    let (camera, maps, last) = match k {
        Key::Shadow(..) => (
            s.layout.clone(),
            textures.bind_group_layout.clone(),
            r.shadows
                .as_ref()
                .unwrap()
                .scatter_depth()
                .unwrap()
                .0
                .clone(),
        ),
        Key::World {
            optical: Some(_), ..
        } => (
            pipeline::camera_layout(&device, true),
            textures.transmission_bind_group_layout.clone(),
            r.ibl.as_ref().unwrap().bind_group_layout.clone(),
        ),
        _ => (
            s.layout.clone(),
            textures.scatter_bind_group_layout.clone(),
            r.ibl.as_ref().unwrap().bind_group_layout.clone(),
        ),
    };
    Box::new(move || {
        let layouts = [&camera, &lighting, &maps, &last];
        let module = |source: String| {
            device.create_shader_module(wgpu::ShaderModuleDescriptor {
                label: Some("scatter-shader"),
                source: wgpu::ShaderSource::Wgsl(source.into()),
            })
        };
        match k {
            Key::Pick(f,n) => pick::object_job(&device, layouts, f.with_scatter_limit(sampled), n),
            Key::Shadow(f, constant, slope, clamp) => pipeline::create_shadow(
                &device,
                layouts,
                &module(shader::shader(f.with_capture())),
                wgpu::DepthBiasState {
                    constant,
                    slope_scale: f32::from_bits(slope),
                    clamp: f32::from_bits(clamp),
                },
            ),
            Key::World {
                features,
                format,
                capture,
                samples,
                depth,
                linear,
                optical,
            } => {
                let features = features.with_scatter_limit(sampled);
                let f = if optical.is_some() {
                    features.with_transmission()
                } else {
                    features
                };
                let f = if capture.is_some() {
                    f.with_capture()
                } else {
                    f
                };
                let shader = module(shader::output_shader(
                    f,
                    linear,
                    f32::from_bits(optical.unwrap_or(0)),
                ));
                pipeline::create(
                    &device,
                    layouts,
                    &shader,
                    format,
                    capture,
                    features.capture_blend(),
                    depth,
                    samples,
                )
            }
            _ => unreachable!(),
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn specialization_is_exact() {
        let key = |linear, exposure| {
            Key::world(
                ShaderFeatures::ALL,
                Format::Rgba16Float,
                None,
                4,
                true,
                linear,
                exposure,
            )
        };
        assert_ne!(key(false, None), key(true, None));
        assert_ne!(key(false, None), key(false, Some(0.0)));
        assert_ne!(
            key(false, Some(1.0)),
            key(false, Some(f32::from_bits(1.0f32.to_bits() + 1)))
        );
        let bias = wgpu::DepthBiasState::default();
        assert_ne!(
            Key::shadow(ShaderFeatures::ALL, bias),
            Key::shadow(
                ShaderFeatures::ALL,
                wgpu::DepthBiasState {
                    constant: 1,
                    ..bias
                }
            )
        );
    }

    #[test]
    fn restoring_display_reuses_slots_but_retires_marker_generation() {
        let cache = Cache::default();
        let key = Key::Mip(Format::Rgba16Float);
        let display = cache.generation.borrow_mut().select(vec![key]);
        assert_eq!(cache.generation.borrow_mut().select(vec![key]), display);
        let marker = cache.generation.borrow_mut().select(vec![]);
        let restored = cache.generation.borrow_mut().select(vec![key]);
        assert_ne!(marker, restored);
        assert_ne!(display, restored);
    }

    #[cfg(not(target_arch = "wasm32"))]
    #[test]
    fn failed_job_is_shared_across_scene_swaps_and_retired_with_the_device() {
        let cache = Cache::default();
        let key = Key::Blit(Format::Rgba16Float);
        let mut attempts = 0;
        let mut start = |_, _| {
            attempts += 1;
            Slot {
                result: Rc::new(OnceCell::from(Err(JsValue::NULL))),
            }
        };
        let first = cache.prepare_keys(vec![key], &mut start);
        assert!(first.require().is_err());
        let again = cache.prepare_keys(vec![key], &mut start);
        assert_eq!(first.generation, again.generation);
        assert!(again.usable().is_err());
        assert!(cache.prepare_keys(vec![], &mut start).require().is_ok());
        let restored = cache.prepare_keys(vec![key], &mut start);
        assert_ne!(first.generation, restored.generation);
        assert!(restored.require().is_err());
        assert_eq!(attempts, 1);
        let completion = Rc::downgrade(&cache.jobs.borrow()[&key].result);
        drop(cache);
        assert!(completion.upgrade().is_none());
    }

    #[test]
    fn abandoned_miss_does_not_poison_next_encode() {
        let cache = Cache::default();
        cache.begin_encoding();
        assert!(cache.pipeline(Key::Mip(Format::Rgba16Float)).is_none());
        // Early error before the usual end-of-frame check.
        cache.begin_encoding();
        cache.check_encoding().unwrap();
    }

    #[test]
    fn missing_pipeline_reports_encoding_reason() {
        let cache = Cache::default();
        cache.begin_encoding();
        assert!(cache.pipeline(Key::Mip(Format::Rgba16Float)).is_none());
        assert_eq!(
            cache.check_encoding().unwrap_err().reason,
            Some("missing_during_encoding")
        );
    }

    #[test]
    fn pending_readback_can_be_retried() {
        assert_eq!(
            Preparation::require_usable(false).unwrap_err().reason,
            Some("pending")
        );
    }

    #[test]
    fn failed_frame_never_submits() {
        let state = Preparation {
            generation: 1,
            pending: vec![],
            failure: Some(std::rc::Weak::new()),
        };
        assert!(state.usable().is_err());
        assert_eq!(state.require().unwrap_err().reason, Some("failed"));
    }
}
