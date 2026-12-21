/**
 * 实时麦克风吉他拾音校音自定义 Hook（YIN 基频检测算法）
 *
 * 设计说明：
 * 1. 显式关闭浏览器语音降噪/回声消除/自动增益，完整保留吉他基频与泛音延音。
 * 2. 采用 4096 采样点 YIN 累积均值归一化差分算法 + 抛物线插值，精准覆盖 65 Hz（低于 Drop D）至 1100 Hz，
 *    配合噪声门限与指数平滑避免指针抖动，精度可达 ±1 音分。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { midiToFrequency, midiToNoteName } from '../core/music-theory';
import { buildStringsForTuning, type TuningPreset } from '../core/tunings';

export interface MicTunerReading {
  frequency: number;
  midi: number;
  noteName: string;
  /** 相对最近十二平均律半音的偏差（音分，-50 .. +50） */
  cents: number;
  /** 匹配到的当前调弦目标弦信息 */
  matchedStringNumber: number | null;
  matchedStringNote: string | null;
  /** 相对目标空弦的精确音分差 */
  centsFromTargetString: number | null;
}

export type MicTunerStatus = 'idle' | 'requesting' | 'listening' | 'error';

/**
 * 在实时 PCM 帧上执行 YIN 基频提取（65 Hz - 1100 Hz，吉他全频段覆盖）
 */
function yinDetectPitch(buffer: Float32Array, sampleRate: number): { freq: number; rms: number } | null {
  const len = buffer.length;
  let sumSq = 0;
  for (let i = 0; i < len; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / len);
  // 噪声门限：过滤环境底噪，仅响应有效拨弦信号
  if (rms < 0.008) {
    return null;
  }

  const half = Math.floor(len / 2);
  const minLag = Math.max(20, Math.floor(sampleRate / 1100));
  const maxLag = Math.min(half - 2, Math.floor(sampleRate / 65));

  const diff = new Float32Array(maxLag + 1);
  for (let tau = 1; tau <= maxLag; tau++) {
    let s = 0;
    for (let i = 0; i < half; i++) {
      const d = buffer[i] - buffer[i + tau];
      s += d * d;
    }
    diff[tau] = s;
  }

  let runningSum = 0;
  const cmndf = new Float32Array(maxLag + 1);
  cmndf[0] = 1;
  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // 寻找首个低于绝对阈值 0.14 的局部谷点
  let bestLag = -1;
  for (let tau = minLag; tau < maxLag - 1; tau++) {
    if (cmndf[tau] < 0.14 && cmndf[tau] <= cmndf[tau - 1] && cmndf[tau] < cmndf[tau + 1]) {
      bestLag = tau;
      break;
    }
  }

  if (bestLag === -1) {
    return null;
  }

  // 抛物线插值提升亚采样频率精度
  const y0 = cmndf[bestLag - 1];
  const y1 = cmndf[bestLag];
  const y2 = cmndf[bestLag + 1];
  const denom = 2 * (y0 - 2 * y1 + y2);
  const shift = denom !== 0 ? (y0 - y2) / denom : 0;
  const freq = sampleRate / (bestLag + shift);

  if (!Number.isFinite(freq) || freq < 62 || freq > 1150) {
    return null;
  }
  return { freq, rms };
}

export function useMicTuner(tuning: TuningPreset) {
  const [status, setStatus] = useState<MicTunerStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [reading, setReading] = useState<MicTunerReading | null>(null);
  const [signalLevel, setSignalLevel] = useState<number>(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedFreqRef = useRef<number | null>(null);
  const tuningRef = useRef<TuningPreset>(tuning);
  const sessionIdRef = useRef<number>(0);

  useEffect(() => {
    tuningRef.current = tuning;
  }, [tuning]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    smoothedFreqRef.current = null;
    setSignalLevel(0);
    setStatus('idle');
  }, []);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  const start = useCallback(async () => {
    stop();
    const mySession = sessionIdRef.current;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setErrorMessage('当前浏览器不支持麦克风音频采集接口，请使用现代 Chrome / Edge 浏览器。');
      return;
    }

    setStatus('requesting');
    setErrorMessage('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      // 若在系统权限弹窗等待期间用户已关闭调音器或组件卸载，立刻释放麦克风轨，杜绝后台泄漏
      if (sessionIdRef.current !== mySession) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);

      const timeBuf = new Float32Array(analyser.fftSize);
      setStatus('listening');

      const loop = () => {
        if (!ctxRef.current) return;
        analyser.getFloatTimeDomainData(timeBuf);

        // 实时计算输入电平用于声波强度指示条
        let sumSq = 0;
        for (let i = 0; i < timeBuf.length; i++) sumSq += timeBuf[i] * timeBuf[i];
        const rms = Math.sqrt(sumSq / timeBuf.length);
        setSignalLevel(Math.min(1, rms * 14));

        const detected = yinDetectPitch(timeBuf, ctx.sampleRate);
        if (detected) {
          // 若音高跳跃大于半音则立即响应，微小波动则用平滑滤波消除指针颤抖
          const prev = smoothedFreqRef.current;
          const nextFreq =
            prev !== null && Math.abs(12 * Math.log2(detected.freq / prev)) < 0.75
              ? prev * 0.65 + detected.freq * 0.35
              : detected.freq;
          smoothedFreqRef.current = nextFreq;

          const exactMidiFloat = 69 + 12 * Math.log2(nextFreq / 440);
          const nearestMidi = Math.round(exactMidiFloat);
          const cents = Math.round(1200 * Math.log2(nextFreq / midiToFrequency(nearestMidi)));

          // 查找当前调弦中音高最接近的一根空弦
          const curTuning = tuningRef.current;
          const strings = buildStringsForTuning(curTuning);
          let bestString = strings[0];
          let minAbsCents = Infinity;
          for (const str of strings) {
            const cDiff = 1200 * Math.log2(nextFreq / str.openFrequency);
            if (Math.abs(cDiff) < minAbsCents) {
              minAbsCents = Math.abs(cDiff);
              bestString = str;
            }
          }

          const withinStringCapture = minAbsCents <= 250; // ±2.5 半音内锁定目标琴弦
          setReading({
            frequency: nextFreq,
            midi: nearestMidi,
            noteName: midiToNoteName(nearestMidi, curTuning.preferFlats, true),
            cents,
            matchedStringNumber: withinStringCapture ? bestString.stringNumber : null,
            matchedStringNote: withinStringCapture ? bestString.openNoteName : null,
            centsFromTargetString: withinStringCapture
              ? Math.round(1200 * Math.log2(nextFreq / bestString.openFrequency))
              : null,
          });
        }

        rafRef.current = window.requestAnimationFrame(loop);
      };

      rafRef.current = window.requestAnimationFrame(loop);
    } catch (err) {
      if (sessionIdRef.current !== mySession) return;
      setStatus('error');
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? '未获得麦克风权限，请在浏览器地址栏允许麦克风访问后重试。'
          : '无法开启麦克风拾音，请确认已连接麦克风或音频接口并授予权限。';
      setErrorMessage(msg);
    }
  }, [stop]);

  return {
    status,
    errorMessage,
    reading,
    signalLevel,
    start,
    stop,
  };
}
