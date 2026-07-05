import { type Entity, type Mat4, World, composeMat4, multiplyMat4 } from "@dpft/core";
import { TRANSFORM, type Transform, createTransform } from "./components.js";

function computeWorldMatrix(world: World, entity: Entity, computed: Map<Entity, Mat4>): Mat4 {
  const cached = computed.get(entity);
  if (cached) return cached;

  const transform = world.getComponent<Transform>(entity, TRANSFORM);
  if (!transform) return composeMat4({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0, w: 1 }, { x: 1, y: 1, z: 1 });

  transform.localMatrix = composeMat4(transform.position, transform.rotation, transform.scale);
  const worldMatrix =
    transform.parent !== null
      ? multiplyMat4(computeWorldMatrix(world, transform.parent, computed), transform.localMatrix)
      : transform.localMatrix;

  transform.worldMatrix = worldMatrix;
  computed.set(entity, worldMatrix);
  return worldMatrix;
}

function transformSystem(world: World): void {
  const computed = new Map<Entity, Mat4>();
  for (const entity of world.query(TRANSFORM)) {
    computeWorldMatrix(world, entity, computed);
  }
}

export class Scene {
  readonly world: World;

  constructor(world: World = new World()) {
    this.world = world;
    this.world.addSystem(transformSystem);
  }

  createNode(partial?: Parameters<typeof createTransform>[0]): Entity {
    const entity = this.world.createEntity();
    this.world.addComponent(entity, TRANSFORM, createTransform(partial));
    return entity;
  }

  setParent(child: Entity, parent: Entity | null): void {
    const transform = this.world.getComponent<Transform>(child, TRANSFORM);
    if (transform) {
      transform.parent = parent;
    }
  }

  update(dt: number): void {
    this.world.update(dt);
  }
}
