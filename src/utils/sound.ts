let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function playCardFlip(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Crisp paper swipe
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.11);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(2400, now + 0.08);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.12);

  // Subtle pop
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.05);
  oscGain.gain.setValueAtTime(0.08, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  osc.connect(oscGain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playBaDumTss(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // "BA" — low tom
  const baOsc = ctx.createOscillator();
  const baGain = ctx.createGain();
  baOsc.type = 'sine';
  baOsc.frequency.setValueAtTime(160, now);
  baOsc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
  baGain.gain.setValueAtTime(0.32, now);
  baGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  baOsc.connect(baGain).connect(ctx.destination);
  baOsc.start(now);
  baOsc.stop(now + 0.2);

  // "DUM" — snare + snappy tom
  const dumStart = now + 0.18;
  const dumOsc = ctx.createOscillator();
  const dumGain = ctx.createGain();
  dumOsc.type = 'triangle';
  dumOsc.frequency.setValueAtTime(220, dumStart);
  dumOsc.frequency.exponentialRampToValueAtTime(110, dumStart + 0.12);
  dumGain.gain.setValueAtTime(0.26, dumStart);
  dumGain.gain.exponentialRampToValueAtTime(0.001, dumStart + 0.16);
  dumOsc.connect(dumGain).connect(ctx.destination);
  dumOsc.start(dumStart);
  dumOsc.stop(dumStart + 0.17);

  const snareNoise = ctx.createBufferSource();
  snareNoise.buffer = createNoiseBuffer(ctx, 0.14);
  const snareFilter = ctx.createBiquadFilter();
  snareFilter.type = 'bandpass';
  snareFilter.frequency.value = 1800;
  const snareGain = ctx.createGain();
  snareGain.gain.setValueAtTime(0.18, dumStart);
  snareGain.gain.exponentialRampToValueAtTime(0.001, dumStart + 0.14);
  snareNoise.connect(snareFilter).connect(snareGain).connect(ctx.destination);
  snareNoise.start(dumStart);
  snareNoise.stop(dumStart + 0.15);

  // "TSS" — high-hat / crash cymbal
  const tssStart = now + 0.36;
  const cymbal = ctx.createBufferSource();
  cymbal.buffer = createNoiseBuffer(ctx, 0.55);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(5200, tssStart);
  const cymbalGain = ctx.createGain();
  cymbalGain.gain.setValueAtTime(0.001, tssStart);
  cymbalGain.gain.linearRampToValueAtTime(0.24, tssStart + 0.015);
  cymbalGain.gain.exponentialRampToValueAtTime(0.001, tssStart + 0.52);
  cymbal.connect(hp).connect(cymbalGain).connect(ctx.destination);
  cymbal.start(tssStart);
  cymbal.stop(tssStart + 0.55);
}

export function playPokerFace(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [330, 311, 293, 277];
  notes.forEach((freq, i) => {
    const start = now + i * 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);
    if (i === notes.length - 1) {
      osc.frequency.linearRampToValueAtTime(freq - 22, start + 0.3);
    }
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 950;

    const dur = i === notes.length - 1 ? 0.32 : 0.12;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
}

export function playSkip(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(480, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playVictoryFanfare(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const melody = [
    { freq: 523.25, time: 0.0, dur: 0.14 },  // C5
    { freq: 659.25, time: 0.12, dur: 0.14 }, // E5
    { freq: 783.99, time: 0.24, dur: 0.14 }, // G5
    { freq: 1046.5, time: 0.38, dur: 0.45 }, // C6
  ];

  melody.forEach(({ freq, time, dur }) => {
    const start = now + time;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  });
}

export function triggerHaptic(kind: 'tap' | 'laugh' | 'poker' | 'victory'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    if (kind === 'tap') navigator.vibrate(14);
    else if (kind === 'laugh') navigator.vibrate([24, 30, 40]);
    else if (kind === 'poker') navigator.vibrate(35);
    else if (kind === 'victory') navigator.vibrate([40, 50, 40, 50, 90]);
  } catch {
    // Ignore unsupported vibrate restrictions
  }
}
