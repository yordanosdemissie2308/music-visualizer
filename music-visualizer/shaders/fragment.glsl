#version 300 es
precision highp float;

in float vIntensity;
out vec4 outColor;

void main() {
    vec3 color = vec3(
      0.2 + vIntensity,
      0.1,
      1.0
    );

    outColor = vec4(color, 1.0);
}
