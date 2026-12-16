/**
 * Synthesizes a subtle, clean dual-beat heartbeat pulse via Web Audio API.
 * Strictly user-initiated and clean on teardown.
 */
export class HeartbeatAudioEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private running = false;
  private currentBpm = 72;
  private intensity = 0; // 0 to 1

  public start(bpm: number, intensity: number): void {
    this.currentBpm = bpm;
    this.intensity = intensity;
    if (this.running) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.running = true;
    this.scheduleNextBeat();
  }

  public update(bpm: number, intensity: number): void {
    this.currentBpm = Math.max(55, Math.min(185, bpm));
    this.intensity = Math.max(0, Math.min(1, intensity));
  }

  public stop(): void {
    this.running = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduleNextBeat(): void {
    if (!this.running) return;
    this.triggerLubDub();
    const intervalMs = (60 / this.currentBpm) * 1000;
    this.timerId = window.setTimeout(() => this.scheduleNextBeat(), intervalMs);
  }

  private triggerLubDub(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const volume = 0.05 + this.intensity * 0.14;

    // Lub
    this.playThump(now, 68 + this.intensity * 18, volume, 0.085);
    // Dub
    this.playThump(now + 0.15, 52 + this.intensity * 14, volume * 0.72, 0.09);
  }

  private playThump(startTime: number, freq: number, peakGain: number, duration: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(28, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}
