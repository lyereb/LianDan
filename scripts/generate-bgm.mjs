// 离线高精度 DSP 合成器：国内爆款「修仙 AI 漫剧」风格国风电音史诗纯音乐（无缝循环立体声 WAV）
// 织体：深沉 808 Sub-Bass + 紧绷短促弦乐切分(Spiccato Ostinato) + 干脆国风古筝主旋律 + 晶莹钟琴点缀 + 现代 Kick/Snare/Hi-Hat + 漫剧气压 Riser
// 116 BPM, D 小调五声国风电子进行, 16 小节 (~33.10 秒无缝循环)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/assets/bgm_manju.wav');

const SR = 32000;
const BPM = 116;
const BEAT = 60 / BPM; // 0.51724s
const TOTAL_BARS = 16;
const TOTAL_BEATS = TOTAL_BARS * 4; // 64 beats ≈ 33.10s
const TOTAL_SAMPLES = Math.round(TOTAL_BEATS * BEAT * SR);

const L = new Float32Array(TOTAL_SAMPLES);
const R = new Float32Array(TOTAL_SAMPLES);

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

const N = {
  D1: midiToFreq(26), F1: midiToFreq(29), G1: midiToFreq(31), A1: midiToFreq(33), Bb1: midiToFreq(34), C2: midiToFreq(36),
  D2: midiToFreq(38), E2: midiToFreq(40), F2: midiToFreq(41), G2: midiToFreq(43), A2: midiToFreq(45), Bb2: midiToFreq(46), C3: midiToFreq(48),
  D3: midiToFreq(50), E3: midiToFreq(52), F3: midiToFreq(53), G3: midiToFreq(55), A3: midiToFreq(57), Bb3: midiToFreq(58), C4: midiToFreq(60),
  D4: midiToFreq(62), E4: midiToFreq(64), F4: midiToFreq(65), G4: midiToFreq(67), A4: midiToFreq(69), Bb4: midiToFreq(70), C5: midiToFreq(72),
  D5: midiToFreq(74), E5: midiToFreq(76), F5: midiToFreq(77), G5: midiToFreq(79), A5: midiToFreq(81), Bb5: midiToFreq(82), C6: midiToFreq(84),
  D6: midiToFreq(86),
};

function mixSample(idx, valL, valR) {
  const i = ((idx % TOTAL_SAMPLES) + TOTAL_SAMPLES) % TOTAL_SAMPLES;
  L[i] += valL;
  R[i] += valR;
}

function panGains(pan) {
  const angle = (pan + 1) * Math.PI * 0.25;
  return [Math.cos(angle), Math.sin(angle)];
}

let seed = 99887766;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// =========================================================================
// 1. 现代漫剧深沉 808 Sub-Bass（饱满弹性、手机小喇叭也能听出浑厚中低频泛音）
// =========================================================================
function render808(startBeat, freq, durBeats, amp = 0.36) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const durSec = durBeats * BEAT;
  const len = Math.round(durSec * SR);
  let phase = 0;

  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const atk = Math.min(1, t / 0.012);
    const rel = t > durSec - 0.08 ? Math.max(0, (durSec - t) / 0.08) : 1;
    const decay = Math.exp(-t * 1.15);
    const pitchDrop = 1 + 0.35 * Math.exp(-t * 48);
    phase += (2 * Math.PI * freq * pitchDrop) / SR;
    // 基频 + 柔和 2/3 次暖饱和泛音（保证手机扬声器也能听出震撼低音律动！）
    const raw = Math.sin(phase) * 0.78 + Math.sin(phase * 2) * 0.24 + Math.sin(phase * 3) * 0.08;
    const s = Math.tanh(raw * 1.25) * atk * rel * decay * amp;
    mixSample(startIdx + n, s * 0.72, s * 0.72);
  }
}

