(() => {
  const audio = document.getElementById("soundtrack");
  const button = document.getElementById("sound-toggle");
  const label = document.getElementById("sound-label");
  const volume = document.getElementById("sound-volume");
  audio.volume = Number(volume.value) / 100;
  function update() {
    const playing = !audio.paused;
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Pause ambient soundtrack" : "Play ambient soundtrack");
    label.textContent = playing ? "Sound on" : "Sound off";
  }
  button.addEventListener("click", async () => {
    if (!audio.paused) audio.pause();
    else {
      try { await audio.play(); }
      catch { label.textContent = "Audio unavailable"; }
    }
    update();
  });
  volume.addEventListener("input", () => audio.volume = Number(volume.value) / 100);
  audio.addEventListener("play", update);
  audio.addEventListener("pause", update);
  // Pause music while the assistant is open so voice interactions stay clear.
  new MutationObserver(() => {
    if (document.getElementById("assistant").open && !audio.paused) audio.pause();
  }).observe(document.getElementById("assistant"), {attributes:true, attributeFilter:["open"]});
})();
