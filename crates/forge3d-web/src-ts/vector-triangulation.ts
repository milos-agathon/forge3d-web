import earcut, {deviation} from "./earcut.js";
import {vectorInvalid} from "./vector-layers.js";
import type {VectorPosition as P} from "./vector-types.js";

/** Use Field's Earcut topology in XZ while retaining the original lifted XYZ vertices. */
export function triangulateVectorPolygon(input: P[][]): P[][] {
    const points: P[] = [], xz: number[] = [], holes: number[] = [];
    for (const ring of input) {
        if (points.length) holes.push(points.length);
        const first = ring[0]!, last = ring[ring.length - 1]!;
        const count = ring.length - Number(first[0] === last[0] && first[2] === last[2]);
        if (count < 3) throw vectorInvalid("degenerate polygon ring");
        for (let i = 0; i < count; i++) {
            const point = ring[i]!;
            points.push(point);
            xz.push(point[0], point[2]);
        }
    }
    const indices = earcut(xz, holes, 2);
    if (!indices.length || deviation(xz, holes, 2, indices) > 1e-8)
        throw vectorInvalid("polygon is self-intersecting or degenerate");
    const triangles: P[][] = [];
    for (let i = 0; i < indices.length; i += 3)
        triangles.push([points[indices[i]!]!, points[indices[i+1]!]!, points[indices[i+2]!]!]);
    return triangles;
}
