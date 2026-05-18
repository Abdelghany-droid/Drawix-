type SoundName = "push" | "hover";

let audioCtx: AudioContext | null = null;

function ctx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function now() {
  return ctx().currentTime;
}

function envGain(value: number, t0: number, attack = 0.01, release = 0.18) {
  const g = ctx().createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, value), t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + release);
  return g;
}

export async function playSound(name: SoundName) {
  try {
    const c = ctx();
    if (c.state === "suspended") await c.resume();

    const t0 = now() + 0.003;
    const master = c.createGain();
    master.gain.value = 0.55;
    master.connect(c.destination);

    if (name === "hover") {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, t0);
      osc.frequency.exponentialRampToValueAtTime(820, t0 + 0.08);
      const g = envGain(0.08, t0, 0.005, 0.08);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.11);
      return;
    }

    // push: short cyber "ping" + subtle sub hit
    const osc1 = c.createOscillator();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(420, t0);
    osc1.frequency.exponentialRampToValueAtTime(980, t0 + 0.12);
    const g1 = envGain(0.16, t0, 0.006, 0.18);
    osc1.connect(g1);
    g1.connect(master);
    osc1.start(t0);
    osc1.stop(t0 + 0.22);

    const osc2 = c.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(120, t0);
    osc2.frequency.exponentialRampToValueAtTime(90, t0 + 0.14);
    const g2 = envGain(0.10, t0, 0.004, 0.14);
    osc2.connect(g2);
    g2.connect(master);
    osc2.start(t0);
    osc2.stop(t0 + 0.18);
  } catch {
    // best-effort only (autoplay restrictions etc.)
  }
}

