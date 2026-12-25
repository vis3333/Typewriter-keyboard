export type SwitchProfileId = 'remington' | 'mx_blue' | 'creamy_thock' | 'silent';

export type KeyAudioKind = 'letter' | 'space' | 'backspace' | 'return';

export interface SwitchProfileMeta {
  id: SwitchProfileId;
  name: string;
  shortName: string;
  feel: string;
  acoustics: string;
  forceLabel: string;
  travelLabel: string;
}

export const SWITCH_PROFILES: SwitchProfileMeta[] = [
  {
    id: 'remington',
    name: 'Vintage Remington Typewriter',
    shortName: 'Remington',
    feel: 'Heavy lever snap',
    acoustics: 'Crisp metallic clack, bell ding, and carriage slide on Enter',
    forceLabel: '72 g',
    travelLabel: '4.2 mm',
  },
  {
    id: 'mx_blue',
    name: 'Cherry MX Blue',
    shortName: 'MX Blue',
    feel: 'Click-jacket tactile',
    acoustics: 'Sharp high-pitched double click with resonant housing',
    forceLabel: '60 g',
    travelLabel: '4.0 mm',
  },
  {
    id: 'creamy_thock',
    name: 'Creamy Thock (Linear)',
    shortName: 'Creamy Thock',
    feel: 'Lubed linear glide',
    acoustics: 'Deep muted low-mid thump with damped bottom-out',
    forceLabel: '52 g',
    travelLabel: '3.6 mm',
  },
  {
    id: 'silent',
    name: 'Silent Mode',
    shortName: 'Silent',
    feel: 'Acoustic muted',
    acoustics: 'No synthesized audio playback; haptics remain configurable',
    forceLabel: '—',
    travelLabel: '—',
  },
];

// Deterministic PRNG for reproducible WAV synthesis
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SAMPLE_RATE = 44100;

function synthRemingtonKey(isSpace: boolean): Float32Array {
  const duration = isSpace ? 0.088 : 0.072;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  const rand = mulberry32(isSpace ? 204 : 101);
  let lp = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const noise = rand() * 2 - 1;
    // Crisp strike transient (typebar hitting platen)
    const strikeEnv = Math.exp(-t / (isSpace ? 0.0085 : 0.0052));
    const bodyEnv = Math.exp(-t / (isSpace ? 0.022 : 0.015));
    const metalEnv = Math.exp(-t / 0.011);

    // Filtered noise burst for mechanical clack
    lp = lp * 0.62 + noise * 0.38;
    const hp = noise - lp;

    const platenFreq = isSpace ? 132 : 196;
    const platen = Math.sin(2 * Math.PI * (platenFreq * (1 - t * 3.5)) * t) * bodyEnv * 0.42;
    const click = (hp * 0.75 + noise * 0.25) * strikeEnv * (isSpace ? 0.65 : 0.9);
    const barRing =
      Math.sin(2 * Math.PI * (isSpace ? 640 : 1480) * t) * metalEnv * 0.14 +
      Math.sin(2 * Math.PI * (isSpace ? 980 : 2890) * t) * Math.exp(-t / 0.004) * 0.09;

    // Slight secondary linkage bounce at ~16ms
    const bounce =
      t > 0.016
        ? Math.exp(-(t - 0.016) / 0.0038) * (noise * 0.28 + Math.sin(2 * Math.PI * 390 * t) * 0.12)
        : 0;

    out[i] = Math.max(-0.98, Math.min(0.98, (platen + click + barRing + bounce) * 0.92));
  }
  return out;
}

function synthRemingtonBell(): Float32Array {
  const duration = 0.75;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t / 0.26) * (1 - Math.exp(-t / 0.0012));
    // Classic brass typewriter bell partials (inharmonic overtones)
    const f1 = Math.sin(2 * Math.PI * 2460 * t) * 0.48;
    const f2 = Math.sin(2 * Math.PI * 4930 * t) * 0.26 * Math.exp(-t / 0.16);
    const f3 = Math.sin(2 * Math.PI * 7280 * t) * 0.14 * Math.exp(-t / 0.08);
    const f4 = Math.sin(2 * Math.PI * 3710 * t) * 0.1 * Math.exp(-t / 0.12);
    out[i] = Math.max(-0.98, Math.min(0.98, (f1 + f2 + f3 + f4) * env * 0.7));
  }
  return out;
}

