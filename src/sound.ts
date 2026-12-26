// Små lydeffekter syntetisert med Web Audio — ingen lydfiler å laste ned.
// Må kalles fra et klikk/trykk, ellers blokkerer iOS lyden.

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
    const AC = w.AudioContext ?? w.webkitAudioContext;
    if (!AC) return null;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Røysky + liten glad melodi når en gave åpnes. */
export function playGiftOpen(): void {
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime;

    // Røysky: kort filtrert støy som faller av mot slutten.
    const len = Math.floor(c.sampleRate * 0.22);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const f = 1 - i / len;
      data[i] = (Math.random() * 2 - 1) * f * f;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1100, t0);
    bp.frequency.exponentialRampToValueAtTime(350, t0 + 0.2);
    bp.Q.value = 0.8;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.22, t0);
    ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    src.connect(bp).connect(ng).connect(c.destination);
    src.start(t0);
    src.stop(t0 + 0.25);

    // Glitrelyd: fire stigende toner.
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((freq, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.value = freq;
      const t = t0 + 0.14 + i * 0.085;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 0.32);
    });
  } catch {
    // Lyd er pynt — aldri la den stoppe animasjonen.
  }
}


/** Tre raske smell med glitrende toner — feiring hver tiende dag. */
export function playFireworks(): void {
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime;

    for (let b = 0; b < 3; b++) {
      const t = t0 + b * 0.55;

      // Smet: kort støyburst som faller raskt.
      const len = Math.floor(c.sampleRate * 0.35);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const f = 1 - i / len;
        data[i] = (Math.random() * 2 - 1) * f * f * f;
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1800, t);
      lp.frequency.exponentialRampToValueAtTime(300, t + 0.32);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.18, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      src.connect(lp).connect(ng).connect(c.destination);
      src.start(t);
      src.stop(t + 0.38);

      // Glitre: tre korte, stigende toner.
      [659.25, 880, 1174.66].forEach((freq, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq * 0.75, t + 0.08 + i * 0.07);
        o.frequency.exponentialRampToValueAtTime(freq, t + 0.2 + i * 0.07);
        const ts = t + 0.08 + i * 0.07;
        g.gain.setValueAtTime(0.0001, ts);
        g.gain.exponentialRampToValueAtTime(0.1, ts + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ts + 0.28);
        o.connect(g).connect(c.destination);
        o.start(ts);
        o.stop(ts + 0.3);
      });
    }
  } catch {
    // Lyd er pynt — aldri la den stoppe feiringen.
  }
}
