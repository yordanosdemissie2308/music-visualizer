let analyser, freqData;
let audioCtx, sourceNode;

// expose current file name for UI
let currentFileName = null;

async function initAudio(file) {
  console.log('initAudio:', file && file.name, file && file.type, file && file.size);

  if (!file || !file.size) {
    const msg = 'Selected file appears to be empty or unreadable. Please choose a valid audio file (MP3/WAV).';
    console.error(msg);
    alert(msg);
    return;
  }

  try {
    // Close old context if reloading audio
    if (audioCtx) {
      await audioCtx.close();
    }

    audioCtx = new AudioContext();

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    freqData = new Uint8Array(analyser.frequencyBinCount);

    // Read file as ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Decode audio data (MOST RELIABLE)
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    // Create buffer source
    sourceNode = audioCtx.createBufferSource();
    sourceNode.buffer = audioBuffer;

    sourceNode.connect(analyser);
    analyser.connect(audioCtx.destination);

    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    sourceNode.start(0);

  currentFileName = file.name || 'Unknown';
  // update UI if present
  try { document.getElementById('nowPlaying').textContent = currentFileName; } catch(e){}
  console.log('Audio playing via AudioBufferSourceNode');

  } catch (err) {
    console.error('Audio init failed:', err);

    alert(
      'Cannot play this audio file.\n\n' +
      'Try MP3 or WAV encoded with standard settings.'
    );
  }
}

// Stop playback and release resources
async function stopAudio() {
  try {
    if (sourceNode) {
      try { sourceNode.stop(0); } catch (e) {}
      try { sourceNode.disconnect(); } catch (e) {}
      sourceNode = null;
    }
    if (audioCtx) {
      await audioCtx.close();
      audioCtx = null;
    }
    analyser = null;
    freqData = null;
    currentFileName = null;
    try { document.getElementById('nowPlaying').textContent = 'Stopped'; } catch(e){}
    console.log('Audio stopped');
  } catch (err) {
    console.error('Error stopping audio:', err);
  }
}

window.stopAudio = stopAudio;

function getAudioFeatures() {
  if (!analyser) return { bass: 0, mid: 0, high: 0 };

  analyser.getByteFrequencyData(freqData);

  const bass = avg(freqData.slice(0, 60));
  const mid  = avg(freqData.slice(60, 200));
  const high = avg(freqData.slice(200, 512));

  return { bass, mid, high };
}

function avg(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  return sum / arr.length / 255;
}
