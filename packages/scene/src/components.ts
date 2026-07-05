import { type Entity, type Mat4, type Quat, type Vec3, mat4Identity, quatIdentity, vec3 } from "@dpft/core";

export const TRANSFORM = "transform";

export interface Transform {
  position: Vec3;
  rotation: Quat;
  scale: Vec3;
  parent: Entity | null;
  localMatrix: Mat4;
  worldMatrix: Mat4;
}

export function createTransform(partial?: Partial<Pick<Transform, "position" | "rotation" | "scale" | "parent">>): Transform {
  return {
    position: partial?.position ?? vec3(0, 0, 0),
    rotation: partial?.rotation ?? quatIdentity(),
    scale: partial?.scale ?? vec3(1, 1, 1),
    parent: partial?.parent ?? null,
    localMatrix: mat4Identity(),
    worldMatrix: mat4Identity(),
  };
}

export const CAMERA = "camera";

export interface Camera {
  fovYRad: number;
  near: number;
  far: number;
}

export function createCamera(partial?: Partial<Camera>): Camera {
  return {
    fovYRad: partial?.fovYRad ?? Math.PI / 4,
    near: partial?.near ?? 0.1,
    far: partial?.far ?? 1000,
  };
}

export const MESH_RENDERER = "meshRenderer";

export interface MeshRenderer {
  mesh: MeshData;
  color: [number, number, number];
}

export interface MeshData {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint16Array;
}

export function createMeshRenderer(mesh: MeshData, color: [number, number, number] = [0.8, 0.8, 0.8]): MeshRenderer {
  return { mesh, color };
}

export const DIRECTIONAL_LIGHT = "directionalLight";

export interface DirectionalLight {
  color: [number, number, number];
  intensity: number;
}

export function createDirectionalLight(partial?: Partial<DirectionalLight>): DirectionalLight {
  return {
    color: partial?.color ?? [1, 1, 1],
    intensity: partial?.intensity ?? 1,
  };
}
