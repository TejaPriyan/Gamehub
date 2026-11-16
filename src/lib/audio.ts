type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let sharedAudioContext: AudioContext | null = null;

/**
 * Returns a lazily initialized shared Web Audio context, resuming it if suspended.
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  try {
    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      const AudioCtx =
        window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtx) return null;
      sharedAudioContext = new AudioCtx();
    }

    if (sharedAudioContext.state === 'suspended') {
      sharedAudioContext.resume().catch(() => {});
    }

    return sharedAudioContext;
  } catch {
    return null;
  }
}

/**
 * Plays a lightweight UI click or hover tone using the shared Web Audio context.
 */
export function playUiSound(type: 'click' | 'hover'): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    osc.type = type === 'click' ? 'square' : 'sine';
    osc.frequency.setValueAtTime(type === 'click' ? 440 : 880, now);
    gain.gain.setValueAtTime(type === 'click' ? 0.1 : 0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Audio playback is best-effort
  }
}

/**
 * Clears the cached AudioContext instance for deterministic unit testing.
 */
export function resetSharedAudioContextForTests(): void {
  sharedAudioContext = null;
}