// =========================================================================
// 2. 紧绷短促漫剧史诗弦乐切分（Spiccato Strings Ostinato，大片爽感核心）
// =========================================================================
function renderSpiccato(startBeat, freqs, amp = 0.2, panSpread = 0.45) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const len = Math.round(0.24 * SR);

  let lpL = 0;
  let lpR = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const env = Math.min(1, t / 0.014) * Math.exp(-t * 11.5);
    let sL = 0;
    let sR = 0;
    for (let i = 0; i < freqs.length; i++) {
      const f = freqs[i];
      const w =
        Math.sin(2 * Math.PI * f * t) * 0.6 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.28 +
        Math.sin(2 * Math.PI * f * 3 * t) * 0.14;
      const [gL, gR] = panGains(i % 2 === 0 ? -panSpread : panSpread);
      sL += w * gL;
      sR += w * gR;
    }
    lpL = lpL * 0.45 + sL * 0.55;
    lpR = lpR * 0.45 + sR * 0.55;
    mixSample(startIdx + n, lpL * env * amp, lpR * env * amp);
  }
}

// =========================================================================
// 3. 干净清脆国风古筝拨弦（Karplus-Strong 物理弦乐，漫剧核心抓耳旋律）
// =========================================================================
function renderGuzhengLead(startBeat, freq, durSec, amp = 0.28, pan = 0) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const len = Math.round(durSec * SR);
  const period = Math.max(8, Math.round(SR / freq));
  const buf = new Float32Array(period);

  let prev = 0;
  for (let i = 0; i < period; i++) {
    const n = rand();
    prev = prev * 0.3 + n * 0.7;
    buf[i] = prev * 0.72 + Math.sin((2 * Math.PI * i) / period) * 0.4;
  }

  const [gL, gR] = panGains(pan);
  let ptr = 0;
  let smooth = 0;
  for (let n = 0; n < len; n++) {
    const cur = buf[ptr];
    const next = buf[(ptr + 1) % period];
    buf[ptr] = 0.9966 * (cur * 0.58 + next * 0.42);
    ptr = (ptr + 1) % period;

    const atk = n < 32 ? n / 32 : 1;
    const fade = n > len - 450 ? (len - n) / 450 : 1;
    smooth = smooth * 0.16 + cur * 0.84;
    const s = smooth * amp * atk * fade;
    mixSample(startIdx + n, s * gL, s * gR);
  }
}

// =========================================================================
// 4. 空灵国风电音水晶铃 / Pad（漫剧质感氛围层，绝不刺耳）
// =========================================================================
function renderPluckBell(startBeat, freq, durSec, amp = 0.15, pan = 0.12) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const len = Math.round(durSec * SR);
  const [gL, gR] = panGains(pan);
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const atk = Math.min(1, t / 0.005);
    const sig =
      Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 3.1) +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.25 * Math.exp(-t * 5.8) +
      Math.sin(2 * Math.PI * freq * 3 * t) * 0.08 * Math.exp(-t * 9.0);
    const fade = n > len - 350 ? (len - n) / 350 : 1;
    const s = sig * atk * fade * amp;
    mixSample(startIdx + n, s * gL, s * gR);
  }
}

function renderWarmPad(startBeat, freqs, durBeats, amp = 0.15) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const durSec = durBeats * BEAT;
  const len = Math.round((durSec + 0.5) * SR);
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const atk = Math.min(1, t / 0.45);
    const rel = t > durSec ? Math.max(0, 1 - (t - durSec) / 0.5) : 1;
    const env = atk * rel;
    let sL = 0;
    let sR = 0;
    for (let i = 0; i < freqs.length; i++) {
      const f = freqs[i];
      const wL = Math.sin(2 * Math.PI * f * 0.998 * t) * 0.8 + Math.sin(2 * Math.PI * f * 2 * t) * 0.14;
      const wR = Math.sin(2 * Math.PI * f * 1.002 * t) * 0.8 + Math.sin(2 * Math.PI * f * 2 * t) * 0.14;
      sL += wL * (i === 0 ? 0.5 : 0.28);
      sR += wR * (i === 0 ? 0.5 : 0.28);
    }
    mixSample(startIdx + n, sL * env * amp, sR * env * amp);
  }
}

