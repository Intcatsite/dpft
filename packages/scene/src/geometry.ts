import type { MeshData } from "./components.js";

export function createBoxMesh(size = 1): MeshData {
  const h = size / 2;

  // prettier-ignore
  const positions = new Float32Array([
    // +X
    h, -h, -h,  h, h, -h,  h, h, h,  h, -h, h,
    // -X
    -h, -h, h,  -h, h, h,  -h, h, -h,  -h, -h, -h,
    // +Y
    -h, h, -h,  -h, h, h,  h, h, h,  h, h, -h,
    // -Y
    -h, -h, h,  -h, -h, -h,  h, -h, -h,  h, -h, h,
    // +Z
    -h, -h, h,  h, -h, h,  h, h, h,  -h, h, h,
    // -Z
    h, -h, -h,  -h, -h, -h,  -h, h, -h,  h, h, -h,
  ]);

  // prettier-ignore
  const normals = new Float32Array([
    1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
    -1, 0, 0,  -1, 0, 0,  -1, 0, 0,  -1, 0, 0,
    0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
    0, -1, 0,  0, -1, 0,  0, -1, 0,  0, -1, 0,
    0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
    0, 0, -1,  0, 0, -1,  0, 0, -1,  0, 0, -1,
  ]);

  const indices = new Uint16Array(
    Array.from({ length: 6 }, (_, face) => {
      const base = face * 4;
      return [base, base + 1, base + 2, base, base + 2, base + 3];
    }).flat(),
  );

  return { positions, normals, indices };
}
