import { finite, scatterInvalid, validateScatterMesh, scatterMeshBounds, scatterTransformBounds, mergeScatterBounds, simplifyScatterMesh } from "./scatter-mesh.js";
import { MAX_MATERIALS } from "./materials.js";
import type { ScatterBatchInput, ScatterBatchSnapshot, ScatterWindInput, ScatterWindSnapshot, ScatterBounds, ScatterCluster, ScatterFrameStats, ScatterMemoryReport } from "./scatter-types.js";
export type * from "./scatter-types.js";
export { makeScatterTransform, TerrainScatterSource, seededScatterTransforms, gridScatterTransforms, bilinearScatterSample } from "./scatter-source.js";
export { simplifyScatterMesh, autoScatterLodLevels, scatterMeshBounds, scatterTransformBounds } from "./scatter-mesh.js";

const WIND: ScatterWindSnapshot = { enabled: false, directionDegrees: 0, speed: 1, amplitude: 0, rigidity: 0.5, bendStart: 0, bendExtent: 1, gustStrength: 0, gustFrequency: 0.3, fadeStart: 0, fadeEnd: 0 };
export class ScatterWindSettings {
  readonly #value: ScatterWindSnapshot;
  constructor(input: ScatterWindInput = {}) {
    if (input === null || typeof input !== "object" || Array.isArray(input)) scatterInvalid("wind must be an object");
    this.#value = { ...WIND, ...input };
    if (typeof this.#value.enabled !== "boolean") scatterInvalid("wind.enabled must be boolean");
    for (const [key, value] of Object.entries(this.#value)) if (key !== "enabled") finite(value as number, `wind.${key}`);
    const w = this.#value;
    for (const key of ["speed", "amplitude", "gustStrength", "gustFrequency", "fadeStart", "fadeEnd"] as const) finite(w[key], key, 0);
    finite(w.rigidity, "rigidity", 0, 1); finite(w.bendStart, "bendStart", 0, 1); finite(w.bendExtent, "bendExtent", Number.MIN_VALUE);
  }
  snapshot(): ScatterWindSnapshot { return { ...this.#value }; }
}
function validateTransform(t: Float32Array): void {
  t.forEach(x => finite(x, "transform"));
  if (t[12] !== 0 || t[13] !== 0 || t[14] !== 0 || t[15] !== 1) scatterInvalid("transforms must be affine row-major matrices");
  const det = t[0]! * (t[5]! * t[10]! - t[6]! * t[9]!) - t[1]! * (t[4]! * t[10]! - t[6]! * t[8]!) + t[2]! * (t[4]! * t[9]! - t[5]! * t[8]!);
  if (Math.abs(det) < 1e-12) scatterInvalid("transform linear matrix must be nonsingular");
}
function f32(value: number): number { return Math.fround(value); }
function nativeTransformPoint(m: ArrayLike<number>, p: ArrayLike<number>): [number, number, number] {
  return [0, 1, 2].map(row => {
    let value=f32(m[row*4]!*p[0]!);value=f32(value+f32(m[row*4+1]!*p[1]!));value=f32(value+f32(m[row*4+2]!*p[2]!));return f32(value+m[row*4+3]!);
  }) as [number, number, number];
}
function nativeDistance(a:readonly [number,number,number],b:readonly [number,number,number]):number {
  const x=f32(a[0]-b[0]),y=f32(a[1]-b[1]),z=f32(a[2]-b[2]);
  return f32(Math.sqrt(f32(f32(f32(x*x)+f32(y*y))+f32(z*z))));
}
function nativeTransformNormal(m: ArrayLike<number>, n: ArrayLike<number>): [number, number, number] {
  const a=m[0]!,b=m[1]!,c=m[2]!,d=m[4]!,e=m[5]!,f=m[6]!,g=m[8]!,h=m[9]!,i=m[10]!;
  const det=f32(f32(a*f32(e*i-f*h))-f32(b*f32(d*i-f*g))+f32(c*f32(d*h-e*g)));
  const cofactor=[f32(e*i-f*h),f32(f*g-d*i),f32(d*h-e*g),f32(c*h-b*i),f32(a*i-c*g),f32(b*g-a*h),f32(b*f-c*e),f32(c*d-a*f),f32(a*e-b*d)];
  const transformed=[0,1,2].map(row=>f32(f32(f32(cofactor[row*3]!*n[0]!)+f32(cofactor[row*3+1]!*n[1]!))+f32(cofactor[row*3+2]!*n[2]!))/det) as [number,number,number];
  const length=f32(Math.sqrt(f32(f32(transformed[0]*transformed[0])+f32(transformed[1]*transformed[1])+f32(transformed[2]*transformed[2]))));
  return length > 0 ? transformed.map(value=>f32(value/length)) as [number,number,number] : [0,0,0];
}
function meshOriginRadius(mesh: ScatterBatchSnapshot["levels"][number]["mesh"]): number {
  let radius=0;
  for(let offset=0;offset<mesh.positions.length;offset+=3){
    const x=mesh.positions[offset]!,y=mesh.positions[offset+1]!,z=mesh.positions[offset+2]!;
    radius=Math.max(radius,f32(Math.sqrt(f32(f32(f32(x*x)+f32(y*y))+f32(z*z)))));
  }
  return radius;
}
function maxInstanceScale(m:ArrayLike<number>):number {
  const axis=(a:number,b:number,c:number)=>f32(Math.sqrt(f32(f32(f32(a*a)+f32(b*b))+f32(c*c))));
  return Math.max(axis(m[0]!,m[4]!,m[8]!),axis(m[1]!,m[5]!,m[9]!),axis(m[2]!,m[6]!,m[10]!));
}
function clusters(snapshot: ScatterBatchSnapshot): ScatterCluster[] {
  if (!snapshot.hlod) return [];
  const cells = new Map<string, number[]>(), radius = snapshot.hlod.clusterRadius;
  for (let i = 0; i < snapshot.transforms.length / 16; i++) {
    const key = `${Math.floor(snapshot.transforms[i * 16 + 3]! / radius)}:${Math.floor(snapshot.transforms[i * 16 + 7]! / radius)}:${Math.floor(snapshot.transforms[i * 16 + 11]! / radius)}`;
    const cell = cells.get(key); if (cell) cell.push(i); else cells.set(key, [i]);
  }
  const source = snapshot.levels[snapshot.levels.length - 1]!.mesh, baseRadius=meshOriginRadius(source), result:ScatterCluster[]=[];
  for(const ids of cells.values()) {
    if(ids.length<2)continue;
    const positions: number[] = [], normals:number[] = [], uvs:number[] = [], tangents:number[] = [], indices: number[] = [], allBounds: ScatterBounds[] = [];
    const centerSum:[number,number,number]=[0,0,0];
    for (const id of ids) {
      const m = snapshot.transforms.subarray(id * 16, id * 16 + 16), offset = positions.length / 3;
      for (let i = 0; i < source.positions.length; i += 3) {
        positions.push(...nativeTransformPoint(m, source.positions.subarray(i, i + 3)));
        const normal=nativeTransformNormal(m,source.normals.subarray(i,i+3));normals.push(...normal);
        if(source.uvs?.length)uvs.push(source.uvs[i/3*2]!,source.uvs[i/3*2+1]!);
        if(source.tangents?.length){const v=i/3*4,t=source.tangents,raw=[0,1,2].map(a=>m[a*4]!*t[v]!+m[a*4+1]!*t[v+1]!+m[a*4+2]!*t[v+2]!),dot=raw.reduce((n,x,a)=>n+x*normal[a]!,0),ortho=raw.map((x,a)=>x-dot*normal[a]!),length=Math.hypot(...ortho),det=m[0]!*(m[5]!*m[10]!-m[6]!*m[9]!)-m[1]!*(m[4]!*m[10]!-m[6]!*m[8]!)+m[2]!*(m[4]!*m[9]!-m[5]!*m[8]!);tangents.push(...ortho.map(x=>length?x/length:0),t[v+3]!*(det<0?-1:1));}
      }
      for (const index of source.indices) indices.push(index + offset);
      centerSum[0]=f32(centerSum[0]+m[3]!);centerSum[1]=f32(centerSum[1]+m[7]!);centerSum[2]=f32(centerSum[2]+m[11]!);
      allBounds.push(instanceBounds(snapshot, id));
    }
    const center=centerSum.map(value=>f32(value/ids.length)) as [number,number,number];
    let clusterRadius=0;
    for(const id of ids){
      const offset=id*16,distance=nativeDistance([snapshot.transforms[offset+3]!,snapshot.transforms[offset+7]!,snapshot.transforms[offset+11]!],center);
      clusterRadius=Math.max(clusterRadius,f32(distance+f32(baseRadius*maxInstanceScale(snapshot.transforms.subarray(offset,offset+16)))));
    }
    if((uvs.length||tangents.length)&&snapshot.hlod.simplifyRatio!==1)scatterInvalid('textured HLOD requires simplifyRatio 1; generate explicit UV-aware LODs first');
    const mesh = simplifyScatterMesh({ ...(uvs.length?{uvs:new Float32Array(uvs)}:{}),...(tangents.length?{tangents:new Float32Array(tangents)}:{}),positions: new Float32Array(positions), normals: new Float32Array(normals), indices: new Uint32Array(indices) }, snapshot.hlod.simplifyRatio);
    if(snapshot.hlod.simplifyRatio===1){if(uvs.length)mesh.uvs=new Float32Array(uvs);if(tangents.length)mesh.tangents=new Float32Array(tangents);}
    if(!mesh.positions.length||!mesh.indices.length)continue;
    result.push({ mesh, instanceIndices: [...ids], bounds: mergeScatterBounds(allBounds), center, radius: clusterRadius });
  }
  return result;
}
function instanceBounds(snapshot: ScatterBatchSnapshot, id: number): ScatterBounds {
  const m = snapshot.transforms.subarray(id * 16, id * 16 + 16);
  const bounds = mergeScatterBounds(snapshot.levels.map(l => scatterTransformBounds(scatterMeshBounds(l.mesh), m)));
  if (snapshot.wind.enabled && snapshot.wind.amplitude > 0) {
    const maximum = snapshot.wind.amplitude * (1 - snapshot.wind.rigidity) + snapshot.wind.gustStrength;
    for (let a = 0; a < 3; a++) {
      const slack = maximum * Math.hypot(m[a * 4]!, m[a * 4 + 2]!);
      bounds.min[a] = bounds.min[a]! - slack; bounds.max[a] = bounds.max[a]! + slack;
    }
  }
  return bounds;
}
export class TerrainScatterBatch {
  readonly #value: ScatterBatchSnapshot;
  constructor(input: ScatterBatchInput) {
    if (!input || !Array.isArray(input.levels) || !input.levels.length || input.levels.length > 32) scatterInvalid("batch requires 1..32 LODs");
    if (!(input.transforms instanceof Float32Array) || !input.transforms.length || input.transforms.length % 16) scatterInvalid("transforms must be nonempty N*16 Float32Array");
    if (input.transforms.length / 16 > 1_000_000) scatterInvalid("batch exceeds 1000000 instances");
    let distance = 0;
    const levels = input.levels.map((level, index) => {
      const mesh = validateScatterMesh(level.mesh);
      if (level.maxDistance === undefined) { if (index !== input.levels.length - 1) scatterInvalid("only the final LOD may be open-ended"); return { mesh }; }
      const maxDistance = finite(level.maxDistance, "maxDistance", Number.MIN_VALUE);
      if (maxDistance <= distance) scatterInvalid("LOD distances must increase"); distance = maxDistance;
      return { mesh, maxDistance };
    });
    const transforms = input.transforms.slice(); for (let i = 0; i < transforms.length; i += 16) validateTransform(transforms.subarray(i, i + 16));
    const color = [...(input.color ?? [0.85, 0.85, 0.85, 1])] as [number, number, number, number];
    if (color.length !== 4) scatterInvalid("color requires RGBA"); color.forEach(x => finite(x, "color", 0));
    const maxDrawDistance = input.maxDrawDistance === undefined ? null : finite(input.maxDrawDistance, "maxDrawDistance", Number.MIN_VALUE);
    const hlod = input.hlod ? { distance: finite(input.hlod.distance, "hlod.distance", Number.MIN_VALUE), clusterRadius: finite(input.hlod.clusterRadius, "hlod.clusterRadius", Number.MIN_VALUE), simplifyRatio: finite(input.hlod.simplifyRatio ?? 0.1, "hlod.simplifyRatio", Number.MIN_VALUE, 1) } : null;
    if (hlod && maxDrawDistance !== null && hlod.distance >= maxDrawDistance) scatterInvalid("HLOD distance must be below maxDrawDistance");
    const terrainBlend = { enabled: false, buryDepth: 0.75, fadeDistance: 2.5, ...input.terrainBlend };
    const terrainContact = { enabled: false, distance: 3, strength: 0.35, verticalWeight: 0.65, ...input.terrainContact };
    if (typeof terrainBlend.enabled !== "boolean" || typeof terrainContact.enabled !== "boolean") scatterInvalid("blend/contact enabled must be boolean");
    finite(terrainBlend.buryDepth, "buryDepth", 0); finite(terrainBlend.fadeDistance, "fadeDistance", Number.MIN_VALUE);
    finite(terrainContact.distance, "contact distance", Number.MIN_VALUE); finite(terrainContact.strength, "contact strength", 0, 1); finite(terrainContact.verticalWeight, "verticalWeight", 0, 1);
    this.#value = { levels, transforms, color, maxDrawDistance, hlod, terrainBlend, terrainContact, name: input.name ?? "scatter", wind: new ScatterWindSettings(input.wind).snapshot(), bounds: { min: [0, 0, 0], max: [0, 0, 0] }, clusters: [] };
    if (input.materialIndex !== undefined) {
      finite(input.materialIndex, "materialIndex", 0, MAX_MATERIALS - 1);
      if (!Number.isInteger(input.materialIndex)) scatterInvalid("materialIndex must be integer");
      this.#value.materialIndex = input.materialIndex;
    }
    if (input.castsShadow !== undefined) {
      if (typeof input.castsShadow !== "boolean") scatterInvalid("castsShadow must be boolean");
      this.#value.castsShadow = input.castsShadow;
    }
    this.#value.bounds = mergeScatterBounds(Array.from({ length: transforms.length / 16 }, (_, id) => instanceBounds(this.#value, id)));
    this.#value.clusters = clusters(this.#value);
  }
  get instanceCount(): number { return this.#value.transforms.length / 16; }
  snapshot(): ScatterBatchSnapshot { return structuredClone(this.#value); }
  instanceBounds(id: number): ScatterBounds {
    if (!Number.isInteger(id) || id < 0 || id >= this.instanceCount) scatterInvalid("instance ID out of range");
    return instanceBounds(this.#value, id);
  }
  memoryReport(): ScatterMemoryReport { return scatterMemoryReport([this.#value]); }
}
export function scatterMemoryReport(batches: readonly ScatterBatchSnapshot[]): ScatterMemoryReport {
  const report: ScatterMemoryReport = { batchCount: batches.length, levelCount: 0, totalInstances: 0, vertexBufferBytes: 0, indexBufferBytes: 0, instanceBufferBytes: 0, hlodClusterCount: 0, hlodBufferBytes: 0, uniformBufferBytes: batches.length ? 320 : 0, totalBufferBytes: 0, textureBytes: batches.length ? 8 : 0, gpuBytes: 0 };
  for (const batch of batches) {
    report.levelCount += batch.levels.length; report.totalInstances += batch.transforms.length / 16;
    // LitVertex is 72 bytes; each instance has a matrix and a 16-byte metadata vector.
    for (const l of batch.levels) { report.vertexBufferBytes += l.mesh.positions.length / 3 * 72 + (l.mesh.textureUvs?.byteLength ?? 0); report.indexBufferBytes += l.mesh.indices.byteLength; report.instanceBufferBytes += batch.transforms.length / 16 * 80; report.uniformBufferBytes += 128; }
    report.hlodClusterCount += batch.clusters.length;
    for (const c of batch.clusters) { report.hlodBufferBytes += c.mesh.positions.length / 3 * 72 + c.mesh.indices.byteLength + 80 + (c.mesh.textureUvs?.byteLength ?? 0); report.uniformBufferBytes += 128; }
  }
  report.totalBufferBytes = report.vertexBufferBytes + report.indexBufferBytes + report.instanceBufferBytes + report.hlodBufferBytes + report.uniformBufferBytes;
  report.gpuBytes = report.totalBufferBytes + report.textureBytes;
  return report;
}

/** Revalidate and take ownership before a scene, viewer or runtime retains data. */
export function normalizeScatterBatches(inputs: readonly (TerrainScatterBatch | ScatterBatchInput | ScatterBatchSnapshot)[]): ScatterBatchSnapshot[] {
  if (!Array.isArray(inputs)) scatterInvalid("scatter requires an array of batches");
  return inputs.map(input => {
    if (input instanceof TerrainScatterBatch) return input.snapshot();
    const { maxDrawDistance, hlod, ...rest } = input;
    return new TerrainScatterBatch({ ...rest, ...(maxDrawDistance != null ? { maxDrawDistance } : {}), ...(hlod != null ? { hlod } : {}) }).snapshot();
  });
}
export function selectScatterLods(batches: readonly ScatterBatchSnapshot[], eye: readonly [number, number, number]): ScatterFrameStats {
  eye.forEach(x => finite(x, "eye"));
  const stats: ScatterFrameStats = { batchCount: batches.length, totalInstances: 0, visibleInstances: 0, culledInstances: 0, lodInstanceCounts: [], hlodClusterDraws: 0, hlodCoveredInstances: 0, effectiveDraws: 0 };
  for (const b of batches) {
    const covered = new Set<number>(), counts = b.levels.map(() => 0);
    for (const c of b.clusters) { const surfaceDistance=f32(nativeDistance(c.center,eye)-c.radius); if (surfaceDistance > b.hlod!.distance && surfaceDistance < (b.maxDrawDistance ?? Infinity)) {
      c.instanceIndices.forEach(id => covered.add(id)); stats.hlodClusterDraws++; stats.effectiveDraws++;
    }}
    for (let i = 0; i < b.transforms.length / 16; i++) {
      stats.totalInstances++;
      const d = nativeDistance([b.transforms[i * 16 + 3]!,b.transforms[i * 16 + 7]!,b.transforms[i * 16 + 11]!],eye);
      if (d > (b.maxDrawDistance ?? Infinity)) { stats.culledInstances++; continue; }
      stats.visibleInstances++; if (covered.has(i)) { stats.hlodCoveredInstances++; continue; }
      let level = b.levels.findIndex(l => d <= (l.maxDistance ?? Infinity)); if (level < 0) level = b.levels.length - 1;
      counts[level] = counts[level]! + 1;
    }
    counts.forEach((count, i) => { stats.lodInstanceCounts[i] = (stats.lodInstanceCounts[i] ?? 0) + count; if (count) stats.effectiveDraws++; });
  }
  return stats;
}