// =========================================================================
// 5. 现代爆款漫剧鼓组：扎实 Punchy Kick + 清脆 Snare/Clap + 细腻 Hi-hat + 气压 Riser
// =========================================================================
function renderKick(startBeat, amp = 0.46) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const len = Math.round(0.32 * SR);
  let phase = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const f = 45 + 118 * Math.exp(-t * 42);
    phase += (2 * Math.PI * f) / SR;
    const click = t < 0.008 ? Math.sin(2 * Math.PI * 1400 * t) * (1 - t / 0.008) * 0.25 : 0;
    const s = (Math.sin(phase) * Math.exp(-t * 10.5) + click) * amp;
    mixSample(startIdx + n, s * 0.72, s * 0.72);
  }
}

function renderSnareClap(startBeat, amp = 0.26) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const len = Math.round(0.2 * SR);
  let bp = 0;
  let prev = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const w = rand();
    bp = w - prev + 0.65 * bp;
    prev = w;
    // 叠加轻微双拍手瞬态 + 185Hz 鼓腔体，干净清脆
    const clapBurst =
      Math.exp(-t * 28) +
      (t > 0.012 ? Math.exp(-(t - 0.012) * 24) * 0.7 : 0);
    const body = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 22) * 0.45;
    const s = (bp * clapBurst * 0.42 + body) * amp;
    mixSample(startIdx + n, s * 0.72, s * 0.72);
  }
}

function renderHiHat(startBeat, amp = 0.08, open = false, pan = 0.22) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const dur = open ? 0.16 : 0.045;
  const len = Math.round(dur * SR);
  const [gL, gR] = panGains(pan);
  let hp = 0;
  let prev = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const w = rand();
    hp = w - prev + 0.45 * hp;
    prev = w;
    const s = hp * Math.exp(-t * (open ? 18 : 78)) * amp;
    mixSample(startIdx + n, s * gL, s * gR);
  }
}

function renderRiser(startBeat, durBeats, amp = 0.18) {
  const startIdx = Math.round(startBeat * BEAT * SR);
  const durSec = durBeats * BEAT;
  const len = Math.round(durSec * SR);
  let lp = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const p = t / durSec; // 0 -> 1
    const alpha = 0.03 + p * p * 0.55;
    lp += alpha * (rand() - lp);
    const env = Math.pow(p, 2.2) * (n > len - 160 ? (len - n) / 160 : 1);
    const s = lp * env * amp;
    mixSample(startIdx + n, s * 0.72, s * 0.72);
  }
}

// =========================================================================
// 6. 16 小节「爆款修仙 AI 漫剧」编曲（前8小节悬念铺垫 -> 气压Riser -> 后8小节高燃国风电音Drop）
// =========================================================================
const PROGRESSION = [
  // 1-4: 悬念布局（Dm -> Bb -> C -> Am）
  { bass: N.D2, pad: [N.D3, N.A3, N.F4], spicc: [N.D3, N.A3] },
  { bass: N.Bb1, pad: [N.Bb2, N.F3, N.D4], spicc: [N.Bb2, N.F3] },
  { bass: N.C2, pad: [N.C3, N.G3, N.E4], spicc: [N.C3, N.G3] },
  { bass: N.A1, pad: [N.A2, N.E3, N.C4], spicc: [N.A2, N.E3] },

  // 5-8: 气机暗涌（Dm -> Bb -> C -> A，第8小节 Riser 拉满！）
  { bass: N.D2, pad: [N.D3, N.A3, N.F4], spicc: [N.D3, N.F3, N.A3] },
  { bass: N.Bb1, pad: [N.Bb2, N.F3, N.D4], spicc: [N.Bb2, N.D3, N.F3] },
  { bass: N.C2, pad: [N.C3, N.G3, N.E4], spicc: [N.C3, N.E3, N.G3] },
  { bass: N.A1, pad: [N.A2, N.E3, N.G3], spicc: [N.A2, N.E3, N.A3] },

  // 9-12: 高燃 Drop 副歌（国风电音爽剧燃点！）
  { bass: N.D2, pad: [N.D3, N.A3, N.D4, N.F4], spicc: [N.D3, N.A3, N.D4] },
  { bass: N.Bb1, pad: [N.Bb2, N.F3, N.Bb3, N.D4], spicc: [N.Bb2, N.F3, N.Bb3] },
  { bass: N.C2, pad: [N.C3, N.G3, N.C4, N.E4], spicc: [N.C3, N.G3, N.C4] },
  { bass: N.A1, pad: [N.A2, N.E3, N.A3, N.C4], spicc: [N.A2, N.E3, N.A3] },

  // 13-16: 高燃延续 & 丝滑回旋
  { bass: N.Bb1, pad: [N.Bb2, N.F3, N.D4], spicc: [N.Bb2, N.F3, N.D4] },
  { bass: N.C2, pad: [N.C3, N.G3, N.E4], spicc: [N.C3, N.G3, N.E4] },
  { bass: N.D2, pad: [N.D3, N.A3, N.F4], spicc: [N.D3, N.A3, N.F4] },
  { bass: N.A1, pad: [N.A2, N.E3, N.G3], spicc: [N.A2, N.E3, N.G3] },
];