function synthRemingtonReturn(): Float32Array {
  const duration = 0.56;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  const bell = synthRemingtonBell();
  const rand = mulberry32(303);
  let band = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    // Bell chime hits right at t = 0
    const bellSample = i < bell.length ? bell[i] * 0.62 : 0;

    // Ratchet carriage slide starts at t = 0.04s
    let slide = 0;
    if (t >= 0.04 && t <= 0.34) {
      const st = (t - 0.04) / 0.3;
      const env = Math.sin(Math.PI * st) * 0.68;
      const ratchetFreq = 26 + 22 * (1 - st);
      const ratchet = Math.pow(Math.abs(Math.sin(Math.PI * ratchetFreq * (t - 0.04))), 10);
      const n = rand() * 2 - 1;
      band = band * 0.8 + n * 0.2;
      slide = (band * 0.45 + ratchet * n * 0.55) * env * 0.52;
    }

    // Carriage stop thud at t = 0.34s
    let stop = 0;
    if (t >= 0.335) {
      const dt = t - 0.335;
      stop =
        (Math.sin(2 * Math.PI * 118 * dt) * 0.48 + (rand() * 2 - 1) * 0.28) *
        Math.exp(-dt / 0.018);
    }

    out[i] = Math.max(-0.98, Math.min(0.98, bellSample + slide + stop));
  }
  return out;
}

function synthMxBlueKey(isSpace: boolean): Float32Array {
  const duration = isSpace ? 0.07 : 0.056;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  const rand = mulberry32(isSpace ? 505 : 404);
  let lp = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const n = rand() * 2 - 1;
    lp = lp * 0.5 + n * 0.5;
    const hp = n - lp;

    // First click-jacket actuation snap (sharp 3.4kHz + noise)
    const snap1 =
      (Math.sin(2 * Math.PI * (isSpace ? 2150 : 3420) * t) * 0.38 + hp * 0.72) *
      Math.exp(-t / 0.0024);

    // Bottom-out bump 11ms later
    let bottom = 0;
    if (t > 0.011) {
      const bt = t - 0.011;
      bottom =
        (Math.sin(2 * Math.PI * (isSpace ? 280 : 410) * bt) * 0.36 +
          lp * 0.42 +
          Math.sin(2 * Math.PI * 1920 * bt) * 0.16) *
        Math.exp(-bt / (isSpace ? 0.011 : 0.0075));
    }

    out[i] = Math.max(-0.98, Math.min(0.98, (snap1 + bottom) * 0.92));
  }
  return out;
}

function synthCreamyThockKey(isSpace: boolean): Float32Array {
  const duration = isSpace ? 0.105 : 0.088;
  const len = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(len);
  const rand = mulberry32(isSpace ? 707 : 606);
  let lp1 = 0;
  let lp2 = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const n = rand() * 2 - 1;
    lp1 = lp1 * 0.87 + n * 0.13;
    lp2 = lp2 * 0.91 + lp1 * 0.09;

    const baseFreq = isSpace ? 132 : 184;
    const pitchDrop = Math.exp(-t / 0.018);
    const body = Math.sin(2 * Math.PI * (baseFreq + baseFreq * 1.15 * pitchDrop) * t);
    const sub = Math.sin(2 * Math.PI * (isSpace ? 76 : 98) * t) * 0.45;
    const env = Math.exp(-t / (isSpace ? 0.025 : 0.019)) * (1 - Math.exp(-t / 0.0018));

    // Soft PBT cap pop
    const capPop =
      Math.sin(2 * Math.PI * (isSpace ? 510 : 690) * t) * Math.exp(-t / 0.0065) * 0.24;

    const dampedNoise = lp2 * Math.exp(-t / 0.014) * 0.55;
    out[i] = Math.max(-0.98, Math.min(0.98, ((body * 0.65 + sub) * env + capPop + dampedNoise) * 0.95));
  }
  return out;
}

export function encodeWavPCM16(samples: Float32Array, sampleRate = SAMPLE_RATE): Uint8Array {
  const numChannels = 1;
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true); // Bits per sample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

