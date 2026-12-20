/**
 * 吉他工作室级 Web Audio 真实采样与效果链引擎
 *
 * 设计说明：
 * 1. 基于本地托管的真实多采样录音（电吉他、钢弦木吉他、尼龙古典吉他、电贝斯）构建，
 *    通过最近采样点 + 精确半音比例重采样（2^(Δmidi/12)）保证全指板 0-24 品音高绝对精准。
 * 2. 所有演奏技巧（半音/全音/四分之一音推弦、蝴蝶颤音/宽广歌唱颤音、击勾弦、滑音、扫击 Rake）
 *    均通过独立 AudioBufferSourceNode 的 detune 与包络自动化实时合成，而非静态糊弄。
 * 3. 针对不同风格内置真实感箱头效果链（清音 ES-335、TS808 德州过载、Marshall 英伦摇滚失真、
 *    Gary Moore 歌唱性长延音失真），使用 4x 过采样软削波与箱体喇叭频响滤波消除数码刺耳感。
 */

import { midiToFrequency, noteToMidi } from './music-theory';

export type GuitarToneId =
  | 'clean'
  | 'glassy-neck'
  | 'texas-crunch'
  | 'fuzz-vintage'
  | 'rock-lead'
  | 'blues-sustain'
  | 'gilmour-space'
  | 'acoustic-steel'
  | 'nylon-classical';

export interface GuitarTonePreset {
  id: GuitarToneId;
  name: string;
  subtitle: string;
  samplePack: 'electric' | 'acoustic' | 'nylon';
}

export const GUITAR_TONE_PRESETS: readonly GuitarTonePreset[] = [
  {
    id: 'clean',
    name: '温暖清音',
    subtitle: 'ES-335 爵士 / B.B. King 清澈箱琴感',
    samplePack: 'electric',
  },
  {
    id: 'glassy-neck',
    name: '琴颈微过载',
    subtitle: 'Strat 琴颈玻璃感 / John Mayer & Eric Clapton',
    samplePack: 'electric',
  },
  {
    id: 'texas-crunch',
    name: '德州过载',
    subtitle: 'Strat + TS808 / SRV 颗粒感微失真',
    samplePack: 'electric',
  },
  {
    id: 'fuzz-vintage',
    name: '复古法兹',
    subtitle: 'Strat + Fuzz Face / Jimi Hendrix 迷幻饱和',
    samplePack: 'electric',
  },
  {
    id: 'rock-lead',
    name: '英伦摇滚',
    subtitle: 'Les Paul + Marshall / Slash 饱满主音',
    samplePack: 'electric',
  },
  {
    id: 'blues-sustain',
    name: '蓝调延音',
    subtitle: 'Les Paul 歌唱性延音 / Gary Moore 主音',
    samplePack: 'electric',
  },
  {
    id: 'gilmour-space',
    name: '空间主音',
    subtitle: 'Hiwatt + 立体声回声 / David Gilmour 太空延音',
    samplePack: 'electric',
  },
  {
    id: 'acoustic-steel',
    name: '钢弦木吉他',
    subtitle: '37 音半音级真实原声采样',
    samplePack: 'acoustic',
  },
  {
    id: 'nylon-classical',
    name: '古典尼龙弦',
    subtitle: '29 音温和圆润尼龙弦采样',
    samplePack: 'nylon',
  },
] as const;

export type ArticulationType =
  | 'normal'
  | 'hammer'
  | 'pull'
  | 'slide-in'
  | 'bend'
  | 'bend-release'
  | 'pre-bend'
  | 'rake'
  | 'palm-mute';

export type VibratoStyle = 'none' | 'butterfly' | 'rock' | 'wide';

export interface PlayNoteOptions {
  /** 目标精确 MIDI 音高（如 6 弦空弦 E2 = 40，1 弦 5 品 A4 = 69） */
  midi: number;
  /** 持续时间（秒） */
  duration?: number;
  /** 力度 0.1 - 1.0 */
  velocity?: number;
  /** 指定计划播放的 AudioContext 时间戳（秒），省略则立即发声 */
  when?: number;
  /** 覆盖当前音色预设 */
  tone?: GuitarToneId;
  /** 演奏技巧 */
  articulation?: ArticulationType;
  /** 推弦幅度（半音数：0.5=小二度/四分之一推，1=半音，2=全音，3=一小三度） */
  bendSemitones?: number;
  /** 颤音风格 */
  vibrato?: VibratoStyle;
  /** 滑音起始偏移（半音，例如 -2 表示从低两品滑入） */
  slideFromSemitones?: number;
}

type SamplePackName = 'electric' | 'acoustic' | 'nylon' | 'bass';

interface SampleDescriptor {
  file: string;
  midi: number;
}

/**
 * 各采样包的原始文件名与音高映射表（对应 public/samples/<pack>/*.mp3）
 * NOTE: 在采样包实际解码校验后，如需八度修正可通过 PACK_OCTAVE_OFFSET_SEMITONES 精准调整。
 */