PROGRESSION.forEach((bar, barIdx) => {
  const b0 = barIdx * 4;
  const isDrop = barIdx >= 8;
  const isBuild = barIdx >= 4 && barIdx < 8;

  // 1. 温暖电子铺底 Pad
  renderWarmPad(b0, bar.pad, 3.9, isDrop ? 0.16 : 0.12);

  // 2. 808 Sub-Bass（现代漫剧核心节奏弹跳）
  render808(b0, bar.bass, 2.4, isDrop ? 0.36 : 0.24);
  if (isDrop || isBuild) {
    render808(b0 + 2.5, bar.bass, 1.4, isDrop ? 0.32 : 0.2);
  }

  // 3. 短促史诗低音弦乐切分（八分音符紧绷推进！）
  for (let s = 0; s < 8; s++) {
    const accent = s === 0 || s === 3 || s === 6 ? 1.0 : 0.58;
    renderSpiccato(b0 + s * 0.5, bar.spicc, (isDrop ? 0.16 : 0.1) * accent);
  }

  // 4. 现代漫剧鼓组律动
  if (isDrop) {
    // 高燃国风电音节拍：Kick(1, 2.5, 3.5) + Snare(2, 4) + 16分 Hi-hat
    renderKick(b0, 0.44);
    renderSnareClap(b0 + 1.0, 0.24);
    renderKick(b0 + 1.5, 0.3);
    renderKick(b0 + 2.5, 0.4);
    renderSnareClap(b0 + 3.0, 0.25);
    for (let h = 0; h < 8; h++) {
      renderHiHat(b0 + h * 0.5, h % 2 === 0 ? 0.085 : 0.05, h === 7, h % 2 === 0 ? 0.24 : -0.2);
    }
    if (barIdx % 2 === 1) {
      // Trap/漫剧经典 32 分小踩镲滚花
      renderHiHat(b0 + 3.625, 0.055, false, 0.3);
      renderHiHat(b0 + 3.75, 0.065, false, -0.25);
      renderHiHat(b0 + 3.875, 0.075, false, 0.25);
    }
  } else {
    // 悬念布局节拍：沉稳心跳底鼓 + 轻脆踩镲
    renderKick(b0, 0.32);
    if (isBuild) {
      renderKick(b0 + 2.0, 0.28);
      renderSnareClap(b0 + 3.0, 0.16);
    }
    for (let h = 0; h < 8; h++) {
      renderHiHat(b0 + h * 0.5, h % 2 === 0 ? 0.055 : 0.032, false, 0.2);
    }
  }

  // 第 8 小节：AI 漫剧招牌 Riser 气压拉升，瞬间引爆副歌！
  if (barIdx === 7) {
    renderRiser(b0 + 1.0, 3.0, 0.22);
    for (let k = 0; k < 6; k++) {
      renderSnareClap(b0 + 2.0 + k * 0.33, 0.12 + k * 0.028);
    }
  }
});

