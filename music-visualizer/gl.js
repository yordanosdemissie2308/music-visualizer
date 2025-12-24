let gl, program, uBass, uMid, uTime, uMode, uBeat;
let vaoGrid, vaoParticles;
let gridCount = 0, particleCount = 0;

function initGL(canvas) {
  gl = canvas.getContext("webgl2");

  if (!gl) {
    // Friendly fallback / message for browsers without WebGL2
    alert("WebGL2 is not supported by your browser.");
    throw new Error("WebGL2 not supported");
  }

  canvas.width = innerWidth;
  canvas.height = innerHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 1);

  program = createProgram();
  gl.useProgram(program);

  uBass = gl.getUniformLocation(program, "uBass");
  uMid  = gl.getUniformLocation(program, "uMid");
  uTime = gl.getUniformLocation(program, "uTime");
  uMode = gl.getUniformLocation(program, "uMode");
  uBeat = gl.getUniformLocation(program, "uBeat");

  createGeometry();
}

/* ================= SHADER PROGRAM ================= */

function createProgram() {
  // Read shader sources and remove any leading whitespace/newlines so
  // the `#version` directive is on the very first line (required by GLSL).
  const vsElem = document.getElementById("vertexShader");
  const fsElem = document.getElementById("fragmentShader");

  if (!vsElem || !fsElem) {
    throw new Error("Shader script elements not found in the document");
  }

  const vsSource = vsElem.textContent.replace(/^\s+/, '');
  const fsSource = fsElem.textContent.replace(/^\s+/, '');

  const vs = compileShader(gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    // cleanup
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error("Program link error: " + info);
  }

  return program;
}

function compileShader(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    const kind = (type === gl.VERTEX_SHADER) ? 'Vertex' : 'Fragment';
    throw new Error(kind + " shader compile error: " + info);
  }

  return shader;
}

/* ================= GEOMETRY ================= */

function createGeometry() {
  // Grid of points for the landscape
  const GRID = 64; // GRID x GRID points
  const pts = new Float32Array(GRID * GRID * 3);
  let ptr = 0;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const nx = (x / (GRID - 1)) * 2.0 - 1.0; // -1..1
      const ny = (y / (GRID - 1)) * 2.0 - 1.0; // -1..1
      pts[ptr++] = nx;
      pts[ptr++] = ny;
      pts[ptr++] = 0.0; // seed / unused
    }
  }

  gridCount = GRID * GRID;

  vaoGrid = gl.createVertexArray();
  gl.bindVertexArray(vaoGrid);

  const vboGrid = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vboGrid);
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);

  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  gl.bindVertexArray(null);

  // Particles (point sprites)
  const PARTICLES = 512;
  const par = new Float32Array(PARTICLES * 3);
  for (let i = 0; i < PARTICLES; i++) {
    // random in -1..1
    par[i * 3 + 0] = (Math.random() * 2 - 1) * 1.0;
    par[i * 3 + 1] = (Math.random() * 2 - 1) * 0.6 - 0.2;
    par[i * 3 + 2] = Math.random(); // seed
  }

  particleCount = PARTICLES;

  vaoParticles = gl.createVertexArray();
  gl.bindVertexArray(vaoParticles);

  const vboPar = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vboPar);
  gl.bufferData(gl.ARRAY_BUFFER, par, gl.STATIC_DRAW);

  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  gl.bindVertexArray(null);
}

// Called each frame from main.js after uniforms are set
function renderFrame() {
  if (!gl || !program) return;

  gl.useProgram(program);

  // Draw landscape points
  gl.uniform1i(uMode, 0);
  gl.bindVertexArray(vaoGrid);
  // solid blending for landscape
  gl.disable(gl.BLEND);
  gl.drawArrays(gl.POINTS, 0, gridCount);
  gl.bindVertexArray(null);

  // Draw particle sprites with additive blending for neon glow
  gl.uniform1i(uMode, 1);
  gl.bindVertexArray(vaoParticles);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.drawArrays(gl.POINTS, 0, particleCount);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
}

// expose renderFrame globally so main.js can call it
window.renderFrame = renderFrame;
