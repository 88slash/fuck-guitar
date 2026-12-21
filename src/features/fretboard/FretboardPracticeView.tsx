/**
 * 指板精通与四维专项互动特训视图
 *
 * 设计说明：
 * 涵盖“自由八度几何探索”、“指板识音特训”、“看位说音速答”、“音程形状与听音辨位”四大模式，
 * 实时统计正确率、连击、反应耗时与 6 根弦独立掌握度热力条，彻底打通耳朵与全指板坐标。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Ear, Compass, RotateCcw, Sparkles, Target, Volume2 } from 'lucide-react';
import {
  Fretboard,
  type FretboardMarker,
  type FretConnector,
  type LastPluckedInfo,
} from '../../components/Fretboard';
import { StudioSelect } from '../../components/StudioSelect';
import { guitarAudio } from '../../core/audio-engine';
import {
  FLAT_DISPLAY_NAMES,
  mod12,
  SEMITONE_INTERVAL_NAMES,
  SHARP_DISPLAY_NAMES,
} from '../../core/music-theory';
import { getFretMidi, type TuningPreset } from '../../core/tunings';

type DrillMode = 'explorer' | 'find-note' | 'fret-to-note' | 'interval-ear';
type FretRangeId = '0-5' | '5-12' | '0-12' | '0-22';

const FRET_RANGES: Record<FretRangeId, { label: string; min: number; max: number }> = {
  '0-5': { label: '0–5 品 (开放把位)', min: 0, max: 5 },
  '5-12': { label: '5–12 品 (中把位)', min: 5, max: 12 },
  '0-12': { label: '0–12 品 (核心全区)', min: 0, max: 12 },
  '0-22': { label: '0–22 品 (全指板)', min: 0, max: 22 },
};

const TARGET_INTERVAL_POOL = [
  { semitones: 3, short: 'm3', name: '小三度 (♭3)' },
  { semitones: 4, short: 'M3', name: '大三度 (3)' },
  { semitones: 5, short: 'P4', name: '纯四度 (4)' },
  { semitones: 6, short: 'b5', name: '减五度 / 蓝音 (♭5)' },
  { semitones: 7, short: 'P5', name: '纯五度 (5)' },
  { semitones: 9, short: 'M6', name: '大六度 (6)' },
  { semitones: 10, short: 'm7', name: '小七度 (♭7)' },
  { semitones: 12, short: 'P8', name: '纯八度 (8)' },
] as const;

interface StringStat {
  correct: number;
  total: number;
}

interface FretboardPracticeViewProps {
  tuning: TuningPreset;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const FretboardPracticeView: React.FC<FretboardPracticeViewProps> = ({ tuning }) => {
  const [mode, setMode] = useState<DrillMode>('explorer');
  const [rangeId, setRangeId] = useState<FretRangeId>('0-12');
  const [stringFilter, setStringFilter] = useState<number>(0); // 0 = 全弦

  // 自由探索状态
  const [explorerFocus, setExplorerFocus] = useState<{ stringNumber: number; fret: number; pc: number } | null>(
    { stringNumber: 6, fret: 5, pc: 9 },
  );

  // 统计数据
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [reactionSamples, setReactionSamples] = useState<number[]>([]);
  const [stringStats, setStringStats] = useState<Record<number, StringStat>>({
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
    6: { correct: 0, total: 0 },
  });

  // 模式二：指板识音特训（找遍范围内指定音名）
  const [targetPitchClass, setTargetPitchClass] = useState<number>(9);
  const [foundKeys, setFoundKeys] = useState<Set<string>>(new Set());
  const [wrongFlashKey, setWrongFlashKey] = useState<string | null>(null);
  const [roundFeedback, setRoundFeedback] = useState<string>('');
  const [questionStartMs, setQuestionStartMs] = useState<number>(() => Date.now());

  // 模式三：看位说音
  const [quizPos, setQuizPos] = useState<{ stringNumber: 1 | 2 | 3 | 4 | 5 | 6; fret: number }>({
    stringNumber: 5,
    fret: 7,
  });
  const [quizAnswerState, setQuizAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [lastWrongPc, setLastWrongPc] = useState<number | null>(null);

  // 模式四：音程几何与听音辨位
  const [earOnlyMode, setEarOnlyMode] = useState<boolean>(false);
  const [intervalAnchor, setIntervalAnchor] = useState<{ stringNumber: 1 | 2 | 3 | 4 | 5 | 6; fret: number }>({
    stringNumber: 5,
    fret: 5,
  });
  const [intervalTarget, setIntervalTarget] = useState<(typeof TARGET_INTERVAL_POOL)[number]>(
    TARGET_INTERVAL_POOL[4],
  );
  const [intervalSolvedPos, setIntervalSolvedPos] = useState<{ stringNumber: 1 | 2 | 3 | 4 | 5 | 6; fret: number } | null>(
    null,
  );

  const roundTimerRef = useRef<number | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const roundLockedRef = useRef<boolean>(false);

  const clearDrillTimers = useCallback(() => {
    if (roundTimerRef.current !== null) {
      window.clearTimeout(roundTimerRef.current);
      roundTimerRef.current = null;
    }
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearDrillTimers();
  }, [clearDrillTimers]);

  const noteDisplayNames = tuning.preferFlats ? FLAT_DISPLAY_NAMES : SHARP_DISPLAY_NAMES;
  const activeRange = FRET_RANGES[rangeId];

  const recordResult = useCallback((stringNumber: number, isCorrect: boolean, elapsedMs?: number) => {
    setAttemptCount((c) => c + 1);
    setStringStats((prev) => ({
      ...prev,
      [stringNumber]: {
        correct: prev[stringNumber].correct + (isCorrect ? 1 : 0),
        total: prev[stringNumber].total + 1,
      },
    }));

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      if (elapsedMs && elapsedMs < 15000) {
        setReactionSamples((arr) => [...arr.slice(-19), elapsedMs]);
      }
    } else {
      setStreak(0);
    }
  }, []);

  // 计算当前“指板识音”模式下所有应找出的合法目标格点
  const requiredFindKeys = useMemo(() => {
    const keys = new Set<string>();
    const stringsToCheck = stringFilter === 0 ? [1, 2, 3, 4, 5, 6] : [stringFilter];
    for (const s of stringsToCheck) {
      for (let f = activeRange.min; f <= activeRange.max; f++) {
        if (mod12(getFretMidi(tuning, s, f)) === targetPitchClass) {
          keys.add(`${s}-${f}`);
        }
      }
    }
    return keys;
  }, [tuning, targetPitchClass, activeRange, stringFilter]);

  // 收集当前品位与弦限定范围内所有真实存在的音高类，杜绝 0-5 品单弦抽到 0/0 无解死题
  const availableFindPitchClasses = useMemo(() => {
    const pcs = new Set<number>();
    const stringsToCheck = stringFilter === 0 ? [1, 2, 3, 4, 5, 6] : [stringFilter];
    for (const s of stringsToCheck) {
      for (let f = activeRange.min; f <= activeRange.max; f++) {
        pcs.add(mod12(getFretMidi(tuning, s, f)));
      }
    }
    return Array.from(pcs);
  }, [tuning, activeRange, stringFilter]);

  const startNewFindNoteRound = useCallback(() => {
    clearDrillTimers();
    roundLockedRef.current = false;
    const pool = availableFindPitchClasses.length > 0 ? availableFindPitchClasses : [0, 2, 4, 5, 7, 9, 11];
    const nextPc = pool[randomInt(0, pool.length - 1)];
    setTargetPitchClass(nextPc);
    setFoundKeys(new Set());
    setWrongFlashKey(null);
    setRoundFeedback('');
    setQuestionStartMs(Date.now());
  }, [availableFindPitchClasses, clearDrillTimers]);

  const startNewFretToNoteRound = useCallback(
    (autoPlay = true) => {
      clearDrillTimers();
      roundLockedRef.current = false;
      const s = (stringFilter === 0 ? randomInt(1, 6) : stringFilter) as 1 | 2 | 3 | 4 | 5 | 6;
      const f = randomInt(activeRange.min, activeRange.max);
      setQuizPos({ stringNumber: s, fret: f });
      setQuizAnswerState('idle');
      setLastWrongPc(null);
      setQuestionStartMs(Date.now());
      if (autoPlay) {
        const midi = getFretMidi(tuning, s, f);
        guitarAudio.playGuitarNote({ midi, duration: 1.4, velocity: 0.85 });
      }
    },
    [activeRange, stringFilter, tuning, clearDrillTimers],
  );

  const startNewIntervalRound = useCallback(
    (autoPlay = true) => {
      clearDrillTimers();
      roundLockedRef.current = false;
      // 锚点选在 3–6 弦 2–9 品，保证向高音弦方向有充足的真实把位空间
      const s = randomInt(3, 6) as 1 | 2 | 3 | 4 | 5 | 6;
      const f = randomInt(2, 9);
      const spec = TARGET_INTERVAL_POOL[randomInt(0, TARGET_INTERVAL_POOL.length - 1)];
      setIntervalAnchor({ stringNumber: s, fret: f });
      setIntervalTarget(spec);
      setIntervalSolvedPos(null);
      setRoundFeedback('');
      setQuestionStartMs(Date.now());

      if (autoPlay) {
        const anchorMidi = getFretMidi(tuning, s, f);
        const now = guitarAudio.getCurrentTime();
        guitarAudio.playGuitarNote({ midi: anchorMidi, when: now + 0.02, duration: 0.9, velocity: 0.84 });
        guitarAudio.playGuitarNote({
          midi: anchorMidi + spec.semitones,
          when: now + 0.58,
          duration: 1.3,
          velocity: 0.88,
        });
      }
    },
    [tuning, clearDrillTimers],
  );

  // 切换模式时清理残留定时器并准备新题目
  useEffect(() => {
    clearDrillTimers();
    if (mode === 'find-note') startNewFindNoteRound();
    if (mode === 'fret-to-note') startNewFretToNoteRound(false);
    if (mode === 'interval-ear') startNewIntervalRound(false);
  }, [
    mode,
    rangeId,
    stringFilter,
    clearDrillTimers,
    startNewFindNoteRound,
    startNewFretToNoteRound,
    startNewIntervalRound,
  ]);

  // 构造不同模式下的指板 Markers 与几何连线
  const { markers, connectors } = useMemo<{
    markers: FretboardMarker[];
    connectors: FretConnector[];
  }>(() => {
    // 1. 自由探索 + 全指板八度几何透视
    if (mode === 'explorer') {
      if (!explorerFocus) return { markers: [], connectors: [] };
      const allSamePc: { stringNumber: 1 | 2 | 3 | 4 | 5 | 6; fret: number }[] = [];
      for (let s = 1 as 1 | 2 | 3 | 4 | 5 | 6; s <= 6; s = (s + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
        for (let f = 0; f <= 22; f++) {
          if (mod12(getFretMidi(tuning, s, f)) === explorerFocus.pc) {
            allSamePc.push({ stringNumber: s, fret: f });
          }
        }
      }
      const list: FretboardMarker[] = allSamePc.map((pos) => {
        const isPrimary =
          pos.stringNumber === explorerFocus.stringNumber && pos.fret === explorerFocus.fret;
        return {
          stringNumber: pos.stringNumber,
          fret: pos.fret,
          label: noteDisplayNames[explorerFocus.pc],
          role: isPrimary ? 'root' : 'third',
        };
      });

      // 自动生成经典跨两弦八度连接线（例如 6弦→4弦+2品，5弦→3弦+2品，4弦→2弦+3品，3弦→1弦+3品）
      const conns: FretConnector[] = [];
      for (const a of allSamePc) {
        for (const b of allSamePc) {
          if (a.stringNumber - b.stringNumber === 2 && b.fret > a.fret && b.fret - a.fret <= 3) {
            conns.push({
              from: a,
              to: b,
              label: a.stringNumber <= 4 ? '+3品八度 (跨B弦)' : '+2品八度',
            });
          }
        }
      }
      return { markers: list, connectors: conns.slice(0, 6) };
    }

    // 2. 指板识音特训
    if (mode === 'find-note') {
      const list: FretboardMarker[] = [];
      foundKeys.forEach((key) => {
        const [s, f] = key.split('-').map(Number);
        list.push({
          stringNumber: s as 1 | 2 | 3 | 4 | 5 | 6,
          fret: f,
          label: noteDisplayNames[targetPitchClass],
          role: 'correct',
        });
      });
      if (wrongFlashKey) {
        const [s, f] = wrongFlashKey.split('-').map(Number);
        const pc = mod12(getFretMidi(tuning, s, f));
        list.push({
          stringNumber: s as 1 | 2 | 3 | 4 | 5 | 6,
          fret: f,
          label: noteDisplayNames[pc],
          role: 'wrong',
        });
      }
      return { markers: list, connectors: [] };
    }

    // 3. 看位说音
    if (mode === 'fret-to-note') {
      const targetPc = mod12(getFretMidi(tuning, quizPos.stringNumber, quizPos.fret));
      return {
        markers: [
          {
            stringNumber: quizPos.stringNumber,
            fret: quizPos.fret,
            label: quizAnswerState === 'correct' ? noteDisplayNames[targetPc] : '?',
            role: quizAnswerState === 'correct' ? 'correct' : quizAnswerState === 'wrong' ? 'wrong' : 'target',
          },
        ],
        connectors: [],
      };
    }

    // 4. 音程几何与听音辨位
    const anchorMidi = getFretMidi(tuning, intervalAnchor.stringNumber, intervalAnchor.fret);
    const anchorPc = mod12(anchorMidi);
    const list: FretboardMarker[] = [
      {
        stringNumber: intervalAnchor.stringNumber,
        fret: intervalAnchor.fret,
        label: noteDisplayNames[anchorPc],
        role: 'root',
      },
    ];
    const conns: FretConnector[] = [];

    if (intervalSolvedPos) {
      const solvedMidi = getFretMidi(tuning, intervalSolvedPos.stringNumber, intervalSolvedPos.fret);
      list.push({
        stringNumber: intervalSolvedPos.stringNumber,
        fret: intervalSolvedPos.fret,
        label: noteDisplayNames[mod12(solvedMidi)],
        role: 'correct',
      });
      conns.push({
        from: intervalAnchor,
        to: intervalSolvedPos,
        label: `${intervalTarget.short} (${intervalTarget.semitones} 半音)`,
      });
    }
    if (wrongFlashKey) {
      const [s, f] = wrongFlashKey.split('-').map(Number);
      list.push({
        stringNumber: s as 1 | 2 | 3 | 4 | 5 | 6,
        fret: f,
        label: '×',
        role: 'wrong',
      });
    }

    return { markers: list, connectors: conns };
  }, [
    mode,
    explorerFocus,
    tuning,
    noteDisplayNames,
    foundKeys,
    targetPitchClass,
    wrongFlashKey,
    quizPos,
    quizAnswerState,
    intervalAnchor,
    intervalSolvedPos,
    intervalTarget,
  ]);

  const handleFretClick = useCallback(
    (info: LastPluckedInfo) => {
      const pc = mod12(info.midi);
      const key = `${info.stringNumber}-${info.fret}`;

      if (mode === 'explorer') {
        setExplorerFocus({ stringNumber: info.stringNumber, fret: info.fret, pc });
        return;
      }

      if (mode === 'find-note') {
        if (roundLockedRef.current) return;
        if (info.fret < activeRange.min || info.fret > activeRange.max) {
          setRoundFeedback(`请在当前设定范围 ${activeRange.min}–${activeRange.max} 品内寻找 ${noteDisplayNames[targetPitchClass]}`);
          return;
        }
        if (stringFilter !== 0 && info.stringNumber !== stringFilter) {
          setRoundFeedback(`当前已限定仅在第 ${stringFilter} 弦寻找`);
          return;
        }

        if (pc === targetPitchClass) {
          if (foundKeys.has(key)) return;
          const nextFound = new Set(foundKeys);
          nextFound.add(key);
          setFoundKeys(nextFound);
          setWrongFlashKey(null);
          recordResult(info.stringNumber, true, Date.now() - questionStartMs);
          setQuestionStartMs(Date.now());

          if (nextFound.size >= requiredFindKeys.size) {
            roundLockedRef.current = true;
            setRoundFeedback(`完美！已找全范围内全部 ${requiredFindKeys.size} 处 ${noteDisplayNames[targetPitchClass]}，即将进入下一题…`);
            roundTimerRef.current = window.setTimeout(() => startNewFindNoteRound(), 1100);
          } else {
            setRoundFeedback(`准确！还剩 ${requiredFindKeys.size - nextFound.size} 处 ${noteDisplayNames[targetPitchClass]}`);
          }
        } else {
          setWrongFlashKey(key);
          recordResult(info.stringNumber, false);
          setRoundFeedback(`该格点是 ${noteDisplayNames[pc]}（${info.noteName}），目标音为 ${noteDisplayNames[targetPitchClass]}`);
          if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
          wrongTimerRef.current = window.setTimeout(() => setWrongFlashKey(null), 700);
        }
        return;
      }

      if (mode === 'interval-ear') {
        if (roundLockedRef.current || intervalSolvedPos !== null) return;
        const anchorMidi = getFretMidi(tuning, intervalAnchor.stringNumber, intervalAnchor.fret);
        const exactDiff = info.midi - anchorMidi;
        const pcMatch = mod12(exactDiff) === mod12(intervalTarget.semitones) && info.midi >= anchorMidi;
        const isExact = exactDiff === intervalTarget.semitones || (intervalTarget.semitones < 12 && pcMatch);

        if (isExact) {
          roundLockedRef.current = true;
          setIntervalSolvedPos({
            stringNumber: info.stringNumber as 1 | 2 | 3 | 4 | 5 | 6,
            fret: info.fret,
          });
          setWrongFlashKey(null);
          recordResult(info.stringNumber, true, Date.now() - questionStartMs);
          const crossesB = intervalAnchor.stringNumber >= 3 && info.stringNumber <= 2;
          setRoundFeedback(
            `精准命中 ${intervalTarget.name}！${
              crossesB ? '（注意跨过 3 弦→2 弦大三度调弦偏移，右移了 1 品）' : ''
            }`,
          );
          roundTimerRef.current = window.setTimeout(() => startNewIntervalRound(true), 1350);
        } else {
          setWrongFlashKey(key);
          recordResult(info.stringNumber, false);
          const actualSemi = mod12(info.midi - anchorMidi);
          const actualName = SEMITONE_INTERVAL_NAMES[actualSemi]?.name ?? `${actualSemi} 半音`;
          setRoundFeedback(`你点的是主音上方的 ${actualName}，请再听一次并找到 ${earOnlyMode ? '听到的目标音程' : intervalTarget.name}`);
          if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
          wrongTimerRef.current = window.setTimeout(() => setWrongFlashKey(null), 700);
        }
      }
    },
    [
      mode,
      activeRange,
      stringFilter,
      targetPitchClass,
      foundKeys,
      requiredFindKeys.size,
      noteDisplayNames,
      recordResult,
      questionStartMs,
      startNewFindNoteRound,
      tuning,
      intervalAnchor,
      intervalTarget,
      intervalSolvedPos,
      earOnlyMode,
      startNewIntervalRound,
    ],
  );

  const handleFretToNoteGuess = (guessedPc: number) => {
    if (roundLockedRef.current || quizAnswerState === 'correct') return;
    const targetMidi = getFretMidi(tuning, quizPos.stringNumber, quizPos.fret);
    const targetPc = mod12(targetMidi);
    if (guessedPc === targetPc) {
      roundLockedRef.current = true;
      setQuizAnswerState('correct');
      setLastWrongPc(null);
      recordResult(quizPos.stringNumber, true, Date.now() - questionStartMs);
      guitarAudio.playGuitarNote({ midi: targetMidi, duration: 1.2, velocity: 0.9 });
      roundTimerRef.current = window.setTimeout(() => startNewFretToNoteRound(true), 780);
    } else {
      setQuizAnswerState('wrong');
      setLastWrongPc(guessedPc);
      recordResult(quizPos.stringNumber, false);
    }
  };

  const replayIntervalAudio = () => {
    const anchorMidi = getFretMidi(tuning, intervalAnchor.stringNumber, intervalAnchor.fret);
    const now = guitarAudio.getCurrentTime();
    guitarAudio.playGuitarNote({ midi: anchorMidi, when: now + 0.02, duration: 0.9, velocity: 0.84 });
    guitarAudio.playGuitarNote({
      midi: anchorMidi + intervalTarget.semitones,
      when: now + 0.58,
      duration: 1.35,
      velocity: 0.9,
    });
  };

  const accuracyPct = attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : 100;
  const avgReactionSec =
    reactionSamples.length > 0
      ? (reactionSamples.reduce((a, b) => a + b, 0) / reactionSamples.length / 1000).toFixed(2)
      : '—';

  const resetStats = () => {
    setCorrectCount(0);
    setAttemptCount(0);
    setStreak(0);
    setBestStreak(0);
    setReactionSamples([]);
    setStringStats({
      1: { correct: 0, total: 0 },
      2: { correct: 0, total: 0 },
      3: { correct: 0, total: 0 },
      4: { correct: 0, total: 0 },
      5: { correct: 0, total: 0 },
      6: { correct: 0, total: 0 },
    });
  };

  return (
    <div className="space-y-6">
      {/* 模式切换与训练仪表盘 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium tracking-widest uppercase text-[#D9A05B]">
              Fretboard Mastery · 指板坐标与耳力特训
            </div>
            <h2 className="mt-1 text-2xl font-semibold text-[#F5F3EE]">
              打通全指板音名、八度几何与相对音程
            </h2>
          </div>

          {/* 实时正确率与连击指标 */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="rounded-xl border border-white/[0.07] bg-[#0F1117] px-3.5 py-2">
              <div className="text-[#7D8596]">正确率</div>
              <div className="font-mono-num mt-0.5 text-base font-bold text-[#F5F3EE]">
                {attemptCount > 0 ? `${accuracyPct}%` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0F1117] px-3.5 py-2">
              <div className="text-[#7D8596]">当前连击</div>
              <div className="font-mono-num mt-0.5 text-base font-bold text-[#D9A05B]">
                {streak} <span className="text-[11px] font-normal text-[#7D8596]">/ 最高 {bestStreak}</span>
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0F1117] px-3.5 py-2">
              <div className="text-[#7D8596]">平均反应</div>
              <div className="font-mono-num mt-0.5 text-base font-bold text-[#C8D0DE]">
                {avgReactionSec}s
              </div>
            </div>
            <button
              type="button"
              onClick={resetStats}
              title="重置统计"
              className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-[#8E96A8] hover:text-[#F5F3EE] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 四大模式按钮 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(
            [
              {
                id: 'explorer',
                title: '八度几何透视',
                desc: '点击任意品格即刻透视全指板同音与跨弦八度连线',
                icon: Compass,
              },
              {
                id: 'find-note',
                title: '指板识音特训',
                desc: '在指定把位内找全目标音名的每一处位置',
                icon: Target,
              },
              {
                id: 'fret-to-note',
                title: '看位说音速答',
                desc: '高亮单点并发声，训练零延迟条件反射认音',
                icon: Sparkles,
              },
              {
                id: 'interval-ear',
                title: '音程形状与听音辨位',
                desc: '给定主音锚点，在指板上直接定位目标音程或所听音高',
                icon: Ear,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#D9A05B]/70 bg-[#D9A05B]/12'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${active ? 'text-[#D9A05B]' : 'text-[#8E96A8]'}`} />
                  <span className="text-sm font-semibold text-[#F5F3EE]">{item.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8E96A8]">{item.desc}</p>
              </button>
            );
          })}
        </div>

        {/* 范围与弦位限定（针对练习模式） */}
        {(mode === 'find-note' || mode === 'fret-to-note') && (
          <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-4 text-xs">
            <span className="text-[#8E96A8]">品格范围：</span>
            {(Object.keys(FRET_RANGES) as FretRangeId[]).map((rid) => (
              <button
                key={rid}
                type="button"
                onClick={() => setRangeId(rid)}
                className={`rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                  rangeId === rid
                    ? 'bg-[#D9A05B] text-[#0B0C0F]'
                    : 'bg-white/[0.04] text-[#A8B0BF] hover:text-[#F5F3EE]'
                }`}
              >
                {FRET_RANGES[rid].label}
              </button>
            ))}

            <span className="ml-2 text-[#8E96A8]">限定弦位：</span>
            <StudioSelect
              ariaLabel="限定练习弦位"
              value={String(stringFilter)}
              onChange={(val) => setStringFilter(Number(val))}
              tone={stringFilter !== 0 ? 'accent' : 'default'}
              menuMinWidth={155}
              className="!rounded-lg"
              options={[
                { value: '0', label: '全部 6 根弦' },
                ...[6, 5, 4, 3, 2, 1].map((s) => ({
                  value: String(s),
                  label: `仅第 ${s} 弦`,
                })),
              ]}
            />
          </div>
        )}
      </div>

      {/* 交互任务指令区 + 主指板 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        {/* 动态任务引导提示栏 */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#0F1117] px-4 py-3.5">
          {mode === 'explorer' && (
            <div className="space-y-1">
              <div className="text-sm font-medium text-[#F5F3EE]">
                当前聚焦音名：
                <span className="font-mono-num ml-2 rounded-md bg-[#D9A05B]/20 px-2.5 py-0.5 text-base font-bold text-[#F5CE93]">
                  {explorerFocus ? noteDisplayNames[explorerFocus.pc] : '—'}
                </span>
              </div>
              <div className="text-xs text-[#8E96A8]">
                虚线展示了跨两弦的经典 CAGED 八度几何：6→4 弦与 5→3 弦右移 2 品，跨过 2 弦（B 弦）时须右移 3 品。
              </div>
            </div>
          )}

          {mode === 'find-note' && (
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-xs text-[#8E96A8]">
                  请在 {activeRange.min}–{activeRange.max} 品内找出全部：
                </div>
                <div className="mt-0.5 flex items-center gap-3">
                  <span className="font-mono-num text-3xl font-bold text-[#D9A05B]">
                    {noteDisplayNames[targetPitchClass]}
                  </span>
                  <span className="font-mono-num rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-[#D3DAE6]">
                    进度 {foundKeys.size} / {requiredFindKeys.size}
                  </span>
                </div>
              </div>
              {roundFeedback && <div className="text-sm text-[#D8DFEC]">{roundFeedback}</div>}
            </div>
          )}

          {mode === 'fret-to-note' && (
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="text-xs text-[#8E96A8]">当前高亮位置</div>
                <div className="mt-0.5 text-lg font-semibold text-[#F5F3EE]">
                  第 <span className="font-mono-num text-[#D9A05B]">{quizPos.stringNumber}</span> 弦 · 第{' '}
                  <span className="font-mono-num text-[#D9A05B]">{quizPos.fret}</span> 品是什么音？
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const midi = getFretMidi(tuning, quizPos.stringNumber, quizPos.fret);
                  guitarAudio.playGuitarNote({ midi, duration: 1.4, velocity: 0.9 });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-[#E3E8F0] hover:border-[#D9A05B]/50 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#D9A05B]" /> 重听该音
              </button>
            </div>
          )}

          {mode === 'interval-ear' && (
            <div className="flex flex-wrap items-center justify-between gap-4 w-full">
              <div className="space-y-1">
                <div className="text-sm font-medium text-[#F5F3EE]">
                  {earOnlyMode ? (
                    <>
                      <span className="text-[#D9A05B]">纯听音模式：</span>
                      请根据所听两音，在金色主音上方点出目标音高！
                    </>
                  ) : (
                    <>
                      以金色主音为基准，在指板上点出其上方：
                      <span className="ml-2 rounded-md bg-[#D9A05B]/20 px-2.5 py-0.5 font-bold text-[#F7D39C]">
                        {intervalTarget.name}
                      </span>
                    </>
                  )}
                </div>
                {roundFeedback && <div className="text-xs text-[#CBD3E1]">{roundFeedback}</div>}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={replayIntervalAudio}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9A05B] px-3.5 py-1.5 text-xs font-semibold text-[#0B0C0F] hover:bg-[#E5B06D] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" /> 播放参考音程
                </button>
                <button
                  type="button"
                  onClick={() => setEarOnlyMode((v) => !v)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    earOnlyMode
                      ? 'border-[#D9A05B]/60 bg-[#D9A05B]/15 text-[#F6D39D]'
                      : 'border-white/10 text-[#9DA5B5]'
                  }`}
                >
                  {earOnlyMode ? '纯盲听：开启' : '纯盲听：关闭'}
                </button>
                <button
                  type="button"
                  onClick={() => startNewIntervalRound(true)}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#C6CDD9] hover:text-white cursor-pointer"
                >
                  换一题
                </button>
              </div>
            </div>
          )}

          {mode === 'find-note' && (
            <button
              type="button"
              onClick={startNewFindNoteRound}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-[#D1D8E5] hover:border-[#D9A05B]/45 cursor-pointer"
            >
              跳过换音
            </button>
          )}
        </div>

        {/* 主交互指板 */}
        <Fretboard
          tuning={tuning}
          maxFret={22}
          markers={markers}
          connectors={connectors}
          highlightFretRange={
            mode === 'find-note' || mode === 'fret-to-note'
              ? [activeRange.min, activeRange.max]
              : null
          }
          interactive={mode !== 'fret-to-note'}
          onFretClick={handleFretClick}
          showTelemetry={mode === 'explorer'}
        />

        {/* 模式三：12 音快速作答键盘 */}
        {mode === 'fret-to-note' && (
          <div className="space-y-2.5 pt-2">
            <div className="text-xs text-[#8E96A8]">请选择对应音名（标准等音均视作等价）：</div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
              {noteDisplayNames.map((label, pc) => {
                const isWrong = quizAnswerState === 'wrong' && lastWrongPc === pc;
                const targetPc = mod12(getFretMidi(tuning, quizPos.stringNumber, quizPos.fret));
                const isSolved = quizAnswerState === 'correct' && targetPc === pc;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleFretToNoteGuess(pc)}
                    className={`font-mono-num rounded-xl border py-3 text-sm font-bold transition cursor-pointer ${
                      isSolved
                        ? 'border-[#3FA47B] bg-[#3FA47B] text-[#07150E]'
                        : isWrong
                          ? 'border-[#C9544D] bg-[#C9544D]/25 text-[#FFD3D0]'
                          : 'border-white/[0.08] bg-white/[0.03] text-[#EEF1F7] hover:border-[#D9A05B] hover:bg-[#D9A05B]/15'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 各弦掌握度热力诊断条 */}
      <div className="studio-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
            <Award className="h-4 w-4 text-[#D9A05B]" />
            六根弦独立掌握度诊断
          </div>
          <span className="text-xs text-[#8E96A8]">系统自动追踪薄弱弦位（通常 3 弦与 2 弦最容易遗忘）</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[6, 5, 4, 3, 2, 1].map((s) => {
            const stat = stringStats[s];
            const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;
            return (
              <div
                key={s}
                className="rounded-xl border border-white/[0.06] bg-[#0F1117] p-3 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#D6DCE8]">第 {s} 弦</span>
                  <span className="font-mono-num text-[#D9A05B]">
                    {pct !== null ? `${pct}%` : '未测'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct ?? 0}%`,
                      backgroundColor:
                        pct === null
                          ? 'transparent'
                          : pct >= 85
                            ? '#4E9A7E'
                            : pct >= 60
                              ? '#D9A05B'
                              : '#C9544D',
                    }}
                  />
                </div>
                <div className="font-mono-num text-[10px] text-[#788092]">
                  命中 {stat.correct} / {stat.total}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
