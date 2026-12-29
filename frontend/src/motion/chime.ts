/**
 * Soft two-note chime, generated in the browser (no audio file to download).
 * Browsers block sound until the visitor has clicked, tapped or typed on the
 * page, so without that this stays silent rather than playing late.
 */
export function playChime() {
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    const ctx = new AudioContext();
    const start = () => {
      [659.25, 987.77].forEach((frequency, i) => {
        const at = ctx.currentTime + i * 0.13;
        const tone = ctx.createOscillator();
        const volume = ctx.createGain();
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(0.0001, at);
        volume.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
        volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
        tone.connect(volume).connect(ctx.destination);
        tone.start(at);
        tone.stop(at + 0.5);
      });
      window.setTimeout(() => void ctx.close(), 1000);
    };
    if (ctx.state === "running") start();
    else void ctx.resume().then(start, () => {});
  } catch {
    /* no audio support: the bubble still shows */
  }
}
