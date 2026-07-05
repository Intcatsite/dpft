export const VERTEX_SHADER_SOURCE = `#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat3 uNormalMatrix;

out vec3 vNormalWorld;

void main() {
  vNormalWorld = uNormalMatrix * aNormal;
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}
`;

export const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;

in vec3 vNormalWorld;

uniform vec3 uColor;
uniform vec3 uLightDirection;
uniform vec3 uLightColor;
uniform float uLightIntensity;

out vec4 fragColor;

void main() {
  vec3 normal = normalize(vNormalWorld);
  float diffuse = max(dot(normal, -uLightDirection), 0.0);
  vec3 ambient = uColor * 0.15;
  vec3 lit = uColor * uLightColor * uLightIntensity * diffuse;
  fragColor = vec4(ambient + lit, 1.0);
}
`;
