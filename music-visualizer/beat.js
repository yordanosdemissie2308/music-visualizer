let energyHistory = [];

function detectBeat(bass) {
  energyHistory.push(bass);
  if (energyHistory.length > 60) energyHistory.shift();

  const avgEnergy =
    energyHistory.reduce((a, b) => a + b, 0) / energyHistory.length;

  return bass > avgEnergy * 1.4;
}
