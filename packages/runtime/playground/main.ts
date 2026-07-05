import { quatFromEuler, vec3 } from "@dpft/core";
import {
  CAMERA,
  DIRECTIONAL_LIGHT,
  MESH_RENDERER,
  TRANSFORM,
  createBoxMesh,
  createCamera,
  createDirectionalLight,
  createMeshRenderer,
  type Transform,
} from "@dpft/scene";
import { Engine } from "../src/index.js";

const canvas = document.getElementById("app") as HTMLCanvasElement;
const engine = new Engine({ canvas });

const camera = engine.scene.createNode({ position: vec3(0, 0, 4) });
engine.world.addComponent(camera, CAMERA, createCamera());

const light = engine.scene.createNode({ rotation: quatFromEuler(-0.6, 0.5, 0) });
engine.world.addComponent(light, DIRECTIONAL_LIGHT, createDirectionalLight({ intensity: 1.2 }));

const cube = engine.scene.createNode();
engine.world.addComponent(cube, MESH_RENDERER, createMeshRenderer(createBoxMesh(1.5), [0.35, 0.6, 0.95]));

let elapsed = 0;
engine.onUpdate((dt) => {
  elapsed += dt;
  const transform = engine.world.getComponent<Transform>(cube, TRANSFORM);
  if (transform) {
    transform.rotation = quatFromEuler(elapsed * 0.4, elapsed * 0.8, 0);
  }
});

function resizeToWindow(): void {
  engine.resize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", resizeToWindow);
resizeToWindow();

engine.start();