// =========================================================================
// 7. 极具洗脑记忆点的「爆款国风 AI 漫剧」古筝 + 水晶铃主旋律钩子
// =========================================================================
const LEAD_HOOK = [
  // 1-4：清冷高级的国风悬念切分主旋律（极强记忆点）
  [0.0, N.A4, 0.75, 0.28], [0.75, N.D5, 0.75, 0.3], [1.5, N.F5, 0.5, 0.3], [2.0, N.E5, 1.0, 0.28], [3.0, N.D5, 1.0, 0.26],
  [4.0, N.A4, 0.75, 0.27], [4.75, N.D5, 0.75, 0.29], [5.5, N.G5, 0.5, 0.31], [6.0, N.F5, 1.0, 0.29], [7.0, N.D5, 1.0, 0.26],
  [8.0, N.G4, 0.75, 0.27], [8.75, N.C5, 0.75, 0.29], [9.5, N.E5, 0.5, 0.3], [10.0, N.G5, 1.0, 0.32], [11.0, N.E5, 1.0, 0.28],
  [12.0, N.A4, 0.75, 0.27], [12.75, N.C5, 0.75, 0.28], [13.5, N.E5, 1.5, 0.3], [15.0, N.D5, 1.0, 0.26],

  // 5-8：情绪递增，加入高八度点睛
  [16.0, N.D5, 0.75, 0.3], [16.75, N.F5, 0.75, 0.31], [17.5, N.A5, 0.5, 0.34], [18.0, N.G5, 1.0, 0.31], [19.0, N.F5, 1.0, 0.29],
  [20.0, N.D5, 0.75, 0.29], [20.75, N.F5, 0.75, 0.31], [21.5, N.Bb5, 0.5, 0.34], [22.0, N.A5, 1.0, 0.33], [23.0, N.F5, 1.0, 0.29],
  [24.0, N.E5, 0.75, 0.3], [24.75, N.G5, 0.75, 0.32], [25.5, N.C6, 0.5, 0.35], [26.0, N.A5, 1.0, 0.33], [27.0, N.G5, 1.0, 0.3],
  [28.0, N.A5, 1.5, 0.35], [29.5, N.G5, 0.5, 0.3], [30.0, N.E5, 1.0, 0.31], [31.0, N.A5, 1.0, 0.34],

  // 9-12：高燃副歌 Drop！（爽剧逆袭爆燃古筝双音旋律）
  [32.0, N.A5, 0.75, 0.36], [32.75, N.D6, 0.75, 0.38], [33.5, N.C6, 0.5, 0.34], [34.0, N.A5, 1.0, 0.36], [35.0, N.F5, 0.5, 0.32], [35.5, N.G5, 0.5, 0.33],
  [36.0, N.A5, 0.75, 0.36], [36.75, N.Bb5, 0.75, 0.38], [37.5, N.A5, 0.5, 0.34], [38.0, N.G5, 1.0, 0.35], [39.0, N.F5, 1.0, 0.33],
  [40.0, N.G5, 0.75, 0.35], [40.75, N.C6, 0.75, 0.38], [41.5, N.A5, 0.5, 0.34], [42.0, N.G5, 1.0, 0.35], [43.0, N.E5, 1.0, 0.32],
  [44.0, N.A5, 1.25, 0.37], [45.25, N.G5, 0.75, 0.34], [46.0, N.E5, 1.0, 0.33], [47.0, N.D5, 1.0, 0.32],

  // 13-16：副歌收束，余韵回环接回第 1 拍
  [48.0, N.F5, 0.75, 0.35], [48.75, N.Bb5, 0.75, 0.37], [49.5, N.A5, 0.5, 0.34], [50.0, N.G5, 1.0, 0.34], [51.0, N.F5, 1.0, 0.32],
  [52.0, N.G5, 0.75, 0.35], [52.75, N.C6, 0.75, 0.37], [53.5, N.A5, 0.5, 0.34], [54.0, N.G5, 1.0, 0.34], [55.0, N.E5, 1.0, 0.32],
  [56.0, N.D5, 0.75, 0.35], [56.75, N.F5, 0.75, 0.36], [57.5, N.A5, 1.5, 0.38], [59.0, N.G5, 1.0, 0.33],
  [60.0, N.A5, 1.5, 0.35], [61.5, N.G5, 0.75, 0.31], [62.25, N.E5, 0.75, 0.3], [63.0, N.C5, 1.0, 0.28],
];

