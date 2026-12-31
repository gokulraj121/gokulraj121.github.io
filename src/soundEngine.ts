export function createSoundEngine() {
  let ctx: AudioContext | null = null;
  let enabled = true;
  let ambientStarted = false;
  let ambientMaster: GainNode | null = null;

  const startAmbientTheme = (ac: AudioContext) => {
    if (ambientStarted) return;
    ambientStarted = true;

    const master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.gain.linearRampToValueAtTime(enabled ? 0.065 : 0.0001, ac.currentTime + 2.2);
    master.connect(ac.destination);
    ambientMaster = master;

    // Warm sweeping lowpass filter for cinematic sci-fi pad movement
    const padFilter = ac.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(380, ac.currentTime);
    padFilter.Q.setValueAtTime(2.6, ac.currentTime);
    padFilter.connect(master);

    // Slow LFO (14-second breath) modulating the filter cutoff
    const filterLfo = ac.createOscillator();
    const filterLfoGain = ac.createGain();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(0.07, ac.currentTime);
    filterLfoGain.gain.setValueAtTime(260, ac.currentTime);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(padFilter.frequency);
    filterLfo.start();

    // Deep sci-fi sub-bass drone (A1 = 55Hz)
    const sub = ac.createOscillator();
    const subGain = ac.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(55, ac.currentTime);
    subGain.gain.setValueAtTime(0.55, ac.currentTime);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start();

    // Evolving cinematic fifths + suspended harmonic pad voices (A2, E3, A3, B3, E4)
    const padNotes = [110, 164.81, 220, 246.94, 329.63];
    padNotes.forEach((freq, idx) => {
      const oscA = ac.createOscillator();
      const oscB = ac.createOscillator();
      const voiceGain = ac.createGain();

      oscA.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, ac.currentTime);
      oscB.frequency.setValueAtTime(freq * 1.004, ac.currentTime);

      voiceGain.gain.setValueAtTime(0.14 / padNotes.length, ac.currentTime);
      oscA.connect(voiceGain);
      oscB.connect(voiceGain);
      voiceGain.connect(padFilter);

      oscA.start();
      oscB.start();
    });
  };

  const ensureContext = (): AudioContext | null => {
    if (!enabled || typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (ctx && ctx.state === 'running') {
          startAmbientTheme(ctx);
        }
      });
    } else if (ctx.state === 'running') {
      startAmbientTheme(ctx);
    }
    return ctx;
  };

  // Unlock AudioContext on first user gesture (browser autoplay policy)
  const unlock = () => {
    ensureContext();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  return {
    setEnabled: (next: boolean) => {
      enabled = next;
      if (ctx && ambientMaster) {
        ambientMaster.gain.cancelScheduledValues(ctx.currentTime);
        ambientMaster.gain.linearRampToValueAtTime(
          next ? 0.065 : 0.0001,
          ctx.currentTime + 0.6
        );
      }
      if (next) {
        ensureContext();
      }
    },
    isEnabled: () => enabled,
  };
}
