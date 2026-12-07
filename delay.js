// Testsignal og måling av tiden fra det spilles til mikrofonen hører det.

export function makeChirp(sampleRate, seconds = 0.04, f0 = 700, f1 = 4000) {
  const n = Math.round(sampleRate * seconds);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const phase = 2 * Math.PI * (f0 * t + ((f1 - f0) * t * t) / (2 * seconds));
    const window = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    out[i] = Math.sin(phase) * window;
  }
  return out;
}

// Krysskorrelasjon. quality = hvor mye toppen skiller seg fra resten.
export function findDelay(recording, chirp, sampleRate) {
  let best = 0;
  let bestLag = 0;
  let sumSquares = 0;
  const lags = recording.length - chirp.length;
  for (let lag = 0; lag < lags; lag++) {
    let c = 0;
    for (let i = 0; i < chirp.length; i++) c += recording[lag + i] * chirp[i];
    sumSquares += c * c;
    if (Math.abs(c) > best) {
      best = Math.abs(c);
      bestLag = lag;
    }
  }
  const rms = Math.sqrt(sumSquares / Math.max(lags, 1));
  return { ms: (bestLag / sampleRate) * 1000, quality: rms > 0 ? best / rms : 0 };
}
