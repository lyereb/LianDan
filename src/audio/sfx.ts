// 仙侠玄幻音频引擎：
// - BGM：原生 <audio> 循环播放预渲染的《斗破苍穹》热血国风纯音乐（./assets/bgm_doupo.wav）
// - SFX：Web Audio 立体声混响合成（古琴/古筝/玉磬/战鼓/丹火/炸炉）

const SCALE: Record<string, number> = {
  D2: 73.42,
  A2: 110.0,
  D3: 146.83,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
  D6: 1174.66,
};

const GLISSANDO_DM = [
  SCALE.D4,
  SCALE.F4,
  SCALE.G4,
  SCALE.A4,
  SCALE.C5,
  SCALE.D5,
  SCALE.F5,
  SCALE.G5,
  SCALE.A5,
  SCALE.C6,
  SCALE.D6,
];

type BgmStatusListener = (status: { playing: boolean; blocked: boolean }) => void;

class XianxiaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // 原生音频元素播放高质量纯音乐 BGM（支持微信 WeixinJSBridgeReady & 自动播放检测）
  private bgmAudio: HTMLAudioElement | null = null;
  private _muted = false;
  private _bgmPlaying = false;
  private _bgmBlocked = false;
  private listeners = new Set<BgmStatusListener>();

  get muted(): boolean {
    return this._muted;
  }

  set muted(val: boolean) {
    this._muted = val;
    if (this.bgmAudio) {
      this.bgmAudio.muted = val;
      if (val) {
        this.bgmAudio.pause();
        this._bgmPlaying = false;
        this._bgmBlocked = false;
      } else {
        this.tryPlayBgm();
      }
    }
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(val ? 0.0001 : 0.92, now, 0.05);
    }
    this.notify();
  }

  public onBgmStatus(cb: BgmStatusListener): () => void {
    this.listeners.add(cb);
    cb({ playing: this._bgmPlaying, blocked: this._bgmBlocked });
    return () => this.listeners.delete(cb);
  }

  private notify() {
    const snap = { playing: this._bgmPlaying, blocked: this._bgmBlocked };
    this.listeners.forEach((fn) => fn(snap));
  }

  public setTranceMode(active: boolean) {
    if (!this.bgmAudio) return;
    // 丹定态略微抬升燃感音量与微提速，退出恢复常态
    this.bgmAudio.volume = active ? 0.72 : 0.56;
    this.bgmAudio.playbackRate = active ? 1.06 : 1.0;
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgmAudio) {
      const audio = new Audio('./assets/bgm_manju.wav');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.62;
      audio.muted = this._muted;
      audio.setAttribute('playsinline', 'true');
      audio.setAttribute('webkit-playsinline', 'true');

      audio.addEventListener('playing', () => {
        this._bgmPlaying = true;
        this._bgmBlocked = false;
        this.notify();
      });
      audio.addEventListener('pause', () => {
        this._bgmPlaying = false;
        this.notify();
      });

      this.bgmAudio = audio;
    }
    return this.bgmAudio;
  }

  /** 尝试立即播放 BGM（若被手机浏览器策略拦截会标记 blocked 等待首次触碰解锁） */
  public tryPlayBgm(): Promise<boolean> {
    if (this._muted) return Promise.resolve(false);
    const audio = this.ensureBgmAudio();
    if (!audio) return Promise.resolve(false);
    if (!audio.paused && audio.currentTime > 0) {
      this._bgmPlaying = true;
      this._bgmBlocked = false;
      this.notify();
      return Promise.resolve(true);
    }

    const p = audio.play();
    if (!p) {
      this._bgmPlaying = true;
      this._bgmBlocked = false;
      this.notify();
      return Promise.resolve(true);
    }

    return p
      .then(() => {
        this._bgmPlaying = true;
        this._bgmBlocked = false;
        this.notify();
        return true;
      })
      .catch(() => {
        this._bgmPlaying = false;
        this._bgmBlocked = true;
        this.notify();
        return false;
      });
  }

  /** 兼容调用：启动 BGM 并同步激活 Web Audio 音效上下文 */
  public startBgm() {
    this.initGraph();
    void this.tryPlayBgm();
  }

  public stopBgm() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this._bgmPlaying = false;
      this.notify();
    }
  }

  // ================= Web Audio 玄幻交互音效总线 =================

  private initGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._muted ? 0.0001 : 0.92;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.92;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.48;

      const delayL = this.ctx.createDelay(1.5);
      const delayR = this.ctx.createDelay(1.5);
      delayL.delayTime.value = 0.28;
      delayR.delayTime.value = 0.42;

      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.value = 0.4;
      fbR.gain.value = 0.36;

      const dampL = this.ctx.createBiquadFilter();
      dampL.type = 'lowpass';
      dampL.frequency.value = 2300;
      const dampR = this.ctx.createBiquadFilter();
      dampR.type = 'lowpass';
      dampR.frequency.value = 2000;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.52;

      this.reverbSend.connect(delayL);
      this.reverbSend.connect(delayR);
      delayL.connect(dampL);
      dampL.connect(fbL);
      fbL.connect(delayR);
      dampL.connect(wetGain);
      delayR.connect(dampR);
      dampR.connect(fbR);
      fbR.connect(delayL);
      dampR.connect(wetGain);

      this.sfxBus.connect(comp);
      wetGain.connect(comp);
      comp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.16) * 1.4;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playPluckSfx(freq: number, volume: number, duration = 1.4, delay = 0) {
    const ctx = this.initGraph();
    if (!ctx || !this.sfxBus || !this.reverbSend) return;
    const now = ctx.currentTime + delay;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.009);
    noteGain.gain.exponentialRampToValueAtTime(volume * 0.35, now + 0.22);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(6200, freq * 7), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.6), now + duration * 0.78);

    const harmonics: [number, OscillatorType, number][] = [
      [1, 'triangle', 0.75],
      [2, 'sine', 0.32],
      [3, 'sine', 0.14],
    ];
    harmonics.forEach(([mult, type, amp]) => {
      const osc = ctx.createOscillator();
      const hg = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * mult * 0.994, now);
      osc.frequency.exponentialRampToValueAtTime(freq * mult, now + 0.045);
      hg.gain.value = amp;
      osc.connect(hg);
      hg.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });

    filter.connect(noteGain);
    noteGain.connect(this.sfxBus);
    noteGain.connect(this.reverbSend);
  }

  private playJadeChime(freq: number, volume: number, duration = 1.9, delay = 0) {
    const ctx = this.initGraph();
    if (!ctx || !this.sfxBus || !this.reverbSend) return;
    const now = ctx.currentTime + delay;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const partials: [number, number][] = [
      [1.0, 0.75],
      [2.0, 0.3],
      [2.756, 0.2],
      [4.07, 0.1],
    ];
    partials.forEach(([ratio, amp]) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, now);
      g.gain.setValueAtTime(amp, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration / Math.sqrt(ratio));
      osc.connect(g);
      g.connect(env);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });

    env.connect(this.sfxBus);
    env.connect(this.reverbSend);
  }

  private playDrumHit(volume = 0.22, delay = 0) {
    const ctx = this.initGraph();
    if (!ctx || !this.sfxBus || !this.reverbSend) return;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.45);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    osc.connect(env);
    env.connect(this.sfxBus);
    env.connect(this.reverbSend);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  private playNoiseSweep(
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    q = 2.0,
    delay = 0
  ) {
    const ctx = this.initGraph();
    if (!ctx || !this.noiseBuffer || !this.sfxBus || !this.reverbSend) return;
    const now = ctx.currentTime + delay;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + Math.min(0.04, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxBus);
    env.connect(this.reverbSend);

    src.start(now);
    src.stop(now + duration + 0.05);
  }

  // ================= 游戏交互玄幻音效 =================

  public playStartFurnace() {
    this.startBgm();
    if (this._muted) return;
    this.playDrumHit(0.24, 0);
    this.playJadeChime(SCALE.D4, 0.2, 2.3, 0.02);
    this.playNoiseSweep(240, 1600, 0.38, 0.14, 1.5, 0);
    [SCALE.D4, SCALE.F4, SCALE.A4, SCALE.D5, SCALE.F5, SCALE.A5].forEach((n, i) => {
      this.playPluckSfx(n, 0.18, 1.4, 0.03 + i * 0.042);
    });
  }

  public playUseCard() {
    if (this._muted) return;
    this.playNoiseSweep(950, 3200, 0.16, 0.13, 2.5, 0);
    this.playPluckSfx(SCALE.A4, 0.16, 0.75, 0.015);
    this.playJadeChime(SCALE.D5, 0.13, 0.9, 0.055);
  }

  public playSuccess() {
    if (this._muted) return;
    this.playNoiseSweep(240, 1050, 0.22, 0.14, 1.4, 0);
    this.playPluckSfx(SCALE.D4, 0.17, 1.0, 0.02);
    this.playPluckSfx(SCALE.A4, 0.18, 1.1, 0.075);
    this.playJadeChime(SCALE.D5, 0.17, 1.4, 0.12);
    this.playJadeChime(SCALE.F5, 0.13, 1.5, 0.18);
  }

  public playGreat() {
    if (this._muted) return;
    this.playDrumHit(0.26, 0);
    this.playNoiseSweep(200, 2400, 0.36, 0.18, 1.2, 0);
    this.playJadeChime(SCALE.D4, 0.22, 2.4, 0);
    this.playJadeChime(SCALE.A4, 0.18, 2.2, 0.05);
    GLISSANDO_DM.forEach((freq, i) => {
      this.playPluckSfx(freq, 0.13 + i * 0.008, 1.35, 0.025 + i * 0.026);
    });
    this.playJadeChime(SCALE.D6, 0.16, 2.0, 0.3);
  }

  public playHold() {
    if (this._muted) return;
    this.playNoiseSweep(260, 540, 0.18, 0.09, 1.8, 0);
    this.playPluckSfx(SCALE.G4, 0.14, 0.95, 0.02);
    this.playJadeChime(SCALE.D5, 0.09, 1.0, 0.06);
  }

  public playShieldSave() {
    if (this._muted) return;
    this.playNoiseSweep(1600, 420, 0.24, 0.16, 2.8, 0);
    this.playJadeChime(SCALE.A4, 0.22, 1.9, 0.02);
    this.playJadeChime(SCALE.D5, 0.18, 1.8, 0.08);
    this.playJadeChime(SCALE.A5, 0.15, 2.0, 0.14);
  }

  public playDamage(brokeTrance = false) {
    if (this._muted) return;
    this.playNoiseSweep(680, 140, 0.32, 0.2, 1.4, 0);
    this.playPluckSfx(SCALE.D3, 0.22, 0.8, 0);
    this.playPluckSfx(SCALE.A2, 0.18, 0.72, 0.05);
    if (brokeTrance) {
      [SCALE.D6, SCALE.A5, SCALE.F5, SCALE.D5].forEach((n, i) => {
        this.playJadeChime(n, 0.13, 0.7, i * 0.042);
      });
    }
  }

  public playTrance() {
    if (this._muted) return;
    this.playDrumHit(0.24, 0);
    this.playNoiseSweep(320, 2600, 0.52, 0.16, 1.6, 0);
    [SCALE.D4, SCALE.A4, SCALE.D5, SCALE.F5, SCALE.A5].forEach((n, i) => {
      this.playJadeChime(n, 0.15, 2.4, i * 0.05);
    });
  }

  public playCountdownTick(urgent: boolean) {
    if (this._muted) return;
    this.playDrumHit(urgent ? 0.24 : 0.14, 0);
    this.playJadeChime(urgent ? SCALE.A5 : SCALE.D5, urgent ? 0.16 : 0.1, 0.42, 0);
    if (urgent) {
      this.playJadeChime(SCALE.D6, 0.14, 0.34, 0.14);
    }
  }

  public playRuin() {
    const ctx = this.initGraph();
    if (!ctx || !this.sfxBus || !this.reverbSend || this._muted) return;
    const now = ctx.currentTime;

    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sawtooth';
    boomOsc.frequency.setValueAtTime(145, now);
    boomOsc.frequency.exponentialRampToValueAtTime(32, now + 0.65);
    boomGain.gain.setValueAtTime(0.28, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(90, now + 0.6);

    boomOsc.connect(lp);
    lp.connect(boomGain);
    boomGain.connect(this.sfxBus);
    boomGain.connect(this.reverbSend);
    boomOsc.start(now);
    boomOsc.stop(now + 0.75);

    this.playNoiseSweep(1200, 110, 0.75, 0.34, 0.9, 0);
    this.playJadeChime(198, 0.16, 1.4, 0.1);
    this.playJadeChime(173, 0.14, 1.3, 0.16);
  }

  public playHarvest() {
    if (this._muted) return;
    this.playDrumHit(0.22, 0);
    this.playNoiseSweep(400, 2000, 0.35, 0.12, 1.8, 0);
    [SCALE.D4, SCALE.F4, SCALE.A4, SCALE.D5, SCALE.A5, SCALE.D6].forEach((n, i) => {
      this.playPluckSfx(n, 0.16, 1.5, i * 0.052);
      this.playJadeChime(n, 0.12, 2.0, i * 0.07);
    });
  }
}

export const sfx = new XianxiaAudioEngine();
