export type Entity = number;

export type System = (world: World, dt: number) => void;

export class World {
  private nextEntityId = 1;
  private readonly entities = new Set<Entity>();
  private readonly components = new Map<string, Map<Entity, unknown>>();
  private readonly systems: System[] = [];

  createEntity(): Entity {
    const entity = this.nextEntityId++;
    this.entities.add(entity);
    return entity;
  }

  destroyEntity(entity: Entity): void {
    this.entities.delete(entity);
    for (const store of this.components.values()) {
      store.delete(entity);
    }
  }

  addComponent<T>(entity: Entity, type: string, data: T): T {
    let store = this.components.get(type);
    if (!store) {
      store = new Map();
      this.components.set(type, store);
    }
    store.set(entity, data);
    return data;
  }

  getComponent<T>(entity: Entity, type: string): T | undefined {
    return this.components.get(type)?.get(entity) as T | undefined;
  }

  hasComponent(entity: Entity, type: string): boolean {
    return this.components.get(type)?.has(entity) ?? false;
  }

  removeComponent(entity: Entity, type: string): void {
    this.components.get(type)?.delete(entity);
  }

  /** Entities that have every one of the given component types. */
  *query(...types: string[]): Generator<Entity> {
    if (types.length === 0) {
      return;
    }
    const stores = types.map((type) => this.components.get(type));
    if (stores.some((store) => !store)) {
      return;
    }
    const nonNullStores = stores as Map<Entity, unknown>[];
    const smallestIndex = nonNullStores.reduce(
      (best, store, i) => (store.size < (nonNullStores[best]?.size ?? Infinity) ? i : best),
      0,
    );
    const smallest = nonNullStores[smallestIndex] as Map<Entity, unknown>;
    const rest = nonNullStores.filter((_, i) => i !== smallestIndex);
    for (const entity of smallest.keys()) {
      if (rest.every((store) => store.has(entity))) {
        yield entity;
      }
    }
  }

  addSystem(system: System): void {
    this.systems.push(system);
  }

  update(dt: number): void {
    for (const system of this.systems) {
      system(this, dt);
    }
  }
}
