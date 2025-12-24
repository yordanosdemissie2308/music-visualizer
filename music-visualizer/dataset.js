const dataset = [];

function logFrame(data) {
  dataset.push({
    time: performance.now(),
    ...data
  });
}

function exportDataset() {
  const blob = new Blob(
    [dataset.map(d => JSON.stringify(d)).join("\n")],
    { type: "application/json" }
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "audio_visual_dataset.jsonl";
  a.click();
}
