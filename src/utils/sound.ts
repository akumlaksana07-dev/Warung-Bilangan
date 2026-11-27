class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0, gainVal = 0.12) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.07, 'triangle', 0, 0.08);
  }

  playStep() {
    this.playTone(330, 0.08, 'sine', 0, 0.08);
    this.playTone(440, 0.08, 'sine', 0.06, 0.07);
  }

  playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0, 0.12);
    this.playTone(659.25, 0.12, 'triangle', 0.09, 0.12);
    this.playTone(783.99, 0.22, 'triangle', 0.18, 0.14);
  }

  playWrong() {
    this.playTone(300, 0.14, 'sawtooth', 0, 0.06);
    this.playTone(220, 0.22, 'sawtooth', 0.12, 0.06);
  }

  playObstacle() {
    this.playTone(480, 0.1, 'square', 0, 0.05);
    this.playTone(360, 0.14, 'square', 0.08, 0.05);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', idx * 0.11, 0.13);
    });
  }
}

export const soundFX = new SoundManager();
