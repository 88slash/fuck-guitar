/**
 * 全音阶练习工坊视图
 *
 * 设计说明：
 * 整合 24 种精准乐理音阶、全指板 / 五大把位（CAGED / 5-Box）/ 3NPS 每弦三音 / B.B. Box / 单弦纵向视图，
 * 并内置支持三度模进与四音模进的节拍同步自动示范播放器。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Layers, Play, Repeat, Square, Volume2 } from 'lucide-react';
import { Fretboard, type FretboardMarker } from '../../components/Fretboard';
import { StudioSelect, type StudioSelectOption } from '../../components/StudioSelect';
import { guitarAudio } from '../../core/audio-engine';
import {
  formatFrequency,
  getRootById,
  mod12,
  ROOT_OPTIONS,
} from '../../core/music-theory';
import {
  buildScalePlaySequence,
  computeScaleFretboardPositions,
  type FretboardPositionMode,
  getScaleById,
  isPentatonicFamily,
  resolveScaleTones,
  SCALE_CATEGORIES,
  SCALE_LIBRARY,
  type ScaleCategoryId,
  type ScaleSequencePattern,
} from '../../core/scales';
import type { TuningPreset } from '../../core/tunings';

type LabelDisplayMode = 'note' | 'interval' | 'solfege' | 'freq';

interface ScalePracticeViewProps {
  tuning: TuningPreset;
  initialRootId?: string;
  initialScaleId?: string;
}

const SEQUENCE_PATTERNS: readonly { id: ScaleSequencePattern; label: string }[] = [
  { id: 'ascending', label: '上行' },
  { id: 'descending', label: '下行' },
  { id: 'up-down', label: '往返' },
  { id: 'thirds', label: '三度模进' },
  { id: 'fours', label: '四音模进' },
];

const CAGED_NAMES = ['C 型', 'A 型', 'G 型', 'E 型', 'D 型'] as const;

export const ScalePracticeView: React.FC<ScalePracticeViewProps> = ({
  tuning,
  initialRootId = 'A',
  initialScaleId = 'minor-pentatonic',
}) => {
  const [rootId, setRootId] = useState<string>(initialRootId);
  const [scaleId, setScaleId] = useState<string>(initialScaleId);
  const [category, setCategory] = useState<ScaleCategoryId | 'all'>('all');
  const [positionMode, setPositionMode] = useState<FretboardPositionMode>('full');
  const [showGhostNeck, setShowGhostNeck] = useState<boolean>(true);
  const [labelMode, setLabelMode] = useState<LabelDisplayMode>('note');

  // 音阶播放器状态
  const [bpm, setBpm] = useState<number>(96);
  const [sequencePattern, setSequencePattern] = useState<ScaleSequencePattern>('up-down');
  const [metronomeOn, setMetronomeOn] = useState<boolean>(true);
  const [loopOn, setLoopOn] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeCellKey, setActiveCellKey] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const stepIndexRef = useRef<number>(0);
  const liveConfigRef = useRef({
    bpm,
    loopOn,
    metronomeOn,
    playSequence: [] as ReturnType<typeof buildScalePlaySequence>,
  });

  // 外部跨模块跳转（如五度圈一键同步音阶）时更新选中主音与音阶
  useEffect(() => {
    setRootId(initialRootId);
  }, [initialRootId]);

  useEffect(() => {
    setScaleId(initialScaleId);
  }, [initialScaleId]);

  const root = useMemo(() => getRootById(rootId), [rootId]);
  const scale = useMemo(() => getScaleById(scaleId), [scaleId]);
  const resolvedTones = useMemo(() => resolveScaleTones(root, scale), [root, scale]);
  const pentatonicFamily = useMemo(() => isPentatonicFamily(scale), [scale]);

  // 切换至非 7 声音阶时，若处于 3NPS 模式自动回退至全指板
  useEffect(() => {
    if (resolvedTones.length < 7 && positionMode.startsWith('3nps-')) {
      setPositionMode('full');
    }
  }, [resolvedTones.length, positionMode]);

  const fullPositions = useMemo(
    () => computeScaleFretboardPositions(tuning, root, scale, 'full', 22),
    [tuning, root, scale],
  );

  const activePositions = useMemo(
    () => computeScaleFretboardPositions(tuning, root, scale, positionMode, 22),
    [tuning, root, scale, positionMode],
  );

  const filteredScales = useMemo(
    () =>
      category === 'all'
        ? SCALE_LIBRARY
        : SCALE_LIBRARY.filter((s) => s.category === category),
    [category],
  );

  const markers = useMemo<FretboardMarker[]>(() => {
    const formatLabel = (pos: (typeof activePositions)[number]): string => {
      if (labelMode === 'note') return pos.tone.spelled.displayName;
      if (labelMode === 'interval') return pos.tone.interval.label;
      if (labelMode === 'solfege') return pos.tone.interval.solfege;
      return `${Math.round(Number.parseFloat(formatFrequency(pos.midi)))}`;
    };

    const result: FretboardMarker[] = [];
    if (positionMode !== 'full' && showGhostNeck) {
      for (const pos of fullPositions) {
        result.push({
          stringNumber: pos.stringNumber,
          fret: pos.fret,
          label: formatLabel(pos),
          role: pos.tone.interval.role,
          ghost: true,
        });
      }
    }

    for (const pos of activePositions) {
      result.push({
        stringNumber: pos.stringNumber,
        fret: pos.fret,
        label: formatLabel(pos),
        role: pos.tone.interval.role,
        isCharacteristic: pos.tone.isCharacteristic,
        ghost: false,
      });
    }
    return result;
  }, [activePositions, fullPositions, positionMode, showGhostNeck, labelMode]);

  const playSequence = useMemo(
    () => buildScalePlaySequence(activePositions, sequencePattern),
    [activePositions, sequencePattern],
  );

  useEffect(() => {
    liveConfigRef.current = { bpm, loopOn, metronomeOn, playSequence };
  }, [bpm, loopOn, metronomeOn, playSequence]);

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setActiveCellKey(null);
    guitarAudio.stopAll();
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  // 音阶/主音/把位变更时安全停止播放
  useEffect(() => {
    if (isPlaying) {
      stopPlayback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootId, scaleId, positionMode, tuning.id]);

  const playNextStep = useCallback(() => {
    const { bpm: curBpm, loopOn: curLoop, metronomeOn: curMetro, playSequence: curSeq } =
      liveConfigRef.current;
    if (curSeq.length === 0) {
      stopPlayback();
      return;
    }
    if (stepIndexRef.current >= curSeq.length) {
      if (curLoop) {
        stepIndexRef.current = 0;
      } else {
        stopPlayback();
        return;
      }
    }
    const note = curSeq[stepIndexRef.current];
    if (!note) return;

    const stepSec = 60 / curBpm / 2;
    guitarAudio.playGuitarNote({
      midi: note.midi,
      duration: Math.max(0.28, stepSec * 1.15),
      velocity: note.tone.interval.role === 'root' ? 0.94 : 0.8,
    });

    if (curMetro && stepIndexRef.current % 2 === 0) {
      guitarAudio.playMetronomeClick(stepIndexRef.current % 8 === 0);
    }

    setActiveCellKey(`${note.stringNumber}-${note.fret}`);
    stepIndexRef.current += 1;
  }, [stopPlayback]);

  // 播放中调整 BPM 时即时更新步进频率
  useEffect(() => {
    if (!isPlaying) return;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    const stepMs = (60 / bpm / 2) * 1000;
    timerRef.current = window.setInterval(playNextStep, stepMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, bpm, playNextStep]);

  const startPlayback = useCallback(() => {
    if (playSequence.length === 0) return;
    stopPlayback();
    guitarAudio.ensureContext();
    liveConfigRef.current = { bpm, loopOn, metronomeOn, playSequence };
    stepIndexRef.current = 0;
    setIsPlaying(true);
    playNextStep();
  }, [playSequence, bpm, loopOn, metronomeOn, stopPlayback, playNextStep]);

  // 试听音阶构成音单音（按相对主音自然上行，避免如 A→C 反而下跳八度）
  const handlePlaySingleTone = (pitchClass: number) => {
    const baseMidi = 57 + mod12(root.pitchClass - 9); // 落在 A3..G#4 舒适吉他中音区
    const offset = mod12(pitchClass - root.pitchClass);
    guitarAudio.playGuitarNote({ midi: baseMidi + offset, duration: 1.4, velocity: 0.88 });
  };

  return (
    <div className="space-y-6">
      {/* 顶部控制总台：主音 + 音阶选择 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium tracking-widest uppercase text-[#D9A05B]">
              Scale Workshop · 全音阶指板工坊
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#F5F3EE]">
              {root.displayName} {scale.name}
              <span className="ml-2.5 text-base font-normal text-[#8E96A8]">
                {root.name} {scale.englishName}
              </span>
            </h2>
          </div>

          {/* 显示模式切换 */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1 text-xs">
              {(
                [
                  { id: 'note', label: '音名' },
                  { id: 'interval', label: '音程' },
                  { id: 'solfege', label: '唱名' },
                  { id: 'freq', label: '频率 Hz' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLabelMode(item.id)}
                  className={`rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                    labelMode === item.id
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'text-[#98A0B0] hover:text-[#F5F3EE]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 12 主音横排选择器 */}
        <div className="space-y-2">
          <div className="text-xs text-[#8E96A8]">主音 Root（遵循标准等音拼写规则）</div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {ROOT_OPTIONS.map((opt) => {
              const selected = opt.id === rootId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRootId(opt.id)}
                  className={`font-mono-num rounded-xl py-2 text-sm font-semibold transition border cursor-pointer ${
                    selected
                      ? 'border-[#D9A05B] bg-[#D9A05B] text-[#0B0C0F] shadow-lg shadow-[#D9A05B]/15'
                      : 'border-white/[0.07] bg-white/[0.025] text-[#D7DCE6] hover:border-white/20 hover:bg-white/[0.06]'
                  }`}
                >
                  {opt.displayName}
                </button>
              );
            })}
          </div>
        </div>

        {/* 音阶分类过滤 + 24 种完整音阶选择 */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  category === 'all'
                    ? 'bg-white/12 text-[#F5F3EE]'
                    : 'text-[#8E96A8] hover:text-[#F5F3EE]'
                }`}
              >
                全部 ({SCALE_LIBRARY.length})
              </button>
              {SCALE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#D9A05B]/20 text-[#F4CE97] border border-[#D9A05B]/35'
                      : 'text-[#8E96A8] hover:text-[#F5F3EE]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {filteredScales.map((s) => {
              const selected = s.id === scaleId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScaleId(s.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition border cursor-pointer ${
                    selected
                      ? 'border-[#D9A05B]/70 bg-[#D9A05B]/16 text-[#FCE2BA]'
                      : 'border-white/[0.06] bg-white/[0.02] text-[#A4ACB9] hover:border-white/15 hover:text-[#F5F3EE]'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 核心主指板区域 */}
      <div className="studio-card rounded-2xl p-5 space-y-4">
        {/* 把位指型选择器 + 演奏控制条 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#8E96A8] mr-1">
              <Layers className="h-3.5 w-3.5 text-[#D9A05B]" /> 指型把位
            </span>

            <button
              type="button"
              onClick={() => setPositionMode('full')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                positionMode === 'full'
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'bg-white/[0.04] text-[#B5BCCB] hover:bg-white/[0.09]'
              }`}
            >
              全指板
            </button>

            {/* 5 把位 / CAGED */}
            <div className="inline-flex rounded-lg border border-white/[0.07] bg-[#0F1117] p-0.5">
              {[1, 2, 3, 4, 5].map((num) => {
                const modeKey = `box-${num}` as FretboardPositionMode;
                const label = pentatonicFamily ? `Box ${num}` : CAGED_NAMES[num - 1];
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setPositionMode(modeKey)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      positionMode === modeKey
                        ? 'bg-[#D9A05B] text-[#0B0C0F]'
                        : 'text-[#9BA3B4] hover:text-[#F5F3EE]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* 3NPS 每弦三音（7 声音阶专享） */}
            {resolvedTones.length >= 7 && (
              <div className="inline-flex rounded-lg border border-white/[0.07] bg-[#0F1117] p-0.5">
                {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                  const modeKey = `3nps-${num}` as FretboardPositionMode;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => setPositionMode(modeKey)}
                      className={`rounded-md px-2 py-1 text-xs font-medium transition cursor-pointer ${
                        positionMode === modeKey
                          ? 'bg-[#5B8EC9] text-[#F7FAFF]'
                          : 'text-[#8E96A8] hover:text-[#F5F3EE]'
                      }`}
                    >
                      3NPS-{num}
                    </button>
                  );
                })}
              </div>
            )}

            {/* B.B. Box 快捷把位 */}
            <button
              type="button"
              onClick={() => setPositionMode('bb-box')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                positionMode === 'bb-box'
                  ? 'bg-[#D46E5A] text-[#FFF8F6]'
                  : 'bg-white/[0.04] text-[#B5BCCB] hover:bg-white/[0.09]'
              }`}
            >
              B.B. Box
            </button>

            {/* 单弦横向 */}
            <StudioSelect
              ariaLabel="单弦横向音阶练习"
              value={positionMode.startsWith('single-') ? positionMode : ''}
              onChange={(val) =>
                setPositionMode(val ? (val as FretboardPositionMode) : 'full')
              }
              tone={positionMode.startsWith('single-') ? 'accent' : 'default'}
              menuMinWidth={195}
              className="!rounded-lg"
              options={
                [
                  {
                    value: '',
                    label: positionMode.startsWith('single-')
                      ? '退出单弦（回到全指板）'
                      : '全指板（未限单弦）',
                    triggerLabel: positionMode.startsWith('single-')
                      ? '单弦横向'
                      : '单弦横向...',
                  },
                  ...[1, 2, 3, 4, 5, 6].map((s) => ({
                    value: `single-${s}`,
                    label: `仅第 ${s} 弦横向`,
                  })),
                ] satisfies StudioSelectOption<string>[]
              }
            />

            {positionMode !== 'full' && (
              <button
                type="button"
                onClick={() => setShowGhostNeck((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs transition border cursor-pointer ${
                  showGhostNeck
                    ? 'border-[#D9A05B]/35 bg-[#D9A05B]/10 text-[#F3CB92]'
                    : 'border-white/[0.07] text-[#8E96A8]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> 全指板鬼影
              </button>
            )}
          </div>
        </div>

        {/* SVG 高精指板 */}
        <Fretboard
          tuning={tuning}
          maxFret={22}
          markers={markers}
          activeCellKey={activeCellKey}
        />

        {/* 音阶自动跟练控制器 */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#0E1016] px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={isPlaying ? stopPlayback : startPlayback}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                isPlaying
                  ? 'bg-[#C9544D] text-white hover:bg-[#B44640]'
                  : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E4AF6D]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" /> 停止示范
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" /> 播放音阶示范
                </>
              )}
            </button>

            {/* 演奏模进模式 */}
            <div className="inline-flex rounded-lg border border-white/[0.07] bg-[#141720] p-0.5 text-xs">
              {SEQUENCE_PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSequencePattern(p.id)}
                  className={`rounded-md px-2.5 py-1.5 font-medium transition cursor-pointer ${
                    sequencePattern === p.id
                      ? 'bg-white/14 text-[#F5F3EE]'
                      : 'text-[#8E96A8] hover:text-[#F5F3EE]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2.5 text-[#A5ADBC]">
              <span>速度</span>
              <input
                type="range"
                min={50}
                max={180}
                step={2}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-28 accent-[#D9A05B] cursor-pointer"
              />
              <span className="font-mono-num w-14 text-right font-semibold text-[#F5F3EE]">
                {bpm} BPM
              </span>
            </label>

            <button
              type="button"
              onClick={() => setMetronomeOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-medium transition cursor-pointer ${
                metronomeOn
                  ? 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F4CE97]'
                  : 'border-white/[0.08] text-[#8E96A8]'
              }`}
            >
              节拍器 {metronomeOn ? '开' : '关'}
            </button>

            <button
              type="button"
              onClick={() => setLoopOn((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-medium transition cursor-pointer ${
                loopOn
                  ? 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F4CE97]'
                  : 'border-white/[0.08] text-[#8E96A8]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" /> 循环
            </button>
          </div>
        </div>
      </div>

      {/* 音阶精确乐理公式与构成音解析卡片 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="studio-card rounded-2xl p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F5F3EE]">精准构成音与音程公式</h3>
            <span className="text-xs text-[#8E96A8]">点击任意音符试听中音区基准音</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-2.5">
            {resolvedTones.map((t) => (
              <button
                key={`${t.interval.label}-${t.spelled.name}`}
                type="button"
                onClick={() => handlePlaySingleTone(t.spelled.pitchClass)}
                className={`group rounded-xl border p-3 text-left transition cursor-pointer ${
                  t.interval.role === 'root'
                    ? 'border-[#D9A05B]/55 bg-[#D9A05B]/12'
                    : t.isCharacteristic
                      ? 'border-[#D46E5A]/45 bg-[#D46E5A]/10'
                      : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-lg font-bold text-[#F5F3EE]">
                    {t.spelled.displayName}
                  </span>
                  <Volume2 className="h-3.5 w-3.5 text-[#8E96A8] opacity-0 group-hover:opacity-100 transition" />
                </div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="font-mono-num font-semibold text-[#D9A05B]">
                    {t.interval.label}
                  </span>
                  <span className="text-[#8E96A8]">{t.interval.solfege}</span>
                </div>
                <div className="mt-1 text-[10px] text-[#7D8596] truncate">
                  {t.isCharacteristic ? '★ 调式特征音' : t.interval.chineseName}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="studio-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F3EE]">色彩特征与实战适配</h3>
            <p className="text-sm leading-relaxed text-[#B7BFCE]">{scale.summary}</p>
            <div className="rounded-xl border border-white/[0.06] bg-[#0F1117] p-3">
              <div className="text-[11px] text-[#8E96A8]">最佳适配和弦</div>
              <div className="font-mono-num mt-1 text-sm font-semibold text-[#F4CE97]">
                {root.displayName} ({scale.compatibleChords})
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {scale.styleTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#C8CFDC]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