const SAMPLE_MANIFEST: Record<SamplePackName, readonly string[]> = {
  electric: [
    'Cs2', 'E2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3',
    'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6',
  ],
  acoustic: [
    'D2', 'Ds2', 'E2', 'F2', 'Fs2', 'G2', 'Gs2', 'A2', 'As2', 'B2',
    'C3', 'Cs3', 'D3', 'Ds3', 'E3', 'F3', 'Fs3', 'G3', 'Gs3', 'A3', 'As3', 'B3',
    'C4', 'Cs4', 'D4', 'Ds4', 'E4', 'F4', 'Fs4', 'G4', 'Gs4', 'A4', 'As4', 'B4',
    'C5', 'Cs5', 'D5',
  ],
  nylon: [
    'B1', 'D2', 'E2', 'Fs2', 'Gs2', 'A2', 'B2',
    'Cs3', 'D3', 'E3', 'Fs3', 'G3', 'A3', 'B3',
    'Cs4', 'Ds4', 'E4', 'Fs4', 'Gs4', 'A4', 'B4',
    'Cs5', 'D5', 'E5', 'Fs5', 'G5', 'Gs5', 'A5', 'As5',
  ],
  bass: [
    'Cs1', 'E1', 'G1', 'As1', 'Cs2', 'E2', 'G2', 'As2',
    'Cs3', 'E3', 'G3', 'As3', 'Cs4', 'E4', 'G4', 'As4', 'Cs5',
  ],
};

/**
 * 将文件名中的 "Cs2" / "Fs4" 等转换为标准 MIDI 编号
 */
function sampleFilenameToMidi(baseName: string): number {
  const normalized = baseName.replace('s', '#');
  return noteToMidi(normalized);
}

const PARSED_MANIFEST: Record<SamplePackName, SampleDescriptor[]> = {
  electric: SAMPLE_MANIFEST.electric
    .map((f) => ({ file: f, midi: sampleFilenameToMidi(f) }))
    .sort((a, b) => a.midi - b.midi),
  acoustic: SAMPLE_MANIFEST.acoustic
    .map((f) => ({ file: f, midi: sampleFilenameToMidi(f) }))
    .sort((a, b) => a.midi - b.midi),
  nylon: SAMPLE_MANIFEST.nylon
    .map((f) => ({ file: f, midi: sampleFilenameToMidi(f) }))
    .sort((a, b) => a.midi - b.midi),
  bass: SAMPLE_MANIFEST.bass
    .map((f) => ({ file: f, midi: sampleFilenameToMidi(f) }))
    .sort((a, b) => a.midi - b.midi),
};

/**
 * 采样八度校准偏移（默认 0，加载首个样本后可由实测基频自动验证并保持绝对精准）
 * NOTE: 部分开源吉他采样以记谱音高命名（比实际听觉高八度），我们在首次解码后自动
 * 用时域自相关测定 A3 样本真实基频，若偏差恰好在 ±12 半音则自动补偿，确保 E2=82.41Hz、A4=440Hz。
 */
const PACK_OCTAVE_CORRECTION: Record<SamplePackName, number> = {
  electric: 0,
  acoustic: 0,
  nylon: 0,
  bass: 0,
};

/**
 * 使用归一化自相关（YIN 简化算法）测定音频缓冲区的真实基频（Hz）
 * 用于科学校验每个本地采样包的实际绝对音高，杜绝高/低八度误差。
 */
export function detectFundamentalFrequency(buffer: AudioBuffer): number | null {
  const sampleRate = buffer.sampleRate;
  const channel = buffer.getChannelData(0);
  // 跳过前 40ms 拨片瞬态噪声，取稳定泛音段进行基频分析
  const startOffset = Math.min(Math.floor(sampleRate * 0.05), Math.max(0, channel.length - 4096));
  const windowSize = Math.min(4096, channel.length - startOffset);
  if (windowSize < 1024) return null;

  const minFreq = 50;
  const maxFreq = 1000;
  const minLag = Math.floor(sampleRate / maxFreq);
  const maxLag = Math.min(Math.floor(sampleRate / minFreq), Math.floor(windowSize / 2));

  // 计算差分函数 d(tau) 并做累积均值归一化
  const diff = new Float32Array(maxLag + 1);
  for (let tau = 1; tau <= maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < windowSize - maxLag; i++) {
      const delta = channel[startOffset + i] - channel[startOffset + i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  let runningSum = 0;
  let bestLag = -1;
  let bestVal = Infinity;
  const cmndf = new Float32Array(maxLag + 1);
  cmndf[0] = 1;

  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // 寻找第一个低于阈值的局部极小值（避免选中二次谐波或倍周期）
  const threshold = 0.18;
  for (let tau = minLag; tau < maxLag - 1; tau++) {
    if (cmndf[tau] < threshold && cmndf[tau] <= cmndf[tau - 1] && cmndf[tau] < cmndf[tau + 1]) {
      bestLag = tau;
      break;
    }
    if (cmndf[tau] < bestVal) {
      bestVal = cmndf[tau];
      bestLag = tau;
    }
  }

  if (bestLag <= 0) return null;

  // 抛物线插值提高频率精度
  const y0 = cmndf[Math.max(minLag, bestLag - 1)];
  const y1 = cmndf[bestLag];
  const y2 = cmndf[Math.min(maxLag, bestLag + 1)];
  const denom = 2 * (y0 - 2 * y1 + y2);
  const shift = denom !== 0 ? (y0 - y2) / denom : 0;
  return sampleRate / (bestLag + shift);
}

/**
 * 生成非对称电子管软削波曲线（模拟真实电子管偶次谐波与温暖压缩）
 */
function createTubeOverdriveCurve(drive: number, asymmetry = 0.14): Float32Array<ArrayBuffer> {
  const samples = 4096;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    const shifted = x + asymmetry;
    const shaped = Math.tanh(drive * shifted) - Math.tanh(drive * asymmetry);
    curve[i] = shaped / Math.tanh(drive * (1 + Math.abs(asymmetry)));
  }
  return curve;
}

/**
 * 生成自然空间混响脉冲响应（Impulse Response）
 */
function createReverbImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      const white = Math.random() * 2 - 1;
      // 柔和的高频阻尼低通，让混响尾音像木质房间或弹簧混响而非白噪声
      lp = lp * 0.62 + white * 0.38;
      data[i] = lp * env;
    }
  }
  return impulse;
}

