/**
 * 吉他音频引擎状态同步自定义 Hook
 *
 * 设计说明：
 * 统一封装真实采样包加载状态、音色预设切换与主音量控制，
 * 并在用户首次任意手势交互时无感预加载核心电吉他与电贝斯采样包，保证零卡顿响应。
 */

import { useCallback, useEffect, useState } from 'react';
import {
  GUITAR_TONE_PRESETS,
  guitarAudio,
  type GuitarToneId,
} from '../core/audio-engine';

export interface UseAudioEngineResult {
  toneId: GuitarToneId;
  volume: number;
  isCurrentPackReady: boolean;
  setToneId: (tone: GuitarToneId) => void;
  setVolume: (vol: number) => void;
  unlockAudio: () => void;
}

export function useAudioEngine(): UseAudioEngineResult {
  const [toneId, setToneState] = useState<GuitarToneId>(() => guitarAudio.getTone());
  const [volume, setVolumeState] = useState<number>(() => guitarAudio.getMasterVolume());
  const [, setTick] = useState<number>(0);

  useEffect(() => {
    const unsubscribe = guitarAudio.subscribe(() => {
      setToneState(guitarAudio.getTone());
      setTick((t) => t + 1);
    });

    // 首次点击页面任意区域时后台预热真实电吉他与电贝斯样本
    const handleFirstGesture = () => {
      guitarAudio.ensureContext();
      guitarAudio.preloadCorePacks();
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, []);

  const setToneId = useCallback((nextTone: GuitarToneId) => {
    guitarAudio.ensureContext();
    guitarAudio.setTone(nextTone);
    setToneState(nextTone);
  }, []);

  const setVolume = useCallback((nextVol: number) => {
    guitarAudio.setMasterVolume(nextVol);
    setVolumeState(nextVol);
  }, []);

  const unlockAudio = useCallback(() => {
    guitarAudio.ensureContext();
    guitarAudio.preloadCorePacks();
  }, []);

  const currentPreset = GUITAR_TONE_PRESETS.find((t) => t.id === toneId) ?? GUITAR_TONE_PRESETS[0];
  const isCurrentPackReady = guitarAudio.isPackLoaded(currentPreset.samplePack);

  return {
    toneId,
    volume,
    isCurrentPackReady,
    setToneId,
    setVolume,
    unlockAudio,
  };
}
