// Run with the installed browser facade, including its wasm-bindgen bridge.
export async function testObjectPicking(api) {
  const canvas = document.createElement("canvas");
  const web = await api.Forge3DRuntime.create(canvas, {
    width: 128, height: 128, devicePixelRatio: 1, clearColor: [0,0,0,0],
  });
  const errors = [], results = [];
  const device = canvas.getContext("webgpu").getConfiguration().device;
  device.addEventListener("uncapturederror", event => errors.push(event.error.message));
  const assert = (ok, name) => { if (!ok) throw Error(name + " " + JSON.stringify(errors)); };
  const display = async () => {
    for (let i=0; i<5; i++) {
      await web.prepareObjectPipelines().ready;
      if (web.render()) return;
    }
    throw Error("No submitted frame");
  };
  const check = async (name, expected, x=64, y=64) => {
    await web.preparePickPipelines().ready;
    const hit = await web.pickPixel(web.submittedFrame,x,y);
    results.push({name,hit});
    assert((hit?.id ?? 0) === expected && (!hit || hit.depth > 0 && hit.depth < 1), name + " " + JSON.stringify(hit));
  };
  const quad = (height, materialIndex, uv=.25) => new api.MeshLayer({
    positions: Float32Array.of(-1,height,1, 1,height,1, 1,height,-1, -1,height,-1),
    normals: Float32Array.of(0,1,0,0,1,0,0,1,0,0,1,0),
    uvs: new Float32Array(8).fill(uv), indices: Uint32Array.of(0,1,2,0,2,3),
  }, {materialIndex}).toBatch();
  try {
    const warmup = Promise.withResolvers();
    const compilePick = device.createRenderPipelineAsync;
    const picks = [];
    device.createRenderPipelineAsync = function (desc) {
      if (desc.label?.startsWith("pick-")) picks.push(desc.label);
      return compilePick.call(this, desc);
    };
    web.enableObjectPicking(warmup.promise);
    const camera = {position:[0,8,0],target:[0,0,0],up:[0,0,-1],fovYDegrees:60,near:.1,far:100};
    web.setCamera(camera);
    const m = new api.MaterialCollection();
    const set = (id, opts) => m.set(id,{id,doubleSided:true,...opts});
    set("solid",{alphaMode:"opaque"});
    set("transparent",{alphaMode:"blend",baseColor:[1,0,0,.2]});
    set("invisible",{alphaMode:"blend",baseColor:[1,0,0,0]});
    set("glass",{alphaMode:"opaque",transmissionFactor:.85,metallic:0});
    set("leaf",{alphaMode:"mask",alphaCutoff:.5,textures:{baseColor:{
      width:2,height:2,format:"rgba8unorm-srgb",colorSpace:"srgb",
      data:Uint8Array.of(255,255,255,0,255,255,255,255,255,255,255,0,255,255,255,255)
    }}});
    web.setMaterials(m.snapshot());
    web.setScatterBatches([quad(1,0)]);
    await display();
    const waiting = web.preparePickPipelines();
    await new Promise(resolve => setTimeout(resolve, 20));
    assert(waiting.pending > 0 && !picks.length, "pick jobs must wait for warm-up");
    warmup.resolve();
    await waiting.ready;
    assert(picks.length > 0, "pick jobs did not resume");
    delete device.createRenderPipelineAsync;
    const base=web.getMemoryReport().currentBytes;
    await check("single sample instance",0x100000);
    // Slot zero is the implicit legacy material. Slot one is authored opaque.
    const allocated = () => web.getMemoryReport().currentBytes;
    assert(allocated() === base+128*128*8+64,"legacy allocation " + (allocated()-base));
    web.setScatterBatches([quad(1,1)]);
    await display();
    const before = allocated();
    await check("authored opaque MSAA",0x100000);
    assert(allocated() === before+128*128*8*3,"four samples replace one " + (allocated()-before));
    await check("background",0,4,4);
    web.setTerrain({width:5,height:5,heights:new Float32Array(25),domain:[0,1],spacing:[1,1],exaggeration:1});
    const layers=new api.VectorLayers();
    layers.add({name:"decoration",features:[{id:99,kind:"point",position:[0,3,0]}],
      style:{color:[1,0,0,1],pointSize:20}});
    web.setVectorLayers(layers);
    for(const [name,slot,uv,expected] of [
      ["opaque",1,.25,42], ["blended foreground",2,.25,42], ["zero alpha",3,.25,17],
      ["transmissive",4,.25,42], ["masked hole",5,.25,17], ["masked solid",5,.75,42]
    ]) {
      web.setScatterBatches([quad(1,1),quad(2,slot,uv)],[[[4,17]],[[4,42]]]);
      await display();
      await check(name,expected);
    }
    web.setScatterBatches([quad(1,1),quad(1,1)],[[[4,42]],[[4,17]]]);
    await display();
    await check("equal depth follows last draw",17);
    const stale=web.submittedFrame;
    web.setScatterBatches([quad(-1,1)],[[[4,42]]]);
    await display();
    await check("terrain occludes object and ignores decoration",1);
    assert(await web.pickPixel(stale,64,64).then(()=>false,e=>e.details?.reason==="stale_frame"),"stale");
    web.setScatterBatches([]);
    await display();
    await check("hidden owners absent",1);
    web.resize({width:96,height:96,devicePixelRatio:1});
    await display();
    const resized=web.getMemoryReport().currentBytes;
    await check("resized terrain",1,48,48);
    assert(web.getMemoryReport().currentBytes===resized+96*96*8+64,"resize releases target");
    const rejected = async reason => {
      const error = await web.pickPixel(web.submittedFrame,48,48).then(() => null, e => e);
      assert(error?.details?.reason === reason, reason + " " + error);
      results.push({reason});
    };
    // Inject at submit, then at creation on the retry. Both must drop the target.
    const submit = device.queue.submit;
    device.queue.submit = function(commands) { return submit.call(this, [...commands, ...commands]); };
    try { await rejected("pick_validation"); } finally { device.queue.submit = submit; }
    assert(allocated() === resized, "invalid target released");
    const create = device.createTexture;
    device.createTexture = function(desc) {
      return create.call(this, desc.label === "pick-ids" ? {...desc, usage: 0} : desc);
    };
    try { await rejected("pick_validation"); } finally { device.createTexture = create; }
    const pop = device.popErrorScope;
    let pops = 0;
    device.popErrorScope = async function() {
      const index = ++pops;
      const actual = await pop.call(this);
      return index === 2 ? new GPUOutOfMemoryError("injected") : actual;
    };
    try { await rejected("pick_out_of_memory"); } finally { device.popErrorScope = pop; }
    assert(allocated() === resized, "OOM target released");
    await check("retry after validation and OOM",1,48,48);

    // Keep a new terrain variant unresolved across another presentation, then fail it.
    const compile = device.createRenderPipelineAsync;
    let fail;
    device.createRenderPipelineAsync = function(desc) {
      if (desc.label === "pick-terrain") return new Promise((_, reject) => { fail = reject; });
      return compile.call(this, desc);
    };
    const lights = new api.LightCollection();
    lights.add({type:"point", position:[1,3,1], range:10, color:[1,1,1], intensity:1});
    web.setLighting(lights.snapshot());
    await display();
    await new Promise(done => setTimeout(done, 0));
    const pick = web.preparePickPipelines();
    assert(fail && pick.pending && web.render(), "display while pick pending");
    await rejected("pending");
    fail(Error("injected pick compile failure"));
    await pick.ready.then(() => assert(false,"expected rejection"), e => assert(e.details.reason==="failed","pick failure"));
    device.createRenderPipelineAsync = compile;
    await display();
    await rejected("failed");
    const scene = new api.Forge3DScene();
    scene.addGroundPlane({name:"occluder",size:[2,2],color:[1,1,1,1]});
    web.setScene(scene.snapshot());
    await display();
    await rejected("world_geometry");
    assert(!errors.length,"GPU validation");
    // A real WASM preparation joins both lane futures. Neither the owner
    // nor the warm-up will resolve the barrier after disposal.
    const blocked = await api.Forge3DRuntime.create(document.createElement("canvas"), {
      width: 32, height: 32, devicePixelRatio: 1, clearColor: [0,0,0,0],
    });
    try {
      blocked.enableObjectPicking(new Promise(() => {}));
      blocked.setTerrain({width:5,height:5,heights:new Float32Array(25),domain:[0,1],spacing:[1,1],exaggeration:1});
      const jobs = blocked.preparePickPipelines();
      assert(jobs.pending >= 2, "both lanes queued");
      blocked.dispose();
      const retired = await Promise.race([
        jobs.ready.then(() => false, error => /cache retired/i.test(error.message)),
        new Promise(resolve => setTimeout(() => resolve(false), 1000)),
      ]);
      assert(retired, "pick lanes did not drain on disposal");
    } finally { blocked.dispose(); }
    return results;
  } finally { web.dispose(); }
}