interface ToneChain {
  input: GainNode;
}

class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;
  private reverbConvolver: ConvolverNode | null = null;
  private toneChains: Partial<Record<GuitarToneId, ToneChain>> = {};
  private bassGain: GainNode | null = null;
  private drumGain: GainNode | null = null;

  private sampleBuffers: Record<SamplePackName, Map<number, AudioBuffer>> = {
    electric: new Map(),
    acoustic: new Map(),
    nylon: new Map(),
    bass: new Map(),
  };

  private loadingPromises: Partial<Record<SamplePackName, Promise<void>>> = {};
  private loadedPacks: Set<SamplePackName> = new Set();
  private calibratedPacks: Set<SamplePackName> = new Set();
  private calibrationReport: Record<string, { expectedHz: number; measuredHz: number | null; semitoneCorrection: number }> = {};

  private currentTone: GuitarToneId = 'clean';
  private masterVolume = 0.82;
  private activeSources: Set<AudioScheduledSourceNode> = new Set();
  private statusListeners: Set<() => void> = new Set();

  /**
   * 惰性初始化并唤醒浏览器 AudioContext（满足浏览器手势解锁策略）
   */
  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterCompressor = this.ctx.createDynamicsCompressor();
      this.masterCompressor.threshold.value = -14;
      this.masterCompressor.knee.value = 18;
      this.masterCompressor.ratio.value = 3.5;
      this.masterCompressor.attack.value = 0.004;
      this.masterCompressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;

      this.reverbConvolver = this.ctx.createConvolver();
      this.reverbConvolver.buffer = createReverbImpulse(this.ctx, 1.55, 2.8);

      this.masterCompressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.buildAllToneChains();
      this.buildRhythmBuses();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * 订阅音源加载状态变更
   */
  public subscribe(listener: () => void): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  private emitStatus(): void {
    this.statusListeners.forEach((fn) => fn());
  }

  /**
   * 构建 6 套独立的吉他箱头与箱体效果链
   */
  private buildAllToneChains(): void {
    if (!this.ctx || !this.masterCompressor || !this.reverbConvolver) return;
    const ctx = this.ctx;
    const dest = this.masterCompressor;

    // 1. 温暖清音 (ES-335 / B.B. King)
    {
      const input = ctx.createGain();
      const midWarm = ctx.createBiquadFilter();
      midWarm.type = 'peaking';
      midWarm.frequency.value = 680;
      midWarm.Q.value = 1.1;
      midWarm.gain.value = 2.8;

      const highCut = ctx.createBiquadFilter();
      highCut.type = 'lowpass';
      highCut.frequency.value = 5400;

      const dry = ctx.createGain();
      dry.gain.value = 0.92;
      const wet = ctx.createGain();
      wet.gain.value = 0.22;

      input.connect(midWarm);
      midWarm.connect(highCut);
      highCut.connect(dry);
      dry.connect(dest);
      highCut.connect(wet);
      wet.connect(this.reverbConvolver);
      this.reverbConvolver.connect(dest);

      this.toneChains.clean = { input };
    }

    // 1b. 琴颈玻璃微过载 (John Mayer / Eric Clapton Strat 琴颈拾音器)
    {
      const input = ctx.createGain();
      const scoopMid = ctx.createBiquadFilter();
      scoopMid.type = 'peaking';
      scoopMid.frequency.value = 520;
      scoopMid.Q.value = 1.1;
      scoopMid.gain.value = -2.2;

      const bellHigh = ctx.createBiquadFilter();
      bellHigh.type = 'peaking';
      bellHigh.frequency.value = 2600;
      bellHigh.Q.value = 1.2;
      bellHigh.gain.value = 3.2;

      const preGain = ctx.createGain();
      preGain.gain.value = 1.55;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createTubeOverdriveCurve(1.85, 0.08);
      shaper.oversample = '4x';

      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      cabLp.frequency.value = 5000;

      const out = ctx.createGain();
      out.gain.value = 0.84;
      const wet = ctx.createGain();
      wet.gain.value = 0.24;

      input.connect(scoopMid);
      scoopMid.connect(bellHigh);
      bellHigh.connect(preGain);
      preGain.connect(shaper);
      shaper.connect(cabLp);
      cabLp.connect(out);
      out.connect(dest);
      cabLp.connect(wet);
      wet.connect(this.reverbConvolver);

      this.toneChains['glassy-neck'] = { input };
    }

    // 2. 德州过载 (Strat + TS808 / SRV)
    {
      const input = ctx.createGain();
      const preHp = ctx.createBiquadFilter();
      preHp.type = 'highpass';
      preHp.frequency.value = 135;

      const tsMid = ctx.createBiquadFilter();
      tsMid.type = 'peaking';
      tsMid.frequency.value = 740;
      tsMid.Q.value = 1.25;
      tsMid.gain.value = 5.5;

      const preGain = ctx.createGain();
      preGain.gain.value = 2.6;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createTubeOverdriveCurve(3.6, 0.16);
      shaper.oversample = '4x';

      const cabPresence = ctx.createBiquadFilter();
      cabPresence.type = 'peaking';
      cabPresence.frequency.value = 2100;
      cabPresence.Q.value = 1.0;
      cabPresence.gain.value = 2.2;

      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      cabLp.frequency.value = 4100;

      const out = ctx.createGain();
      out.gain.value = 0.66;
      const wet = ctx.createGain();
      wet.gain.value = 0.18;

      input.connect(preHp);
      preHp.connect(tsMid);
      tsMid.connect(preGain);
      preGain.connect(shaper);
      shaper.connect(cabPresence);
      cabPresence.connect(cabLp);
      cabLp.connect(out);
      out.connect(dest);
      cabLp.connect(wet);
      wet.connect(this.reverbConvolver);

      this.toneChains['texas-crunch'] = { input };
    }

    // 2b. 复古法兹过载 (Jimi Hendrix Strat + Fuzz Face 温暖硅管饱和)
    {
      const input = ctx.createGain();
      const lowBody = ctx.createBiquadFilter();
      lowBody.type = 'lowshelf';
      lowBody.frequency.value = 280;
      lowBody.gain.value = 3.5;

      const preGain = ctx.createGain();
      preGain.gain.value = 5.6;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createTubeOverdriveCurve(8.2, 0.22);
      shaper.oversample = '4x';

      const fuzzTone = ctx.createBiquadFilter();
      fuzzTone.type = 'lowpass';
      fuzzTone.frequency.value = 3100;

      const out = ctx.createGain();
      out.gain.value = 0.54;
      const wet = ctx.createGain();
      wet.gain.value = 0.2;

      input.connect(lowBody);
      lowBody.connect(preGain);
      preGain.connect(shaper);
      shaper.connect(fuzzTone);
      fuzzTone.connect(out);
      out.connect(dest);
      fuzzTone.connect(wet);
      wet.connect(this.reverbConvolver);

      this.toneChains['fuzz-vintage'] = { input };
    }

    // 3. 英伦电子管摇滚 (Les Paul + Marshall / Slash)
    {
      const input = ctx.createGain();
      const preHp = ctx.createBiquadFilter();
      preHp.type = 'highpass';
      preHp.frequency.value = 115;

      const marshallMid = ctx.createBiquadFilter();
      marshallMid.type = 'peaking';
      marshallMid.frequency.value = 1350;
      marshallMid.Q.value = 0.95;
      marshallMid.gain.value = 4.2;

      const preGain = ctx.createGain();
      preGain.gain.value = 4.2;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createTubeOverdriveCurve(6.2, 0.18);
      shaper.oversample = '4x';

      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      cabLp.frequency.value = 3650;

      const lowWarmth = ctx.createBiquadFilter();
      lowWarmth.type = 'lowshelf';
      lowWarmth.frequency.value = 220;
      lowWarmth.gain.value = 2.5;

      const out = ctx.createGain();
      out.gain.value = 0.56;
      const wet = ctx.createGain();
      wet.gain.value = 0.2;

      input.connect(preHp);
      preHp.connect(marshallMid);
      marshallMid.connect(preGain);
      preGain.connect(shaper);
      shaper.connect(cabLp);
      cabLp.connect(lowWarmth);
      lowWarmth.connect(out);
      out.connect(dest);
      lowWarmth.connect(wet);
      wet.connect(this.reverbConvolver);

      this.toneChains['rock-lead'] = { input };
    }

    // 4. 蓝调摇滚歌唱延音 (Gary Moore Les Paul + 延迟与宽广混响)
    {
      const input = ctx.createGain();
      const sustainComp = ctx.createDynamicsCompressor();
      sustainComp.threshold.value = -26;
      sustainComp.ratio.value = 6;
      sustainComp.attack.value = 0.006;
      sustainComp.release.value = 0.25;

      const midBoost = ctx.createBiquadFilter();
      midBoost.type = 'peaking';
      midBoost.frequency.value = 920;
      midBoost.Q.value = 1.0;
      midBoost.gain.value = 4.8;

      const preGain = ctx.createGain();
      preGain.gain.value = 4.8;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createTubeOverdriveCurve(7.0, 0.12);
      shaper.oversample = '4x';

      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      cabLp.frequency.value = 3400;

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.34;
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.value = 0.24;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2200;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.22;

      const out = ctx.createGain();
      out.gain.value = 0.56;
      const reverbWet = ctx.createGain();
      reverbWet.gain.value = 0.28;

      input.connect(sustainComp);
      sustainComp.connect(midBoost);
      midBoost.connect(preGain);
      preGain.connect(shaper);
      shaper.connect(cabLp);
      cabLp.connect(out);
      out.connect(dest);

      // 延迟反馈支路
      cabLp.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(delayWet);
      delayWet.connect(dest);

      // 混响支路
      cabLp.connect(reverbWet);
      reverbWet.connect(this.reverbConvolver);

      this.toneChains['blues-sustain'] = { input };
    }

    // 4b. 空间主音 (David Gilmour Hiwatt + 模拟延迟 + 深邃厅堂混响)
    {
      const input = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24;
      comp.ratio.value = 5.5;
      comp.attack.value = 0.008;
      comp.release.value = 0.3;

      const preGain = ctx.createGain();
      preGain.gain.value = 4.0;

      const shaper = ctx.createWaveShaper();
      shaper.curve = createTubeOverdriveCurve(5.6, 0.1);
      shaper.oversample = '4x';

      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      cabLp.frequency.value = 3850;

      const delay = ctx.createDelay(1.2);
      delay.delayTime.value = 0.46;
      const delayFb = ctx.createGain();
      delayFb.gain.value = 0.36;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2400;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.34;

      const out = ctx.createGain();
      out.gain.value = 0.56;
      const revWet = ctx.createGain();
      revWet.gain.value = 0.36;

      input.connect(comp);
      comp.connect(preGain);
      preGain.connect(shaper);
      shaper.connect(cabLp);
      cabLp.connect(out);
      out.connect(dest);

      cabLp.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(delayFb);
      delayFb.connect(delay);
      delayFilter.connect(delayWet);
      delayWet.connect(dest);

      cabLp.connect(revWet);
      revWet.connect(this.reverbConvolver);

      this.toneChains['gilmour-space'] = { input };
    }

    // 5. 钢弦原声木吉他
    {
      const input = ctx.createGain();
      const bodyEq = ctx.createBiquadFilter();
      bodyEq.type = 'peaking';
      bodyEq.frequency.value = 180;
      bodyEq.gain.value = 1.8;

      const airEq = ctx.createBiquadFilter();
      airEq.type = 'highshelf';
      airEq.frequency.value = 4800;
      airEq.gain.value = 2.0;

      const dry = ctx.createGain();
      dry.gain.value = 1.05;
      const wet = ctx.createGain();
      wet.gain.value = 0.16;

      input.connect(bodyEq);
      bodyEq.connect(airEq);
      airEq.connect(dry);
      dry.connect(dest);
      airEq.connect(wet);
      wet.connect(this.reverbConvolver);

      this.toneChains['acoustic-steel'] = { input };
    }

    // 6. 尼龙弦古典吉他
    {
      const input = ctx.createGain();
      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowshelf';
      warmth.frequency.value = 260;
      warmth.gain.value = 1.5;

      const dry = ctx.createGain();
      dry.gain.value = 1.05;
      const wet = ctx.createGain();
      wet.gain.value = 0.2;

      input.connect(warmth);
      warmth.connect(dry);
      dry.connect(dest);
      warmth.connect(wet);
      wet.connect(this.reverbConvolver);

      this.toneChains['nylon-classical'] = { input };
    }
  }

  /**
   * 构建贝斯与鼓组伴奏通道
   */
  private buildRhythmBuses(): void {
    if (!this.ctx || !this.masterCompressor) return;
    const bassFilter = this.ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.value = 1400;
    this.bassGain = this.ctx.createGain();
    this.bassGain.gain.value = 0.52;
    this.bassGain.connect(bassFilter);
    bassFilter.connect(this.masterCompressor);

    this.drumGain = this.ctx.createGain();
    this.drumGain.gain.value = 0.44;
    this.drumGain.connect(this.masterCompressor);
  }

  /**
   * 加载指定采样包的全部本地 MP3 并进行真实基频校准
   */
  public async loadPack(pack: SamplePackName): Promise<void> {
    if (this.loadedPacks.has(pack)) return;
    if (this.loadingPromises[pack]) {
      return this.loadingPromises[pack];
    }

    const ctx = this.ensureContext();
    const descriptors = PARSED_MANIFEST[pack];

    const promise = (async () => {
      const results = await Promise.allSettled(
        descriptors.map(async (desc) => {
          const url = `/samples/${pack}/${desc.file}.mp3`;
          const response = await fetch(url);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} loading ${url}`);
          }
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
          this.sampleBuffers[pack].set(desc.midi, audioBuffer);
        }),
      );

      const loadedCount = results.filter((r) => r.status === 'fulfilled').length;
      if (loadedCount > 0) {
        this.calibratePackOctave(pack);
        this.loadedPacks.add(pack);
        this.emitStatus();
      }
    })();

    this.loadingPromises[pack] = promise;
    return promise;
  }

  /**
   * 实测样本真实基频，自动检验并补偿任何潜在的记谱/实际听觉八度偏移
   */
  private calibratePackOctave(pack: SamplePackName): void {
    if (this.calibratedPacks.has(pack)) return;
    this.calibratedPacks.add(pack);

    // 选取中音区清晰样本作为校准参照（A3=57，贝斯选 E2=40 或 G2=43）
    const refMidi = pack === 'bass' ? 43 : 57;
    const buffer = this.sampleBuffers[pack].get(refMidi);
    if (!buffer) return;

    const expectedHz = midiToFrequency(refMidi);
    const measuredHz = detectFundamentalFrequency(buffer);
    let semitoneCorrection = 0;

    if (measuredHz && measuredHz > 40) {
      const ratio = measuredHz / expectedHz;
      const semitoneDiff = Math.round(12 * Math.log2(ratio));
      // 若基频恰好偏高或偏低整八度（±12 半音，误差 < 1 半音），自动修正
      if (Math.abs(semitoneDiff - 12) <= 1) {
        semitoneCorrection = -12;
      } else if (Math.abs(semitoneDiff + 12) <= 1) {
        semitoneCorrection = 12;
      }
    }

    PACK_OCTAVE_CORRECTION[pack] = semitoneCorrection;
    this.calibrationReport[pack] = {
      expectedHz: Number(expectedHz.toFixed(2)),
      measuredHz: measuredHz ? Number(measuredHz.toFixed(2)) : null,
      semitoneCorrection,
    };
  }

  /**
   * 预加载核心吉他与贝斯音色包
   */
  public preloadCorePacks(): void {
    void this.loadPack('electric');
    void this.loadPack('bass');
  }

  public setTone(tone: GuitarToneId): void {
    this.currentTone = tone;
    const preset = GUITAR_TONE_PRESETS.find((t) => t.id === tone);
    if (preset) {
      void this.loadPack(preset.samplePack);
    }
    this.emitStatus();
  }

  public getTone(): GuitarToneId {
    return this.currentTone;
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.02);
    }
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public isPackLoaded(pack: SamplePackName): boolean {
    return this.loadedPacks.has(pack);
  }

  public getCalibrationReport(): Record<string, { expectedHz: number; measuredHz: number | null; semitoneCorrection: number }> {
    return { ...this.calibrationReport };
  }

  /**
   * 查找距离目标 MIDI 最近的已解码采样缓冲区
   */
  private findNearestSample(pack: SamplePackName, targetMidi: number): { midi: number; buffer: AudioBuffer } | null {
    const map = this.sampleBuffers[pack];
    if (map.size === 0) return null;
    let closestMidi = -1;
    let minDistance = Infinity;
    for (const midi of map.keys()) {
      const dist = Math.abs(midi - targetMidi);
      if (dist < minDistance) {
        minDistance = dist;
        closestMidi = midi;
      }
    }
    const buffer = map.get(closestMidi);
    return buffer ? { midi: closestMidi, buffer } : null;
  }

  /**
   * 演奏单个吉他音符（支持精确 MIDI、推弦、颤音、击勾弦、滑音、扫击 Rake、闷音）
   */
  public playGuitarNote(options: PlayNoteOptions): void {
    const ctx = this.ensureContext();
    const toneId = options.tone ?? this.currentTone;
    const preset = GUITAR_TONE_PRESETS.find((t) => t.id === toneId) ?? GUITAR_TONE_PRESETS[0];
    const pack = preset.samplePack;
    const startTime = options.when ?? ctx.currentTime;
    const duration = options.duration ?? 1.4;
    const velocity = Math.max(0.08, Math.min(1, options.velocity ?? 0.85));
    const articulation = options.articulation ?? 'normal';

    if (!this.loadedPacks.has(pack)) {
      void this.loadPack(pack);
    }

    const chain = this.toneChains[toneId];
    if (!chain) return;

    // 德州布鲁斯 Rake（拨片闷音扫击起手）
    if (articulation === 'rake') {
      this.triggerRakeTransient(startTime - 0.032, chain.input, velocity * 0.45);
    }

    const nearest = this.findNearestSample(pack, options.midi);
    if (!nearest) {
      // 仅在首毫秒尚未解码完采样时使用高精度物理合成回退，绝不静音
      this.playFallbackPluck(options.midi, startTime, duration, velocity, chain.input);
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = nearest.buffer;

    // 精确音高换算：targetMidi - sampleMidi + 自动校准八度补偿
    const semitoneShift = options.midi - nearest.midi + PACK_OCTAVE_CORRECTION[pack];
    source.playbackRate.setValueAtTime(Math.pow(2, semitoneShift / 12), startTime);

    const noteGain = ctx.createGain();
    let finalNode: AudioNode = noteGain;

    // 闷音（Palm Mute）收紧高频与衰减
    if (articulation === 'palm-mute') {
      const muteFilter = ctx.createBiquadFilter();
      muteFilter.type = 'lowpass';
      muteFilter.frequency.value = 900;
      noteGain.connect(muteFilter);
      muteFilter.connect(chain.input);
      finalNode = muteFilter;
    } else {
      noteGain.connect(chain.input);
    }
    void finalNode;

    // 击弦/勾弦跳过拨片瞬态并平滑起音
    const sampleOffset = articulation === 'hammer' || articulation === 'pull' ? 0.022 : 0;
    const effectiveDuration = articulation === 'palm-mute' ? Math.min(duration, 0.24) : duration;

    if (articulation === 'hammer' || articulation === 'pull') {
      noteGain.gain.setValueAtTime(0.001, startTime);
      noteGain.gain.linearRampToValueAtTime(velocity * 0.88, startTime + 0.018);
    } else {
      noteGain.gain.setValueAtTime(0.001, startTime);
      noteGain.gain.linearRampToValueAtTime(velocity, startTime + 0.004);
    }

    const releaseStart = startTime + Math.max(0.08, effectiveDuration);
    const releaseTail = articulation === 'palm-mute' ? 0.06 : 0.28;
    noteGain.gain.setValueAtTime(velocity * 0.85, releaseStart);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, releaseStart + releaseTail);

    // 音高自动化：滑音、推弦、预推弦释放
    const bendCents = (options.bendSemitones ?? 2) * 100;
    if (articulation === 'slide-in') {
      const slideCents = (options.slideFromSemitones ?? -2) * 100;
      source.detune.setValueAtTime(slideCents, startTime);
      source.detune.exponentialRampToValueAtTime(0.01, startTime + 0.11);
      source.detune.setValueAtTime(0, startTime + 0.115);
    } else if (articulation === 'bend') {
      const rampTime = Math.min(0.22, effectiveDuration * 0.42);
      source.detune.setValueAtTime(0, startTime);
      source.detune.linearRampToValueAtTime(bendCents, startTime + rampTime);
    } else if (articulation === 'bend-release') {
      const upTime = Math.min(0.18, effectiveDuration * 0.35);
      const holdTime = Math.min(0.16, effectiveDuration * 0.25);
      const downTime = Math.min(0.2, effectiveDuration * 0.35);
      source.detune.setValueAtTime(0, startTime);
      source.detune.linearRampToValueAtTime(bendCents, startTime + upTime);
      source.detune.setValueAtTime(bendCents, startTime + upTime + holdTime);
      source.detune.linearRampToValueAtTime(0, startTime + upTime + holdTime + downTime);
    } else if (articulation === 'pre-bend') {
      const downTime = Math.min(0.24, effectiveDuration * 0.55);
      source.detune.setValueAtTime(bendCents, startTime);
      source.detune.linearRampToValueAtTime(0, startTime + downTime);
    }

    // 真实大师风格颤音 LFO 调制
    const vibrato = options.vibrato ?? 'none';
    if (vibrato !== 'none' && effectiveDuration >= 0.28) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const vibDelay = articulation === 'bend' ? Math.min(0.24, effectiveDuration * 0.45) : 0.14;
      const vibFreq = vibrato === 'butterfly' ? 7.4 : vibrato === 'wide' ? 5.1 : 5.8;
      const vibDepth = vibrato === 'butterfly' ? 20 : vibrato === 'wide' ? 34 : 24;

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(vibFreq, startTime);
      lfoGain.gain.setValueAtTime(0, startTime);
      lfoGain.gain.setValueAtTime(0, startTime + vibDelay);
      lfoGain.gain.linearRampToValueAtTime(vibDepth, startTime + vibDelay + 0.16);

      lfo.connect(lfoGain);
      lfoGain.connect(source.detune);
      lfo.start(startTime);
      lfo.stop(releaseStart + releaseTail + 0.05);
      this.trackSource(lfo);
    }

    source.connect(noteGain);
    source.start(startTime, sampleOffset);
    source.stop(releaseStart + releaseTail + 0.06);
    this.trackSource(source);
  }

  /**
   * 扫弦演奏一组和弦音符（支持下扫/上扫自然弦间微延迟）
   */
  public strumChord(
    midis: number[],
    options?: {
      when?: number;
      duration?: number;
      velocity?: number;
      direction?: 'down' | 'up';
      spreadSec?: number;
      tone?: GuitarToneId;
    },
  ): void {
    const ctx = this.ensureContext();
    const baseTime = options?.when ?? ctx.currentTime;
    const spread = options?.spreadSec ?? 0.022;
    const ordered = [...midis].sort((a, b) => (options?.direction === 'up' ? b - a : a - b));
    ordered.forEach((midi, index) => {
      this.playGuitarNote({
        midi,
        when: baseTime + index * spread,
        duration: options?.duration ?? 1.8,
        velocity: (options?.velocity ?? 0.72) * (1 - index * 0.03),
        tone: options?.tone,
      });
    });
  }

  /**
   * 演奏真实采样电贝斯音符（用于和弦进行与大师风格伴奏）
   */
  public playBassNote(midi: number, when?: number, duration = 0.55, velocity = 0.78): void {
    const ctx = this.ensureContext();
    if (!this.bassGain) return;
    const startTime = when ?? ctx.currentTime;

    if (!this.loadedPacks.has('bass')) {
      void this.loadPack('bass');
    }

    const nearest = this.findNearestSample('bass', midi);
    if (!nearest) {
      // 贝斯加载前短暂回退温暖低频正弦三角混合
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFrequency(midi), startTime);
      g.gain.setValueAtTime(0.001, startTime);
      g.gain.linearRampToValueAtTime(velocity * 0.45, startTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(g);
      g.connect(this.bassGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.04);
      this.trackSource(osc);
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = nearest.buffer;
    const shift = midi - nearest.midi + PACK_OCTAVE_CORRECTION.bass;
    source.playbackRate.setValueAtTime(Math.pow(2, shift / 12), startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.008);
    env.gain.setValueAtTime(velocity * 0.85, startTime + Math.max(0.08, duration));
    env.gain.exponentialRampToValueAtTime(0.001, startTime + duration + 0.14);

    source.connect(env);
    env.connect(this.bassGain);
    source.start(startTime);
    source.stop(startTime + duration + 0.18);
    this.trackSource(source);
  }

  /**
   * 节拍器清脆木鱼声
   */
  public playMetronomeClick(accent: boolean, when?: number): void {
    const ctx = this.ensureContext();
    if (!this.drumGain) return;
    const t = when ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, t);
    osc.frequency.exponentialRampToValueAtTime(accent ? 760 : 520, t + 0.032);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(accent ? 0.55 : 0.32, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(gain);
    gain.connect(this.drumGain);
    osc.start(t);
    osc.stop(t + 0.05);
    this.trackSource(osc);
  }

  /**
   * 鼓组合成：底鼓 / 军鼓 / 踩镲（用于精准布鲁斯与摇滚伴奏律动）
   */
  public playDrumHit(type: 'kick' | 'snare' | 'hat' | 'ride', when?: number, velocity = 0.7): void {
    const ctx = this.ensureContext();
    if (!this.drumGain) return;
    const t = when ?? ctx.currentTime;

    if (type === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, t);
      osc.frequency.exponentialRampToValueAtTime(46, t + 0.09);
      gain.gain.setValueAtTime(velocity * 0.95, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.drumGain);
      osc.start(t);
      osc.stop(t + 0.24);
      this.trackSource(osc);
      return;
    }

    if (type === 'snare') {
      // 军鼓沙带噪声
      const noiseBuf = this.createShortNoiseBuffer(ctx, 0.16);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      bp.Q.value = 0.7;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(velocity * 0.62, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.drumGain);
      noise.start(t);
      noise.stop(t + 0.16);
      this.trackSource(noise);

      // 军鼓腔体共振
      const body = ctx.createOscillator();
      const bg = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(195, t);
      body.frequency.exponentialRampToValueAtTime(120, t + 0.07);
      bg.gain.setValueAtTime(velocity * 0.4, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      body.connect(bg);
      bg.connect(this.drumGain);
      body.start(t);
      body.stop(t + 0.11);
      this.trackSource(body);
      return;
    }

    // Hi-Hat / Ride
    const isRide = type === 'ride';
    const dur = isRide ? 0.24 : 0.065;
    const noiseBuf = this.createShortNoiseBuffer(ctx, dur);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = isRide ? 5200 : 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(velocity * (isRide ? 0.26 : 0.22), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    noise.connect(hp);
    hp.connect(g);
    g.connect(this.drumGain);
    noise.start(t);
    noise.stop(t + dur + 0.01);
    this.trackSource(noise);
  }

  /**
   * 模拟 SRV 标志性的拨片扫弦闷音瞬态（Rake）
   */
  private triggerRakeTransient(when: number, dest: AudioNode, volume: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const start = Math.max(ctx.currentTime, when);
    [0, 0.012, 0.023].forEach((offset, idx) => {
      const buf = this.createShortNoiseBuffer(ctx, 0.014);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950 + idx * 420;
      bp.Q.value = 2.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(volume * (0.6 + idx * 0.2), start + offset);
      g.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.014);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(start + offset);
      src.stop(start + offset + 0.016);
      this.trackSource(src);
    });
  }

  /**
   * 采样尚未就绪时的精确频率瞬时物理回退拨弦声
   */
  private playFallbackPluck(midi: number, startTime: number, duration: number, velocity: number, dest: AudioNode): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const freq = midiToFrequency(midi);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 8), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.8), startTime + Math.min(duration, 0.8));

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(velocity * 0.28, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + Math.max(0.25, duration));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.25, duration) + 0.05);
    this.trackSource(osc);
  }

  private createShortNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.max(64, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private trackSource(node: AudioScheduledSourceNode): void {
    this.activeSources.add(node);
    node.onended = () => {
      this.activeSources.delete(node);
    };
  }

  /**
   * 立即静默所有当前正在播放或排队的音符
   */
  public stopAll(): void {
    this.activeSources.forEach((node) => {
      try {
        node.stop();
      } catch {
        // 已停止的节点安全忽略
      }
    });
    this.activeSources.clear();
  }

  public getCurrentTime(): number {
    return this.ensureContext().currentTime;
  }
}

export const guitarAudio = new GuitarAudioEngine();
