#version 300 es
precision highp float;

layout(location=0) in vec3 position;

uniform float uBass;
uniform float uMid;
uniform float uTime;

out float vIntensity;

void main() {
    float wave = sin(position.x * 4.0 + uTime) * uMid;
    float beat = uBass * 1.5;

    vec3 pos = position;
    pos.y += wave + beat;

    vIntensity = beat + uMid;
    gl_Position = vec4(pos, 1.0);
}
