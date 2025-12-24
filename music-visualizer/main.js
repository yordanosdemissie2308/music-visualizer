const canvas = document.getElementById("glCanvas");
initGL(canvas);

document.getElementById("audioFile").onchange = e =>
  initAudio(e.target.files[0]);

// Hook up stop button
const stopBtn = document.getElementById('stopBtn');
if (stopBtn) stopBtn.addEventListener('click', () => {
  if (typeof stopAudio === 'function') stopAudio();
  beatEnergy = 0.0;
});

// Beat energy that decays over time so we can animate per-second pulses
let beatEnergy = 0.0;

function animate(t) {
  if (!analyser) return requestAnimationFrame(animate);

  const { bass, mid, high } = getAudioFeatures();
  const beat = detectBeat(bass);

  // when a beat is detected, inject energy; otherwise decay
  if (beat) {
    beatEnergy = Math.min(1.0, beatEnergy + 0.9);
  } else {
    beatEnergy *= 0.92; // decay factor
  }

  // push uniforms
  gl.uniform1f(uBass, bass);
  gl.uniform1f(uMid, mid);
  gl.uniform1f(uTime, t * 0.001);
  if (typeof uBeat !== 'undefined' && uBeat) gl.uniform1f(uBeat, beatEnergy);

  logFrame({ bass, mid, high, beat, beatEnergy });

  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // delegate drawing to gl.js renderFrame() which draws landscape + particles
  if (typeof renderFrame === 'function') {
    renderFrame();
  }

  requestAnimationFrame(animate);
}

animate(0);
