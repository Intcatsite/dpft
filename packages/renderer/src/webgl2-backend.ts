import { normalMat3FromMat4 } from "@dpft/core";
import type { MeshData } from "@dpft/scene";
import { FRAGMENT_SHADER_SOURCE, VERTEX_SHADER_SOURCE } from "./shaders.js";
import type { IRenderBackend, RenderFrame } from "./types.js";

interface MeshGpuResource {
  vao: WebGLVertexArrayObject;
  indexCount: number;
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info ?? "unknown"}`);
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram {
  const program = gl.createProgram();
  if (!program) throw new Error("Failed to create program");
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${info ?? "unknown"}`);
  }
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  return program;
}

const UNIFORM_NAMES = [
  "uModel",
  "uView",
  "uProjection",
  "uNormalMatrix",
  "uColor",
  "uLightDirection",
  "uLightColor",
  "uLightIntensity",
] as const;

export class WebGL2RenderBackend implements IRenderBackend {
  private readonly gl: WebGL2RenderingContext;
  private readonly canvas: HTMLCanvasElement;
  private readonly program: WebGLProgram;
  private readonly uniforms: Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>;
  private readonly meshCache = new WeakMap<MeshData, MeshGpuResource>();

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2");
    if (!gl) throw new Error("WebGL2 is not supported in this browser");
    this.gl = gl;
    this.canvas = canvas;
    this.program = linkProgram(gl, VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE);

    this.uniforms = Object.fromEntries(
      UNIFORM_NAMES.map((name) => [name, gl.getUniformLocation(this.program, name)]),
    ) as Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>;

    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.05, 0.06, 0.09, 1);
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    this.gl.viewport(0, 0, width, height);
  }

  private getOrCreateMeshResource(mesh: MeshData): MeshGpuResource {
    const cached = this.meshCache.get(mesh);
    if (cached) return cached;

    const gl = this.gl;
    const vao = gl.createVertexArray();
    if (!vao) throw new Error("Failed to create VAO");
    gl.bindVertexArray(vao);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    gl.bindVertexArray(null);

    const resource: MeshGpuResource = { vao, indexCount: mesh.indices.length };
    this.meshCache.set(mesh, resource);
    return resource;
  }

  render(frame: RenderFrame): void {
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);

    gl.uniformMatrix4fv(this.uniforms.uView, false, frame.camera.view);
    gl.uniformMatrix4fv(this.uniforms.uProjection, false, frame.camera.projection);

    const light = frame.light;
    const lightDirection = light?.direction ?? { x: 0, y: -1, z: 0 };
    const lightColor = light?.color ?? [1, 1, 1];
    gl.uniform3f(this.uniforms.uLightDirection, lightDirection.x, lightDirection.y, lightDirection.z);
    gl.uniform3f(this.uniforms.uLightColor, lightColor[0], lightColor[1], lightColor[2]);
    gl.uniform1f(this.uniforms.uLightIntensity, light?.intensity ?? 0);

    for (const renderable of frame.meshes) {
      const resource = this.getOrCreateMeshResource(renderable.mesh);
      gl.uniformMatrix4fv(this.uniforms.uModel, false, renderable.modelMatrix);
      gl.uniformMatrix3fv(this.uniforms.uNormalMatrix, false, normalMat3FromMat4(renderable.modelMatrix));
      gl.uniform3f(this.uniforms.uColor, renderable.color[0], renderable.color[1], renderable.color[2]);
      gl.bindVertexArray(resource.vao);
      gl.drawElements(gl.TRIANGLES, resource.indexCount, gl.UNSIGNED_SHORT, 0);
    }

    gl.bindVertexArray(null);
  }

  dispose(): void {
    this.gl.deleteProgram(this.program);
  }
}
