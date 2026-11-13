/**
 * Bell sound for new notifications.
 * Synthesised with the Web Audio API, so no audio file is needed.
 *
 * Browsers block audio until the user has interacted with the page once,
 * so the AudioContext is created/resumed on the first click, key press or touch.
 */

let ctx: AudioContext | null = null;
let unlockBound = false;

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as AudioWindow).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

/** Call once (e.g. when the realtime provider mounts) so sound works after the first user gesture. */
export function bindNotificationSoundUnlock() {
  if (typeof window === "undefined" || unlockBound) return;
  unlockBound = true;
  const unlock = () => {
    const c = getContext();
    if (c && c.state === "suspended") void c.resume();
  };
  for (const ev of ["pointerdown", "keydown", "touchstart"] as const) {
    window.addEventListener(ev, unlock, { passive: true });
  }
}

/** One bell strike: a bright fundamental plus inharmonic partials that fade out. */
function strike(c: AudioContext, start: number, base: number) {
  const partials: Array<[number, number, number]> = [
    // [frequency ratio, volume, decay seconds]
    [1, 0.5, 1.4],
    [2.76, 0.25, 0.9],
    [5.4, 0.12, 0.5],
    [8.93, 0.06, 0.3],
  ];
  for (const [ratio, vol, decay] of partials) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = base * ratio;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    osc.connect(gain).connect(c.destination);
    osc.start(start);
    osc.stop(start + decay + 0.05);
  }
}

/** Plays a short "ding-ding". Never throws; silently does nothing if the browser blocks audio. */
export function playNotificationSound() {
  try {
    const c = getContext();
    if (!c) return;
    if (c.state === "suspended") void c.resume();
    const now = c.currentTime;
    strike(c, now, 880);
    strike(c, now + 0.18, 1174.66);
  } catch {
    /* audio blocked or unsupported: ignore */
  }
}