for (const [b, f, d, a] of LEAD_HOOK) {
  renderGuzhengLead(b, f, Math.max(0.6, d * BEAT + 0.45), a, -0.1);
  // 叠一层晶莹水晶铃音（漫剧标志性的空灵电音国风质感）
  renderPluckBell(b, f, Math.max(0.5, d * BEAT + 0.5), a * (b >= 32 ? 0.46 : 0.3), 0.14);
}

// =========================================================================
// 8. 环形立体声混响 + 母带润色标准化
// =========================================================================
function applyCircularReverb(inL, inR, wet = 0.26) {
  const len = inL.length;
  const combDelaysL = [1116, 1188, 1277, 1356].map((d) => Math.round((d * SR) / 44100));
  const combDelaysR = [1139, 1211, 1300, 1379].map((d) => Math.round((d * SR) / 44100));
  const feedback = 0.74;
  const damp = 0.28;

  function processCombBank(input, delays) {
    const out = new Float32Array(len);
    for (const d of delays) {
      const buf = new Float32Array(d);
      let ptr = 0;
      let store = 0;
      const warmup = Math.min(len, Math.round(SR * 1.6));
      for (let i = len - warmup; i < len; i++) {
        const y = buf[ptr];
        store = y * (1 - damp) + store * damp;
        buf[ptr] = input[i] + store * feedback;
        ptr = (ptr + 1) % d;
      }
      for (let i = 0; i < len; i++) {
        const y = buf[ptr];
        store = y * (1 - damp) + store * damp;
        buf[ptr] = input[i] + store * feedback;
        ptr = (ptr + 1) % d;
        out[i] += y * 0.25;
      }
    }
    return out;
  }

  const revL = processCombBank(inL, combDelaysL);
  const revR = processCombBank(inR, combDelaysR);

  for (let i = 0; i < len; i++) {
    inL[i] = inL[i] * (1 - wet * 0.28) + (revL[i] * 0.8 + revR[i] * 0.2) * wet;
    inR[i] = inR[i] * (1 - wet * 0.28) + (revR[i] * 0.8 + revL[i] * 0.2) * wet;
  }
}

applyCircularReverb(L, R, 0.26);

let maxPeak = 0.001;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  L[i] = Math.tanh(L[i] * 1.15);
  R[i] = Math.tanh(R[i] * 1.15);
  const p = Math.max(Math.abs(L[i]), Math.abs(R[i]));
  if (p > maxPeak) maxPeak = p;
}
const norm = 0.88 / maxPeak;

const dataSize = TOTAL_SAMPLES * 4;
const wav = Buffer.alloc(44 + dataSize);
wav.write('RIFF', 0);
wav.writeUInt32LE(36 + dataSize, 4);
wav.write('WAVE', 8);
wav.write('fmt ', 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < TOTAL_SAMPLES; i++) {
  const sL = Math.max(-1, Math.min(1, L[i] * norm));
  const sR = Math.max(-1, Math.min(1, R[i] * norm));
  wav.writeInt16LE(Math.round(sL * 32767), offset);
  wav.writeInt16LE(Math.round(sR * 32767), offset + 2);
  offset += 4;
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, wav);
console.log(`Generated ${OUT_PATH} (${(wav.length / 1024 / 1024).toFixed(2)} MB, ${(TOTAL_SAMPLES / SR).toFixed(2)}s @ ${SR}Hz)`);
