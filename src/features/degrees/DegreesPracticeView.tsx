/**
 * 级数练习、顺阶和声矩阵与级数耳力特训视图
 *
 * 设计说明：
 * 1. 完整展示任意 12 调大调 / 自然小调 / 和声小调的 I–VII 级三和弦与七和弦，严格区分主/下属/属功能。
 * 2. 点击任意级数和弦不仅弹出经过乐理校验的真实吉他把位指法图，还在主指板上实时点亮和弦内音（R/3/5/7）。
 * 3. 内置经典和弦进行播放器（支持自由自定义拼接级数）以及“单音级数 / 和弦级数”相对音感听辨特训。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Ear,
  Layers,
  Play,
  Plus,
  Repeat,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { ChordDiagram } from '../../components/ChordDiagram';
import { Fretboard, type FretboardMarker } from '../../components/Fretboard';
import { guitarAudio } from '../../core/audio-engine';
import {
  buildDiatonicChords,
  type ChordQuality,
  type DiatonicChord,
  generateVerifiedVoicings,
  type HarmonicFunction,
  type KeyModeType,
  PROGRESSION_PRESETS,
  resolveChordTones,
} from '../../core/chords';
import {
  getRootById,
  mod12,
  ROOT_OPTIONS,
} from '../../core/music-theory';
import { getFretMidi, type TuningPreset } from '../../core/tunings';

interface DegreesPracticeViewProps {
  tuning: TuningPreset;
  initialRootId?: string;
  initialMode?: KeyModeType;
}

interface CustomStep {
  degree: number;
  bars: number;
  overrideQuality?: ChordQuality;
  overrideRoman?: string;
}

type SubTab = 'harmony' | 'ear-drill';
type EarDrillType = 'chord-degree' | 'note-degree';

const FUNCTION_BADGE_STYLES: Record<HarmonicFunction, string> = {
  tonic: 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F6D39B]',
  subdominant: 'border-[#5B8EC9]/45 bg-[#5B8EC9]/15 text-[#A5CCF5]',
  dominant: 'border-[#D46E5A]/45 bg-[#D46E5A]/15 text-[#F6B0A0]',
};

export const DegreesPracticeView: React.FC<DegreesPracticeViewProps> = ({
  tuning,
  initialRootId = 'C',
  initialMode = 'major',
}) => {
  const [subTab, setSubTab] = useState<SubTab>('harmony');
  const [rootId, setRootId] = useState<string>(initialRootId);
  const [keyMode, setKeyMode] = useState<KeyModeType>(initialMode);
  const [useSevenths, setUseSevenths] = useState<boolean>(false);
  const [selectedDegree, setSelectedDegree] = useState<number>(1);

  // 和弦进行播放器状态
  const [activePresetId, setActivePresetId] = useState<string>(PROGRESSION_PRESETS[0].id);
  const [progressionSteps, setProgressionSteps] = useState<CustomStep[]>(() =>
    PROGRESSION_PRESETS[0].steps.map((s) => ({ ...s })),
  );
  const [bpm, setBpm] = useState<number>(96);
  const [feel, setFeel] = useState<'straight' | 'shuffle'>('straight');
  const [loopOn, setLoopOn] = useState<boolean>(true);
  const [isPlayingProg, setIsPlayingProg] = useState<boolean>(false);
  const [playingStepIndex, setPlayingStepIndex] = useState<number | null>(null);

  const timerRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const playStepRef = useRef<(stepIdx: number) => void>(() => {});

  // 级数耳力听辨状态
  const [earType, setEarType] = useState<EarDrillType>('chord-degree');
  const [targetDegree, setTargetDegree] = useState<number>(4);
  const [earStatus, setEarStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [earFeedback, setEarFeedback] = useState<string>('点击「播放下一题」，凭听感判断所听级数');
  const [earCorrect, setEarCorrect] = useState<number>(0);
  const [earTotal, setEarTotal] = useState<number>(0);
  const [earStreak, setEarStreak] = useState<number>(0);

  useEffect(() => {
    setRootId(initialRootId);
  }, [initialRootId]);

  useEffect(() => {
    setKeyMode(initialMode);
  }, [initialMode]);

  const root = useMemo(() => getRootById(rootId), [rootId]);
  const diatonicChords = useMemo(
    () => buildDiatonicChords(root, keyMode),
    [root, keyMode],
  );

  // 当前需要展示在下方指板与和弦图中的核心和弦（若正在播放进行，则实时跟随当前小节和弦！）
  const activeStep = playingStepIndex !== null ? progressionSteps[playingStepIndex] : null;
  const focusedDegree = activeStep ? activeStep.degree : selectedDegree;
  const focusedChord: DiatonicChord = diatonicChords[(focusedDegree - 1) % 7] ?? diatonicChords[0];

  const activeQuality: ChordQuality =
    activeStep?.overrideQuality ??
    (useSevenths ? focusedChord.seventhQuality : focusedChord.triadQuality);

  const activeSymbol = useMemo(() => {
    if (activeStep?.overrideQuality) {
      const suffix =
        activeStep.overrideQuality === 'dom7'
          ? '7'
          : activeStep.overrideQuality === 'min7'
            ? 'm7'
            : activeStep.overrideQuality === 'maj7'
              ? 'maj7'
              : '';
      return `${focusedChord.root.displayName}${suffix}`;
    }
    return useSevenths ? focusedChord.seventhSymbol : focusedChord.triadSymbol;
  }, [activeStep, focusedChord, useSevenths]);

  const verifiedVoicings = useMemo(
    () => generateVerifiedVoicings(tuning, focusedChord.root.pitchClass, activeQuality),
    [tuning, focusedChord.root.pitchClass, activeQuality],
  );

  // 在主指板上实时点亮当前级数和弦的全部和弦内音（严格基于 activeQuality，修复布鲁斯 I7/IV7 与小调 V7 内音偏差）
  const chordToneMarkers = useMemo<FretboardMarker[]>(() => {
    const notes = resolveChordTones(focusedChord.rootOption, activeQuality);
    const roleOrder: ('root' | 'third' | 'fifth' | 'seventh' | 'tension')[] = [
      'root',
      'third',
      'fifth',
      'seventh',
      'tension',
    ];
    const pcInfo = new Map<
      number,
      { label: string; role: 'root' | 'third' | 'fifth' | 'seventh' | 'tension' }
    >();
    notes.forEach((n, idx) => {
      pcInfo.set(n.pitchClass, {
        label: n.displayName,
        role: roleOrder[idx] ?? 'tension',
      });
    });

    const list: FretboardMarker[] = [];
    for (let s = 1 as 1 | 2 | 3 | 4 | 5 | 6; s <= 6; s = (s + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
      for (let f = 0; f <= 22; f++) {
        const midi = getFretMidi(tuning, s, f);
        const hit = pcInfo.get(mod12(midi));
        if (hit) {
          list.push({
            stringNumber: s,
            fret: f,
            label: hit.label,
            role: hit.role,
          });
        }
      }
    }
    return list;
  }, [tuning, focusedChord.rootOption, activeQuality]);

  const stopProgression = useCallback(() => {
    isPlayingRef.current = false;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsPlayingProg(false);
    setPlayingStepIndex(null);
    guitarAudio.stopAll();
  }, []);

  useEffect(() => {
    return () => stopProgression();
  }, [stopProgression]);

  // 调弦变更时安全停播，避免旧调弦和弦把位错音
  const prevTuningRef = useRef(tuning.id);
  useEffect(() => {
    if (prevTuningRef.current !== tuning.id) {
      prevTuningRef.current = tuning.id;
      if (isPlayingRef.current) stopProgression();
    }
  }, [tuning.id, stopProgression]);

  // 切换预设进行
  const handleSelectPreset = (presetId: string) => {
    stopProgression();
    const preset = PROGRESSION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setKeyMode(preset.mode);
    setUseSevenths(preset.useSevenths);
    setBpm(preset.bpm);
    setFeel(preset.feel);
    setProgressionSteps(preset.steps.map((s) => ({ ...s })));
  };

  // 单击级数卡片：高亮并扫弦试听
  const handleSelectDegreeCard = (chord: DiatonicChord) => {
    setSelectedDegree(chord.degree);
    const quality = useSevenths ? chord.seventhQuality : chord.triadQuality;
    const voicings = generateVerifiedVoicings(tuning, chord.root.pitchClass, quality);
    if (voicings[0]) {
      guitarAudio.strumChord(voicings[0].midis, { duration: 1.9, velocity: 0.78 });
    }
  };

  // 播放和弦进行（精准鼓组 + 真实采样电贝斯 + 校验和弦把位扫弦）
  const playStepAt = useCallback(
    (stepIdx: number) => {
      if (!isPlayingRef.current || progressionSteps.length === 0) return;
      if (stepIdx >= progressionSteps.length) {
        if (loopOn) {
          playStepRef.current(0);
        } else {
          stopProgression();
        }
        return;
      }

      const step = progressionSteps[stepIdx];
      const chord = diatonicChords[(step.degree - 1) % 7];
      const quality = step.overrideQuality ?? (useSevenths ? chord.seventhQuality : chord.triadQuality);
      const voicings = generateVerifiedVoicings(tuning, chord.root.pitchClass, quality);
      const midis = voicings[0]?.midis ?? [];

      setPlayingStepIndex(stepIdx);
      const ctx = guitarAudio.ensureContext();
      const startTime = ctx.currentTime + 0.04;
      const secPerBeat = 60 / bpm;
      const totalBeats = step.bars * 4;
      const totalDurationSec = totalBeats * secPerBeat;

      // 贝斯落在饱满中低音区
      const bassRoot = 36 + (chord.root.pitchClass >= 8 ? chord.root.pitchClass - 12 : chord.root.pitchClass);

      for (let bar = 0; bar < step.bars; bar++) {
        const barStart = startTime + bar * 4 * secPerBeat;
        // 每小节第 1 拍主扫弦，第 3 拍轻扫律动
        guitarAudio.strumChord(midis, {
          when: barStart,
          duration: 2.2 * secPerBeat,
          velocity: 0.72,
          direction: 'down',
        });
        guitarAudio.strumChord(midis, {
          when: barStart + 2 * secPerBeat,
          duration: 1.8 * secPerBeat,
          velocity: 0.56,
          direction: 'down',
        });

        for (let b = 0; b < 4; b++) {
          const bt = barStart + b * secPerBeat;
          guitarAudio.playBassNote(b === 2 ? bassRoot + 7 : bassRoot, bt, secPerBeat * 0.85, 0.72);
          if (b === 0 || b === 2) guitarAudio.playDrumHit('kick', bt, b === 0 ? 0.65 : 0.48);
          if (b === 1 || b === 3) guitarAudio.playDrumHit('snare', bt, 0.5);
          if (feel === 'shuffle') {
            guitarAudio.playDrumHit('ride', bt, 0.36);
            guitarAudio.playDrumHit('ride', bt + secPerBeat * (2 / 3), 0.25);
          } else {
            guitarAudio.playDrumHit('hat', bt, 0.32);
            guitarAudio.playDrumHit('hat', bt + secPerBeat * 0.5, 0.22);
          }
        }
      }

      timerRef.current = window.setTimeout(() => {
        playStepRef.current(stepIdx + 1);
      }, totalDurationSec * 1000);
    },
    [progressionSteps, diatonicChords, useSevenths, tuning, bpm, feel, loopOn, stopProgression],
  );

  useEffect(() => {
    playStepRef.current = playStepAt;
  }, [playStepAt]);

  const startProgression = () => {
    if (progressionSteps.length === 0) return;
    stopProgression();
    guitarAudio.ensureContext();
    guitarAudio.preloadCorePacks();
    isPlayingRef.current = true;
    setIsPlayingProg(true);
    playStepAt(0);
  };

  // === 级数听辨特训逻辑 ===
  const playEarPrompt = useCallback(
    (deg: number, withCadence = true) => {
      const ctx = guitarAudio.ensureContext();
      const now = ctx.currentTime + 0.04;
      const tonicChord = diatonicChords[0];
      const tonicVoicing = generateVerifiedVoicings(
        tuning,
        tonicChord.root.pitchClass,
        tonicChord.triadQuality,
      )[0];

      let targetStart = now;
      if (withCadence && tonicVoicing) {
        // 先弹奏主和弦建立牢固调性中心
        guitarAudio.strumChord(tonicVoicing.midis, { when: now, duration: 1.05, velocity: 0.74 });
        targetStart = now + 1.15;
      }

      const targetChord = diatonicChords[(deg - 1) % 7];
      if (earType === 'chord-degree') {
        const quality = useSevenths ? targetChord.seventhQuality : targetChord.triadQuality;
        const targetVoicing = generateVerifiedVoicings(tuning, targetChord.root.pitchClass, quality)[0];
        if (targetVoicing) {
          guitarAudio.strumChord(targetVoicing.midis, {
            when: targetStart,
            duration: 1.9,
            velocity: 0.82,
          });
        }
      } else {
        // 单音级数：在主音上方一个八度内弹奏该音阶音（严格相对主音上行）
        const baseMidi = 60 + root.pitchClass;
        const offset = mod12(targetChord.root.pitchClass - root.pitchClass);
        guitarAudio.playGuitarNote({
          midi: baseMidi + offset,
          when: targetStart,
          duration: 1.6,
          velocity: 0.9,
        });
      }
    },
    [diatonicChords, tuning, earType, useSevenths, root.pitchClass],
  );

  const startNextEarQuestion = useCallback(() => {
    const nextDeg = Math.floor(Math.random() * 7) + 1;
    setTargetDegree(nextDeg);
    setEarStatus('idle');
    setEarFeedback('正在播放主调基准与目标级数，请辨别它是第几级…');
    playEarPrompt(nextDeg, true);
  }, [playEarPrompt]);

  const handleEarGuess = (deg: number) => {
    if (earStatus === 'correct') return;
    setEarTotal((t) => t + 1);
    const chosen = diatonicChords[(deg - 1) % 7];
    const correctChord = diatonicChords[(targetDegree - 1) % 7];
    if (deg === targetDegree) {
      setEarCorrect((c) => c + 1);
      setEarStreak((s) => s + 1);
      setEarStatus('correct');
      setEarFeedback(
        `精准命中！这是 ${correctChord.degree} 级 ${
          useSevenths ? correctChord.seventhRoman : correctChord.triadRoman
        }（${useSevenths ? correctChord.seventhSymbol : correctChord.triadSymbol} · ${correctChord.functionLabel}）`,
      );
    } else {
      setEarStreak(0);
      setEarStatus('wrong');
      setEarFeedback(
        `你选择了 ${chosen.degree} 级 (${chosen.triadRoman})，请重听一次对比主音色彩！`,
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* 顶部控制卡片：12 调 + 调式 + 子视图切换 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium tracking-widest uppercase text-[#D9A05B]">
              Scale Degrees & Functional Harmony · 级数与顺阶和声
            </div>
            <h2 className="mt-1 text-2xl font-semibold text-[#F5F3EE]">
              {root.displayName}{' '}
              {keyMode === 'major' ? '自然大调' : keyMode === 'natural-minor' ? '自然小调' : '和声小调'}
              顺阶和声体系
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1 text-xs">
              <button
                type="button"
                onClick={() => setSubTab('harmony')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  subTab === 'harmony'
                    ? 'bg-[#D9A05B] text-[#0B0C0F]'
                    : 'text-[#9BA3B4] hover:text-[#F5F3EE]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" /> 级数矩阵与进行实验室
              </button>
              <button
                type="button"
                onClick={() => {
                  stopProgression();
                  setSubTab('ear-drill');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  subTab === 'ear-drill'
                    ? 'bg-[#D9A05B] text-[#0B0C0F]'
                    : 'text-[#9BA3B4] hover:text-[#F5F3EE]'
                }`}
              >
                <Ear className="h-3.5 w-3.5" /> 级数耳力特训
              </button>
            </div>
          </div>
        </div>

        {/* 12 调选择器 */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {ROOT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                stopProgression();
                setRootId(opt.id);
              }}
              className={`font-mono-num rounded-xl py-2 text-sm font-semibold transition border cursor-pointer ${
                opt.id === rootId
                  ? 'border-[#D9A05B] bg-[#D9A05B] text-[#0B0C0F]'
                  : 'border-white/[0.07] bg-white/[0.025] text-[#D7DCE6] hover:border-white/20'
              }`}
            >
              {opt.displayName}
            </button>
          ))}
        </div>

        {/* 调式与三和弦/七和弦切换 */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(
              [
                { id: 'major', label: '自然大调 (Ionian)' },
                { id: 'natural-minor', label: '自然小调 (Aeolian)' },
                { id: 'harmonic-minor', label: '和声小调 (含 V7 导音)' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  stopProgression();
                  setKeyMode(m.id);
                }}
                className={`rounded-xl border px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  keyMode === m.id
                    ? 'border-[#D9A05B]/70 bg-[#D9A05B]/16 text-[#FCE2BA]'
                    : 'border-white/[0.07] bg-white/[0.02] text-[#A2AAB8] hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setUseSevenths(false)}
              className={`rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                !useSevenths ? 'bg-white/14 text-[#F5F3EE]' : 'text-[#8E96A8]'
              }`}
            >
              三和弦 (Triads)
            </button>
            <button
              type="button"
              onClick={() => setUseSevenths(true)}
              className={`rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                useSevenths ? 'bg-white/14 text-[#F5F3EE]' : 'text-[#8E96A8]'
              }`}
            >
              七和弦 (7ths)
            </button>
          </div>
        </div>
      </div>

      {subTab === 'harmony' ? (
        <>
          {/* I–VII 顺阶和弦功能矩阵 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {diatonicChords.map((chord) => {
              const selected = focusedDegree === chord.degree;
              const roman = useSevenths ? chord.seventhRoman : chord.triadRoman;
              const symbol = useSevenths ? chord.seventhSymbol : chord.triadSymbol;
              const notes = useSevenths ? chord.seventhNotes : chord.triadNotes;
              return (
                <button
                  key={chord.degree}
                  type="button"
                  onClick={() => handleSelectDegreeCard(chord)}
                  className={`group rounded-2xl border p-4 text-left transition flex flex-col justify-between gap-3 cursor-pointer ${
                    selected
                      ? 'border-[#D9A05B] bg-[#D9A05B]/14 shadow-lg shadow-[#D9A05B]/10'
                      : 'border-white/[0.07] bg-[#12141A] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-bold text-[#D9A05B]">{roman}</span>
                    <Volume2 className="h-3.5 w-3.5 text-[#8E96A8] group-hover:text-[#D9A05B]" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-[#F5F3EE]">{symbol}</div>
                    <div className="font-mono-num mt-1 text-[11px] text-[#9AA2B3]">
                      {notes.map((n) => n.displayName).join(' · ')}
                    </div>
                  </div>
                  <span
                    className={`inline-block w-fit rounded-md border px-2 py-0.5 text-[10px] font-medium ${FUNCTION_BADGE_STYLES[chord.harmonicFunction]}`}
                  >
                    {chord.functionLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 所选级数深度解析 + 校验吉他把位指法图 + 全指板和弦内音透视 */}
          <div className="studio-card rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-num rounded-lg bg-[#D9A05B]/20 px-2.5 py-0.5 text-sm font-bold text-[#F5CE93]">
                    {activeStep?.overrideRoman ??
                      (useSevenths ? focusedChord.seventhRoman : focusedChord.triadRoman)}
                  </span>
                  <h3 className="text-xl font-bold text-[#F5F3EE]">{activeSymbol}</h3>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${FUNCTION_BADGE_STYLES[focusedChord.harmonicFunction]}`}
                  >
                    {focusedChord.functionLabel}
                  </span>
                </div>
                <p className="text-sm text-[#A9B1C0]">{focusedChord.usageTip}</p>
              </div>
              <div className="text-xs text-[#8E96A8]">
                下方指板高亮显示 {activeSymbol} 全指板和弦内音（金=根音、蓝=三音、绿=五音、紫=七音）
              </div>
            </div>

            {/* 经乐理自动校验的吉他真实按法卡片 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {verifiedVoicings.map((voicing) => (
                <ChordDiagram key={voicing.id} symbol={activeSymbol} voicing={voicing} />
              ))}
            </div>

            {/* 全指板和弦内音（Chord Tones / Arpeggio） */}
            <Fretboard tuning={tuning} maxFret={22} markers={chordToneMarkers} />
          </div>

          {/* 经典和弦进行实验室 + 自定义拼接器 */}
          <div className="studio-card rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#F5F3EE]">
                  经典级数进行与伴奏循环实验室
                </h3>
                <p className="mt-0.5 text-xs text-[#8E96A8]">
                  播放时上方指板会实时切换当前和弦的内音分布，帮助你训练“追和弦即兴（Playing the Changes）”
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={isPlayingProg ? stopProgression : startProgression}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                    isPlayingProg
                      ? 'bg-[#C9544D] text-white'
                      : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
                  }`}
                >
                  {isPlayingProg ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" /> 停止进行
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" /> 播放进行伴奏
                    </>
                  )}
                </button>

                <label className="flex items-center gap-2 text-[#A8B0C0]">
                  <input
                    type="range"
                    min={60}
                    max={150}
                    step={2}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="w-24 accent-[#D9A05B] cursor-pointer"
                  />
                  <span className="font-mono-num w-14 font-semibold text-[#F5F3EE]">{bpm} BPM</span>
                </label>

                <button
                  type="button"
                  onClick={() => setLoopOn((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 cursor-pointer ${
                    loopOn
                      ? 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F4CE97]'
                      : 'border-white/10 text-[#8E96A8]'
                  }`}
                >
                  <Repeat className="h-3.5 w-3.5" /> 循环
                </button>
              </div>
            </div>

            {/* 预设进行选择器 */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {PROGRESSION_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      selected
                        ? 'border-[#D9A05B]/70 bg-[#D9A05B]/12'
                        : 'border-white/[0.07] bg-[#0F1117] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F5F3EE]">{preset.name}</span>
                      <span className="font-mono-num text-[10px] text-[#D9A05B]">
                        {preset.feel === 'shuffle' ? 'Shuffle' : '4/4'}
                      </span>
                    </div>
                    <div className="font-mono-num mt-1 text-xs text-[#E4BE82]">
                      {preset.englishName}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#8E96A8] line-clamp-2">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* 当前进行小节时间轴（支持删改与自由追加级数） */}
            <div className="rounded-xl border border-white/[0.07] bg-[#0E1016] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#9BA3B4]">当前和弦进行轨道（点击小节可删除，下方可自定义追加任意级数）</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {diatonicChords.map((c) => (
                    <button
                      key={`add-${c.degree}`}
                      type="button"
                      onClick={() => {
                        setActivePresetId('custom');
                        setProgressionSteps((prev) => [...prev, { degree: c.degree, bars: 1 }]);
                      }}
                      className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 font-mono-num text-[11px] text-[#DCE1EC] hover:border-[#D9A05B] cursor-pointer"
                    >
                      <Plus className="h-3 w-3 text-[#D9A05B]" />
                      {useSevenths ? c.seventhRoman : c.triadRoman}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {progressionSteps.map((step, idx) => {
                  const ch = diatonicChords[(step.degree - 1) % 7];
                  const isCurrent = playingStepIndex === idx;
                  const roman =
                    step.overrideRoman ?? (useSevenths ? ch.seventhRoman : ch.triadRoman);
                  const sym = step.overrideQuality
                    ? `${ch.root.displayName}${step.overrideQuality === 'dom7' ? '7' : ''}`
                    : useSevenths
                      ? ch.seventhSymbol
                      : ch.triadSymbol;
                  return (
                    <div
                      key={`step-${idx}`}
                      className={`group relative flex items-center gap-2 rounded-xl border px-3.5 py-2.5 transition ${
                        isCurrent
                          ? 'border-[#D9A05B] bg-[#D9A05B]/22 shadow-md shadow-[#D9A05B]/15'
                          : 'border-white/[0.08] bg-[#151822]'
                      }`}
                    >
                      <div>
                        <div className="font-mono-num text-[10px] text-[#D9A05B]">{roman}</div>
                        <div className="text-sm font-bold text-[#F5F3EE]">{sym}</div>
                      </div>
                      <span className="font-mono-num text-[10px] text-[#7D8596]">
                        {step.bars}小节
                      </span>
                      {progressionSteps.length > 1 && (
                        <button
                          type="button"
                          title="移除该小节"
                          onClick={() => {
                            stopProgression();
                            setActivePresetId('custom');
                            setProgressionSteps((prev) => prev.filter((_, i) => i !== idx));
                          }}
                          className="ml-1 text-[#6F7788] hover:text-[#E56E66] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* 级数听辨特训（相对音感训练） */
        <div className="studio-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div>
              <h3 className="text-lg font-semibold text-[#F5F3EE]">
                相对音感：级数听辨特训（{root.displayName} 调）
              </h3>
              <p className="mt-1 text-xs text-[#8E96A8]">
                先聆听 I 级主和弦建立调性重心，再听辨随后响起的和弦或单音属于调内第几级——这是即兴扒歌的核心内功。
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1">
                <button
                  type="button"
                  onClick={() => setEarType('chord-degree')}
                  className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                    earType === 'chord-degree'
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'text-[#9BA3B4]'
                  }`}
                >
                  和弦级数听辨
                </button>
                <button
                  type="button"
                  onClick={() => setEarType('note-degree')}
                  className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                    earType === 'note-degree'
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'text-[#9BA3B4]'
                  }`}
                >
                  单音级数听辨
                </button>
              </div>

              <div className="font-mono-num rounded-xl border border-white/[0.08] bg-[#0F1117] px-3.5 py-2 text-[#E2E6EF]">
                命中 {earCorrect}/{earTotal} · 连击 <span className="text-[#D9A05B]">{earStreak}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#0E1016] p-4">
            <div className="text-sm text-[#DCE1EC]">{earFeedback}</div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => playEarPrompt(targetDegree, true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#F5F3EE] hover:border-[#D9A05B]/50 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-[#D9A05B]" /> 重听考题
              </button>
              <button
                type="button"
                onClick={startNextEarQuestion}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D9A05B] px-4 py-2 text-xs font-semibold text-[#0B0C0F] hover:bg-[#E5B06D] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> 播放下一题
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {diatonicChords.map((chord) => {
              const isSolved = earStatus === 'correct' && chord.degree === targetDegree;
              return (
                  <button
                    key={`ear-${chord.degree}`}
                    type="button"
                    disabled={earStatus === 'correct'}
                    onClick={() => handleEarGuess(chord.degree)}
                    className={`rounded-2xl border p-4 text-center transition ${
                      isSolved
                        ? 'border-[#3FA47B] bg-[#3FA47B]/20 text-[#E7FFF3]'
                        : earStatus === 'correct'
                          ? 'border-white/[0.06] bg-[#141720]/50 opacity-60 cursor-default'
                          : 'border-white/[0.08] bg-[#141720] hover:border-[#D9A05B] hover:bg-[#D9A05B]/12 cursor-pointer'
                    }`}
                  >
                  <div className="font-mono-num text-xs text-[#D9A05B]">
                    第 {chord.degree} 级
                  </div>
                  <div className="font-mono-num mt-1 text-2xl font-bold text-[#F5F3EE]">
                    {earType === 'chord-degree'
                      ? useSevenths
                        ? chord.seventhRoman
                        : chord.triadRoman
                      : chord.degree}
                  </div>
                  <div className="mt-1 text-xs text-[#9BA3B4]">
                    {earType === 'chord-degree'
                      ? useSevenths
                        ? chord.seventhSymbol
                        : chord.triadSymbol
                      : chord.root.displayName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