/**
 * Generates all binary .wav resources matching app/src/main/res/raw/*.wav
 * so the exported Android project compiles with zero missing audio assets.
 */
export function generateAndroidRawWavAssets(): Array<{ path: string; data: Uint8Array }> {
  return [
    {
      path: 'app/src/main/res/raw/remington_key.wav',
      data: encodeWavPCM16(synthRemingtonKey(false)),
    },
    {
      path: 'app/src/main/res/raw/remington_space.wav',
      data: encodeWavPCM16(synthRemingtonKey(true)),
    },
    {
      path: 'app/src/main/res/raw/remington_bell.wav',
      data: encodeWavPCM16(synthRemingtonBell()),
    },
    {
      path: 'app/src/main/res/raw/remington_return.wav',
      data: encodeWavPCM16(synthRemingtonReturn()),
    },
    {
      path: 'app/src/main/res/raw/mx_blue_key.wav',
      data: encodeWavPCM16(synthMxBlueKey(false)),
    },
    {
      path: 'app/src/main/res/raw/mx_blue_space.wav',
      data: encodeWavPCM16(synthMxBlueKey(true)),
    },
    {
      path: 'app/src/main/res/raw/thock_key.wav',
      data: encodeWavPCM16(synthCreamyThockKey(false)),
    },
    {
      path: 'app/src/main/res/raw/thock_space.wav',
      data: encodeWavPCM16(synthCreamyThockKey(true)),
    },
  ];
}

class WebMechanicalSoundEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private initialized = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.initialized && this.ctx) {
      this.preloadBuffers(this.ctx);
      this.initialized = true;
    }
    return this.ctx;
  }

  private toBuffer(ctx: AudioContext, samples: Float32Array): AudioBuffer {
    const buffer = ctx.createBuffer(1, samples.length, SAMPLE_RATE);
    buffer.getChannelData(0).set(samples);
    return buffer;
  }

  private preloadBuffers(ctx: AudioContext): void {
    this.buffers.set('remington_key', this.toBuffer(ctx, synthRemingtonKey(false)));
    this.buffers.set('remington_space', this.toBuffer(ctx, synthRemingtonKey(true)));
    this.buffers.set('remington_return', this.toBuffer(ctx, synthRemingtonReturn()));
    this.buffers.set('mx_blue_key', this.toBuffer(ctx, synthMxBlueKey(false)));
    this.buffers.set('mx_blue_space', this.toBuffer(ctx, synthMxBlueKey(true)));
    this.buffers.set('thock_key', this.toBuffer(ctx, synthCreamyThockKey(false)));
    this.buffers.set('thock_space', this.toBuffer(ctx, synthCreamyThockKey(true)));
  }

  public play(
    profile: SwitchProfileId,
    kind: KeyAudioKind,
    volume: number,
    enabled: boolean,
  ): void {
    if (!enabled || profile === 'silent' || volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    let bufferKey = 'remington_key';
    if (profile === 'remington') {
      if (kind === 'return') bufferKey = 'remington_return';
      else if (kind === 'space' || kind === 'backspace') bufferKey = 'remington_space';
      else bufferKey = 'remington_key';
    } else if (profile === 'mx_blue') {
      bufferKey = kind === 'space' || kind === 'return' || kind === 'backspace' ? 'mx_blue_space' : 'mx_blue_key';
    } else if (profile === 'creamy_thock') {
      bufferKey = kind === 'space' || kind === 'return' || kind === 'backspace' ? 'thock_space' : 'thock_key';
    }

    const buffer = this.buffers.get(bufferKey);
    if (!buffer) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Subtle organic pitch variation: 0.95f to 1.05f (matches Android SoundPool implementation)
    const pitchVariance = kind === 'return' && profile === 'remington' ? 1.0 : 0.95 + Math.random() * 0.1;
    source.playbackRate.value = pitchVariance;

    const gain = ctx.createGain();
    const kindScale = kind === 'backspace' ? 0.85 : kind === 'space' ? 1.0 : 0.92;
    gain.gain.value = Math.min(1, volume * kindScale);

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }
}

export const soundEngine = new WebMechanicalSoundEngine();
