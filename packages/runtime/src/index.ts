import {
  type Entity,
  type GameLoop,
  World,
  createGameLoop,
  invertMat4,
  perspectiveMat4,
  rotateVec3ByQuat,
  vec3,
} from "@dpft/core";
import {
  CAMERA,
  DIRECTIONAL_LIGHT,
  MESH_RENDERER,
  Scene,
  TRANSFORM,
  type Camera,
  type DirectionalLight,
  type MeshRenderer,
  type Transform,
} from "@dpft/scene";
import { WebGL2RenderBackend, type IRenderBackend, type RenderFrame } from "@dpft/renderer";

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  backend?: IRenderBackend;
}

function firstEntity(entities: Generator<Entity>): Entity | undefined {
  const result = entities.next();
  return result.done ? undefined : result.value;
}

export class Engine {
  readonly scene: Scene;
  readonly world: World;
  private readonly backend: IRenderBackend;
  private readonly canvas: HTMLCanvasElement;
  private readonly loop: GameLoop;
  private readonly updateCallbacks: Array<(dt: number) => void> = [];

  constructor(options: EngineOptions) {
    this.scene = new Scene();
    this.world = this.scene.world;
    this.canvas = options.canvas;
    this.backend = options.backend ?? new WebGL2RenderBackend(options.canvas);

    this.loop = createGameLoop({
      onFixedUpdate: (dt) => {
        for (const callback of this.updateCallbacks) callback(dt);
        this.scene.update(dt);
      },
      onRender: () => this.renderFrame(),
    });
  }

  onUpdate(callback: (dt: number) => void): void {
    this.updateCallbacks.push(callback);
  }

  resize(width: number, height: number): void {
    this.backend.resize(width, height);
  }

  start(): void {
    this.loop.start();
  }

  stop(): void {
    this.loop.stop();
  }

  private renderFrame(): void {
    const world = this.world;
    const cameraEntity = firstEntity(world.query(TRANSFORM, CAMERA));
    if (cameraEntity === undefined) return;

    const cameraTransform = world.getComponent<Transform>(cameraEntity, TRANSFORM);
    const camera = world.getComponent<Camera>(cameraEntity, CAMERA);
    if (!cameraTransform || !camera) return;

    const aspect = this.canvas.width / this.canvas.height || 1;
    const view = invertMat4(cameraTransform.worldMatrix);
    const projection = perspectiveMat4(camera.fovYRad, aspect, camera.near, camera.far);

    let light: RenderFrame["light"] = null;
    const lightEntity = firstEntity(world.query(TRANSFORM, DIRECTIONAL_LIGHT));
    if (lightEntity !== undefined) {
      const lightTransform = world.getComponent<Transform>(lightEntity, TRANSFORM);
      const directionalLight = world.getComponent<DirectionalLight>(lightEntity, DIRECTIONAL_LIGHT);
      if (lightTransform && directionalLight) {
        light = {
          direction: rotateVec3ByQuat(vec3(0, 0, -1), lightTransform.rotation),
          color: directionalLight.color,
          intensity: directionalLight.intensity,
        };
      }
    }

    const meshes: RenderFrame["meshes"] = [];
    for (const entity of world.query(TRANSFORM, MESH_RENDERER)) {
      const transform = world.getComponent<Transform>(entity, TRANSFORM);
      const meshRenderer = world.getComponent<MeshRenderer>(entity, MESH_RENDERER);
      if (transform && meshRenderer) {
        meshes.push({ modelMatrix: transform.worldMatrix, mesh: meshRenderer.mesh, color: meshRenderer.color });
      }
    }

    this.backend.render({ camera: { view, projection }, meshes, light });
  }
}
