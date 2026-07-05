import type { Mat4, Vec3 } from "@dpft/core";
import type { MeshData } from "@dpft/scene";

export interface RenderCamera {
  view: Mat4;
  projection: Mat4;
}

export interface RenderableMesh {
  modelMatrix: Mat4;
  mesh: MeshData;
  color: [number, number, number];
}

export interface RenderLight {
  direction: Vec3;
  color: [number, number, number];
  intensity: number;
}

export interface RenderFrame {
  camera: RenderCamera;
  meshes: RenderableMesh[];
  light: RenderLight | null;
}

export interface IRenderBackend {
  resize(width: number, height: number): void;
  render(frame: RenderFrame): void;
  dispose(): void;
}
