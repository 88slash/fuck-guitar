/**
 * 专属吉他把位练习工坊（Positions Mastery）
 *
 * 设计说明：
 * 围绕吉他手最核心的四大把位痛点打造：
 * 1. CAGED 和弦-音阶融合透视：清晰看见和弦骨架如何长在 5 大音阶把位内部，支持试听和弦与琶音。
 * 2. 五声把位斜向串联特训：用 2-3-2-3-2-3 滑音桥打通 Box 5→Box 1→Box 2→Box 3，配变速跟练与滑音示范。
 * 3. 固定把位追和弦特训（Stay in One Box）：锁定任意 5 品窗口，伴奏和弦实时推进时只高亮当前把位内的和弦内音。
 * 4. CAGED 把位识别盲测：随机高亮一个把位并播放琶音，训练一秒识别 C/A/G/E/D 指型与主音锚点。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  GitMerge,
  HelpCircle,
  Lock,
  Play,
  Repeat,
  Square,
  Volume2,
} from 'lucide-react';
import {
  Fretboard,
  type FretboardMarker,
  type FretConnector,
} from '../../components/Fretboard';
import { StudioSelect } from '../../components/StudioSelect';
import { guitarAudio } from '../../core/audio-engine';
import { buildDiatonicChords, generateVerifiedVoicings } from '../../core/chords';
import { getRootById, mod12, ROOT_OPTIONS } from '../../core/music-theory';
import {
  buildCagedShapeData,
  buildDiagonalPentatonicRoute,
  CAGED_ORDER,
  type CagedQuality,
  type CagedShapeId,
} from '../../core/positions';
import { getFretMidi, type TuningPreset } from '../../core/tunings';

type PositionSubMode = 'caged-fusion' | 'diagonal-bridge' | 'locked-zone' | 'position-quiz';

interface PositionsPracticeViewProps {
  tuning: TuningPreset;
}

const LOCKED_WINDOWS: readonly { id: string; label: string; range: [number, number] }[] = [
  { id: '0-4', label: '0–4 品 (开放区)', range: [0, 4] },
  { id: '3-7', label: '3–7 品 (低中把位)', range: [3, 7] },
  { id: '5-9', label: '5–9 品 (黄金中区)', range: [5, 9] },
  { id: '7-11', label: '7–11 品 (中高把位)', range: [7, 11] },
  { id: '9-13', label: '9–13 品 (高区过渡)', range: [9, 13] },
  { id: '12-16', label: '12–16 品 (高音独奏区)', range: [12, 16] },
];

const ZONE_PROGRESSIONS: readonly {
  id: string;
  name: string;
  mode: 'major' | 'natural-minor';
  degrees: readonly number[];
}[] = [
  { id: '1-4-5-1', name: 'I - IV - V - I（经典布鲁斯/摇滚三巨头）', mode: 'major', degrees: [1, 4, 5, 1] },
  { id: '1-5-6-4', name: 'I - V - vi - IV（流行四和弦）', mode: 'major', degrees: [1, 5, 6, 4] },
  { id: '2-5-1-6', name: 'ii - V - I - vi（爵士五度循环）', mode: 'major', degrees: [2, 5, 1, 6] },
  { id: 'min-1-7-6-5', name: 'i - ♭VII - ♭VI - v（小调摇滚史诗）', mode: 'natural-minor', degrees: [1, 7, 6, 5] },
];

export const PositionsPracticeView: React.FC<PositionsPracticeViewProps> = ({ tuning }) => {
  const [subMode, setSubMode] = useState<PositionSubMode>('caged-fusion');
  const [rootId, setRootId] = useState<string>('A');
  const [quality, setQuality] = useState<CagedQuality>('minor');

  // 模式 1：CAGED 融合状态
  const [selectedShape, setSelectedShape] = useState<CagedShapeId>('E');
  const [scaleDensity, setScaleDensity] = useState<'pentatonic' | 'diatonic'>('pentatonic');
  const [showAdjacentShape, setShowAdjacentShape] = useState<boolean>(false);

  // 模式 2：斜向串联播放状态
  const [diagBpm, setDiagBpm] = useState<number>(92);
  const [diagLoop, setDiagLoop] = useState<boolean>(true);
  const [isPlayingDiag, setIsPlayingDiag] = useState<boolean>(false);
  const [activeCellKey, setActiveCellKey] = useState<string | null>(null);

  // 模式 3：固定把位追和弦状态
  const [lockedWindowId, setLockedWindowId] = useState<string>('5-9');
  const [zoneProgId, setZoneProgId] = useState<string>('1-4-5-1');
  const [zoneBpm, setZoneBpm] = useState<number>(84);
  const [isPlayingZone, setIsPlayingZone] = useState<boolean>(false);
  const [zoneStepIdx, setZoneStepIdx] = useState<number>(0);

  // 模式 4：把位识别盲测状态
  const [quizShape, setQuizShape] = useState<CagedShapeId>('A');
  const [quizRootId, setQuizRootId] = useState<string>('G');
  const [quizQuality, setQuizQuality] = useState<CagedQuality>('major');
  const [quizResult, setQuizResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [quizStats, setQuizStats] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0,
  });

  const timerRef = useRef<number | null>(null);
  const isRunningRef = useRef<boolean>(false);
  const diagStepRef = useRef<number>(0);
  const diagConfigRef = useRef({ diagBpm, diagLoop });
  const playZoneBarRef = useRef<(step: number) => void>(() => {});

  useEffect(() => {
    diagConfigRef.current = { diagBpm, diagLoop };
  }, [diagBpm, diagLoop]);

  const root = useMemo(() => getRootById(rootId), [rootId]);

  const stopAllLoops = useCallback(() => {
    isRunningRef.current = false;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsPlayingDiag(false);
    setIsPlayingZone(false);
    setActiveCellKey(null);
    guitarAudio.stopAll();
  }, []);

  useEffect(() => {
    return () => stopAllLoops();
  }, [stopAllLoops]);

  useEffect(() => {
    stopAllLoops();
  }, [subMode, rootId, quality, tuning.id, stopAllLoops]);

  // === 1. CAGED 融合数据 ===
  const cagedData = useMemo(
    () => buildCagedShapeData(tuning, root, selectedShape, quality, scaleDensity),
    [tuning, root, selectedShape, quality, scaleDensity],
  );

  const nextCagedShape: CagedShapeId = useMemo(() => {
    const idx = CAGED_ORDER.indexOf(selectedShape);
    return CAGED_ORDER[(idx + 1) % CAGED_ORDER.length];
  }, [selectedShape]);

  const adjacentCagedData = useMemo(
    () =>
      showAdjacentShape
        ? buildCagedShapeData(tuning, root, nextCagedShape, quality, scaleDensity)
        : null,
    [showAdjacentShape, tuning, root, nextCagedShape, quality, scaleDensity],
  );

  const cagedMarkersAndLines = useMemo<{
    markers: FretboardMarker[];
    connectors: FretConnector[];
  }>(() => {
    const markers: FretboardMarker[] = [];
    const skeletonKeys = new Set(cagedData.chordSkeleton.map((n) => `${n.stringNumber}-${n.fret}`));

    // 若开启相邻把位衔接预览，以柔和鬼影展示右侧紧邻的下一把位
    if (adjacentCagedData) {
      for (const pos of adjacentCagedData.scalePositions) {
        markers.push({
          stringNumber: pos.stringNumber,
          fret: pos.fret,
          label: pos.tone.spelled.displayName,
          role: pos.tone.interval.role,
          ghost: true,
        });
      }
    }

    // 当前把位内的所有音阶音
    for (const pos of cagedData.scalePositions) {
      const key = `${pos.stringNumber}-${pos.fret}`;
      const isChordNode = skeletonKeys.has(key);
      markers.push({
        stringNumber: pos.stringNumber,
        fret: pos.fret,
        label: pos.tone.spelled.displayName,
        role: isChordNode ? pos.tone.interval.role : 'tension',
        isCharacteristic: isChordNode,
        ghost: false,
      });
    }

    // 绘制和弦骨架连线（把 CAGED 和弦字母轮廓直观刻画在指板上！）
    const sortedSkel = [...cagedData.chordSkeleton].sort(
      (a, b) => b.stringNumber - a.stringNumber,
    );
    const connectors: FretConnector[] = [];
    for (let i = 0; i < sortedSkel.length - 1; i++) {
      connectors.push({
        from: { stringNumber: sortedSkel[i].stringNumber, fret: sortedSkel[i].fret },
        to: { stringNumber: sortedSkel[i + 1].stringNumber, fret: sortedSkel[i + 1].fret },
      });
    }

    return { markers, connectors };
  }, [cagedData, adjacentCagedData]);

  const playCagedChordAndArpeggio = () => {
    const midis = [...cagedData.chordSkeleton]
      .sort((a, b) => b.stringNumber - a.stringNumber)
      .map((n) => n.midi);
    if (midis.length === 0) return;
    guitarAudio.stopAll();
    guitarAudio.ensureContext();
    const now = guitarAudio.getCurrentTime() + 0.03;
    // 先逐音拨响和弦骨架琶音，再饱满扫弦
    midis.forEach((m, idx) => {
      guitarAudio.playGuitarNote({
        midi: m,
        when: now + idx * 0.14,
        duration: 1.3,
        velocity: 0.86,
      });
    });
    guitarAudio.strumChord(midis, {
      when: now + midis.length * 0.14 + 0.28,
      duration: 2.0,
      velocity: 0.78,
    });
  };

  // === 2. 斜向跨把位五声串联数据与播放 ===
  const diagonalRoute = useMemo(
    () => buildDiagonalPentatonicRoute(tuning, root, quality, 22),
    [tuning, root, quality],
  );

  const diagonalVisuals = useMemo<{
    markers: FretboardMarker[];
    connectors: FretConnector[];
  }>(() => {
    const markers: FretboardMarker[] = diagonalRoute.map((node) => ({
      stringNumber: node.stringNumber,
      fret: node.fret,
      label: node.tone.spelled.displayName,
      role: node.isSlideBridge ? 'blue' : node.tone.interval.role,
      isCharacteristic: node.isSlideBridge,
    }));

    // 在滑音桥处标出清晰跨把位斜向连线
    const connectors: FretConnector[] = [];
    for (let i = 1; i < diagonalRoute.length; i++) {
      const prev = diagonalRoute[i - 1];
      const cur = diagonalRoute[i];
      if (cur.isSlideBridge && cur.stringNumber === prev.stringNumber) {
        connectors.push({
          from: { stringNumber: prev.stringNumber, fret: prev.fret },
          to: { stringNumber: cur.stringNumber, fret: cur.fret },
          label: '滑音换把 ↗',
        });
      }
    }
    return { markers, connectors };
  }, [diagonalRoute]);

  const fullDiagonalSeq = useMemo(
    () =>
      diagonalRoute.length > 0
        ? [...diagonalRoute, ...[...diagonalRoute].reverse().slice(1)]
        : [],
    [diagonalRoute],
  );

  const playNextDiagonalStep = useCallback(() => {
    if (!isRunningRef.current || fullDiagonalSeq.length === 0) return;
    const { diagBpm: curBpm, diagLoop: curLoop } = diagConfigRef.current;
    if (diagStepRef.current >= fullDiagonalSeq.length) {
      if (curLoop) {
        diagStepRef.current = 0;
      } else {
        stopAllLoops();
        return;
      }
    }
    const idx = diagStepRef.current;
    const node = fullDiagonalSeq[idx];
    const stepSec = 60 / curBpm / 2;
    guitarAudio.playGuitarNote({
      midi: node.midi,
      duration: Math.max(0.24, stepSec * 1.15),
      velocity: node.isSlideBridge ? 0.94 : 0.82,
      articulation: node.isSlideBridge ? 'slide-in' : 'normal',
      slideFromSemitones: node.isSlideBridge ? -2 : undefined,
    });
    if (idx % 2 === 0) {
      guitarAudio.playMetronomeClick(idx % 8 === 0);
    }
    setActiveCellKey(`${node.stringNumber}-${node.fret}`);
    diagStepRef.current += 1;
  }, [fullDiagonalSeq, stopAllLoops]);

  // 播放斜向串联期间实时调整 BPM 即刻生效
  useEffect(() => {
    if (!isPlayingDiag) return;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }
    const stepMs = (60 / diagBpm / 2) * 1000;
    timerRef.current = window.setInterval(playNextDiagonalStep, stepMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlayingDiag, diagBpm, playNextDiagonalStep]);

  const startDiagonalPlayback = () => {
    if (fullDiagonalSeq.length === 0) return;
    stopAllLoops();
    guitarAudio.ensureContext();
    isRunningRef.current = true;
    diagStepRef.current = 0;
    diagConfigRef.current = { diagBpm, diagLoop };
    setIsPlayingDiag(true);
    playNextDiagonalStep();
  };

  // === 3. 固定把位追和弦数据与播放 ===
  const activeZoneWindow = useMemo(
    () => LOCKED_WINDOWS.find((w) => w.id === lockedWindowId) ?? LOCKED_WINDOWS[2],
    [lockedWindowId],
  );
  const activeZoneProg = useMemo(
    () => ZONE_PROGRESSIONS.find((p) => p.id === zoneProgId) ?? ZONE_PROGRESSIONS[0],
    [zoneProgId],
  );
  const zoneDiatonicChords = useMemo(
    () => buildDiatonicChords(root, activeZoneProg.mode),
    [root, activeZoneProg.mode],
  );

  const currentZoneDegree = activeZoneProg.degrees[zoneStepIdx % activeZoneProg.degrees.length];
  const currentZoneChord = zoneDiatonicChords[(currentZoneDegree - 1) % 7] ?? zoneDiatonicChords[0];

  const lockedZoneMarkers = useMemo<FretboardMarker[]>(() => {
    const [minF, maxF] = activeZoneWindow.range;
    const roleOrder: ('root' | 'third' | 'fifth')[] = ['root', 'third', 'fifth'];
    const pcMap = new Map<number, { label: string; role: 'root' | 'third' | 'fifth' }>();
    currentZoneChord.triadNotes.forEach((n, idx) => {
      pcMap.set(n.pitchClass, { label: n.displayName, role: roleOrder[idx] ?? 'fifth' });
    });

    const list: FretboardMarker[] = [];
    for (let s = 1 as 1 | 2 | 3 | 4 | 5 | 6; s <= 6; s = (s + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
      for (let f = 0; f <= 22; f++) {
        const midi = getFretMidi(tuning, s, f);
        const hit = pcMap.get(mod12(midi));
        if (!hit) continue;
        const inBox = f >= minF && f <= maxF;
        list.push({
          stringNumber: s,
          fret: f,
          label: hit.label,
          role: hit.role,
          ghost: !inBox,
        });
      }
    }
    return list;
  }, [activeZoneWindow.range, currentZoneChord, tuning]);

  const playZoneBar = useCallback(
    (step: number) => {
      if (!isRunningRef.current) return;
      const idx = step % activeZoneProg.degrees.length;
      setZoneStepIdx(idx);

      const deg = activeZoneProg.degrees[idx];
      const chord = zoneDiatonicChords[(deg - 1) % 7];
      const voicing = generateVerifiedVoicings(tuning, chord.root.pitchClass, chord.triadQuality)[0];
      const secPerBeat = 60 / zoneBpm;
      const startTime = guitarAudio.getCurrentTime() + 0.04;
      const bassRoot =
        36 + (chord.root.pitchClass >= 8 ? chord.root.pitchClass - 12 : chord.root.pitchClass);

      if (voicing) {
        guitarAudio.strumChord(voicing.midis, {
          when: startTime,
          duration: 3.6 * secPerBeat,
          velocity: 0.52,
          tone: 'clean',
        });
      }

      for (let b = 0; b < 4; b++) {
        const bt = startTime + b * secPerBeat;
        guitarAudio.playBassNote(b === 2 ? bassRoot + 7 : bassRoot, bt, secPerBeat * 0.85, 0.72);
        if (b === 0 || b === 2) guitarAudio.playDrumHit('kick', bt, 0.6);
        if (b === 1 || b === 3) guitarAudio.playDrumHit('snare', bt, 0.45);
        guitarAudio.playDrumHit('hat', bt, 0.28);
      }

      timerRef.current = window.setTimeout(() => {
        playZoneBarRef.current(idx + 1);
      }, 4 * secPerBeat * 1000);
    },
    [activeZoneProg.degrees, zoneDiatonicChords, tuning, zoneBpm],
  );

  useEffect(() => {
    playZoneBarRef.current = playZoneBar;
  }, [playZoneBar]);

  const startLockedZoneBacking = () => {
    stopAllLoops();
    guitarAudio.ensureContext();
    guitarAudio.preloadCorePacks();
    isRunningRef.current = true;
    setIsPlayingZone(true);
    playZoneBar(0);
  };

  // === 4. 把位盲测数据 ===
  const quizData = useMemo(
    () =>
      buildCagedShapeData(
        tuning,
        getRootById(quizRootId),
        quizShape,
        quizQuality,
        'pentatonic',
      ),
    [tuning, quizRootId, quizShape, quizQuality],
  );

  const quizMarkers = useMemo<FretboardMarker[]>(() => {
    const skelKeys = new Set(quizData.chordSkeleton.map((n) => `${n.stringNumber}-${n.fret}`));
    return quizData.scalePositions.map((p) => {
      const isChord = skelKeys.has(`${p.stringNumber}-${p.fret}`);
      return {
        stringNumber: p.stringNumber,
        fret: p.fret,
        label: p.tone.interval.label,
        role: isChord ? p.tone.interval.role : 'tension',
        isCharacteristic: isChord,
      };
    });
  }, [quizData]);

  const nextQuizQuestion = useCallback(() => {
    const nextShape = CAGED_ORDER[Math.floor(Math.random() * CAGED_ORDER.length)];
    const nextRoot = ROOT_OPTIONS[Math.floor(Math.random() * ROOT_OPTIONS.length)].id;
    const nextQual: CagedQuality = Math.random() > 0.5 ? 'major' : 'minor';
    setQuizShape(nextShape);
    setQuizRootId(nextRoot);
    setQuizQuality(nextQual);
    setQuizResult('idle');
  }, []);

  const handleQuizGuess = (guess: CagedShapeId) => {
    if (quizResult !== 'idle') return;
    const ok = guess === quizShape;
    setQuizResult(ok ? 'correct' : 'wrong');
    setQuizStats((prev) => ({
      correct: prev.correct + (ok ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  return (
    <div className="space-y-6">
      {/* 顶部控制总台 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-widest text-[#D9A05B]">
              Positions Mastery · CAGED 与全指板把位串联工坊
            </div>
            <h2 className="mt-1 text-2xl font-semibold text-[#F5F3EE]">
              打通五大把位、和弦骨架叠加与跨把位斜向流动
            </h2>
          </div>

          {/* 大小调快捷切换（用于前三种模式） */}
          {subMode !== 'position-quiz' && subMode !== 'locked-zone' && (
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1 text-xs">
              <button
                type="button"
                onClick={() => setQuality('minor')}
                className={`rounded-lg px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  quality === 'minor'
                    ? 'bg-[#D9A05B] text-[#0B0C0F]'
                    : 'text-[#9BA3B4] hover:text-white'
                }`}
              >
                小调把位 (Minor)
              </button>
              <button
                type="button"
                onClick={() => setQuality('major')}
                className={`rounded-lg px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  quality === 'major'
                    ? 'bg-[#D9A05B] text-[#0B0C0F]'
                    : 'text-[#9BA3B4] hover:text-white'
                }`}
              >
                大调把位 (Major)
              </button>
            </div>
          )}
        </div>

        {/* 四大把位专项训练卡片 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(
            [
              {
                id: 'caged-fusion',
                title: 'CAGED 和弦-音阶融合',
                desc: '把 C/A/G/E/D 和弦骨架直接叠加进音阶把位，告别死背圆点',
                icon: Compass,
              },
              {
                id: 'diagonal-bridge',
                title: '五声斜向跨把位串联',
                desc: '用 2-3-2-3-2-3 滑音桥打通 Box 5→1→2→3，横贯全琴颈',
                icon: GitMerge,
              },
              {
                id: 'locked-zone',
                title: '固定把位追和弦特训',
                desc: '锁定单个 5 品框，在伴奏换和弦时实时切换区内和弦内音',
                icon: Lock,
              },
              {
                id: 'position-quiz',
                title: '把位指型盲测',
                desc: '看指板几何结构一秒识别 C/A/G/E/D 形状与主音锚点',
                icon: HelpCircle,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = subMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubMode(item.id)}
                className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#D9A05B]/75 bg-[#D9A05B]/12'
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

        {/* 12 主音横排选择器 */}
        {subMode !== 'position-quiz' && (
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 pt-1">
            {ROOT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRootId(opt.id)}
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
        )}
      </div>

      {/* 模式 1：CAGED 和弦-音阶融合 */}
      {subMode === 'caged-fusion' && (
        <div className="studio-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {CAGED_ORDER.map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setSelectedShape(sh)}
                  className={`rounded-xl border px-4 py-2 text-sm font-bold transition cursor-pointer ${
                    selectedShape === sh
                      ? 'border-[#D9A05B] bg-[#D9A05B] text-[#0B0C0F]'
                      : 'border-white/[0.08] bg-[#0F1117] text-[#C8CFDC] hover:border-[#D9A05B]/45'
                  }`}
                >
                  {sh} 型
                </button>
              ))}

              <div className="ml-2 inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScaleDensity('pentatonic')}
                  className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                    scaleDensity === 'pentatonic' ? 'bg-white/14 text-white' : 'text-[#8E96A8]'
                  }`}
                >
                  五声音阶
                </button>
                <button
                  type="button"
                  onClick={() => setScaleDensity('diatonic')}
                  className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                    scaleDensity === 'diatonic' ? 'bg-white/14 text-white' : 'text-[#8E96A8]'
                  }`}
                >
                  七声完整音阶
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => setShowAdjacentShape((v) => !v)}
                className={`rounded-xl border px-3 py-2 font-medium transition cursor-pointer ${
                  showAdjacentShape
                    ? 'border-[#D9A05B]/55 bg-[#D9A05B]/15 text-[#F6D39B]'
                    : 'border-white/10 text-[#9BA3B4]'
                }`}
              >
                预览下一衔接把位 ({nextCagedShape} 型)
              </button>
              <button
                type="button"
                onClick={playCagedChordAndArpeggio}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D9A05B] px-4 py-2 font-semibold text-[#0B0C0F] hover:bg-[#E5B06D] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" /> 试听和弦骨架与琶音
              </button>
            </div>
          </div>

          <Fretboard
            tuning={tuning}
            maxFret={22}
            markers={cagedMarkersAndLines.markers}
            connectors={cagedMarkersAndLines.connectors}
            highlightFretRange={cagedData.fretSpan}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-white/[0.07] bg-[#0F1117] p-4 space-y-1">
              <div className="text-[#8E96A8]">当前把位与品格窗口</div>
              <div className="text-base font-bold text-[#F5F3EE]">
                {root.displayName} {cagedData.displayName}
              </div>
              <div className="font-mono-num text-[#D9A05B]">
                品格区间：第 {cagedData.fretSpan[0]} – {cagedData.fretSpan[1]} 品
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0F1117] p-4 space-y-1">
              <div className="text-[#8E96A8]">主音几何锚点</div>
              <div className="text-sm font-medium text-[#E5EAF2]">{cagedData.rootAnchorDesc}</div>
              <div className="text-[#8E96A8]">金色虚线串联的是和弦核心 1-3-5 骨架音</div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-[#0F1117] p-4 space-y-1">
              <div className="text-[#8E96A8]">实战指法建议</div>
              <p className="text-sm leading-relaxed text-[#C4CCDA]">{cagedData.ergonomicTip}</p>
            </div>
          </div>
        </div>
      )}

      {/* 模式 2：五声斜向跨把位串联特训 */}
      {subMode === 'diagonal-bridge' && (
        <div className="studio-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div>
              <h3 className="text-lg font-semibold text-[#F5F3EE]">
                {root.displayName} {quality === 'minor' ? '小调' : '大调'}五声音阶斜向串联路径（横跨 2.5 个八度）
              </h3>
              <p className="mt-0.5 text-xs text-[#8E96A8]">
                橘红标记与斜向箭头标出了 5 弦、3 弦、1 弦上的无名指换把滑音桥（2-3-2-3-2-3 职业走法），直接打通全指板。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={isPlayingDiag ? stopAllLoops : startDiagonalPlayback}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer ${
                  isPlayingDiag
                    ? 'bg-[#C9544D] text-white'
                    : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
                }`}
              >
                {isPlayingDiag ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" /> 停止跟练
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" /> 播放斜向滑音示范
                  </>
                )}
              </button>

              <label className="flex items-center gap-2 text-[#A5ADBC]">
                <input
                  type="range"
                  min={56}
                  max={160}
                  step={2}
                  value={diagBpm}
                  onChange={(e) => setDiagBpm(Number(e.target.value))}
                  className="w-24 accent-[#D9A05B] cursor-pointer"
                />
                <span className="font-mono-num w-14 font-semibold text-[#F5F3EE]">{diagBpm} BPM</span>
              </label>

              <button
                type="button"
                onClick={() => setDiagLoop((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 cursor-pointer ${
                  diagLoop
                    ? 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F4CE97]'
                    : 'border-white/10 text-[#8E96A8]'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" /> 往返循环
              </button>
            </div>
          </div>

          <Fretboard
            tuning={tuning}
            maxFret={22}
            markers={diagonalVisuals.markers}
            connectors={diagonalVisuals.connectors}
            activeCellKey={activeCellKey}
          />

          {/* 逐弦路径拆分卡片 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            {[6, 5, 4, 3, 2, 1].map((s) => {
              const strNodes = diagonalRoute.filter((n) => n.stringNumber === s);
              const hasSlide = strNodes.some((n) => n.isSlideBridge);
              return (
                <div
                  key={`diag-str-${s}`}
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    hasSlide
                      ? 'border-[#D46E5A]/45 bg-[#D46E5A]/[0.07]'
                      : 'border-white/[0.06] bg-[#0F1117]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#F5F3EE]">第 {s} 弦</span>
                    {hasSlide && <span className="text-[10px] text-[#F09784]">滑音换把</span>}
                  </div>
                  <div className="font-mono-num text-sm font-bold text-[#D9A05B]">
                    {strNodes.map((n) => n.fret).join(' → ')} 品
                  </div>
                  <div className="font-mono-num text-[11px] text-[#8E96A8]">
                    {strNodes.map((n) => n.tone.spelled.displayName).join(' · ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 模式 3：固定把位追和弦特训 */}
      {subMode === 'locked-zone' && (
        <div className="studio-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[#F5F3EE]">
                锁定单一把位窗口，随伴奏实时追击每个和弦的 1-3-5 内音
              </div>
              <div className="text-xs text-[#8E96A8]">
                高手即兴并不靠满琴颈乱跑，而是在同一 5 品把位内优雅连接相邻和弦的三音与五音！
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={isPlayingZone ? stopAllLoops : startLockedZoneBacking}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer ${
                  isPlayingZone
                    ? 'bg-[#C9544D] text-white'
                    : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
                }`}
              >
                {isPlayingZone ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" /> 停止伴奏
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" /> 启动追和弦伴奏
                  </>
                )}
              </button>

              <label className="flex items-center gap-2 text-[#A5ADBC]">
                <input
                  type="range"
                  min={60}
                  max={132}
                  step={2}
                  value={zoneBpm}
                  onChange={(e) => setZoneBpm(Number(e.target.value))}
                  className="w-24 accent-[#D9A05B] cursor-pointer"
                />
                <span className="font-mono-num w-14 font-semibold text-[#F5F3EE]">{zoneBpm} BPM</span>
              </label>
            </div>
          </div>

          {/* 锁定把位选择 + 和弦进行选择 */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[#8E96A8] mr-1">锁定把位：</span>
              {LOCKED_WINDOWS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setLockedWindowId(w.id)}
                  className={`rounded-lg px-2.5 py-1.5 font-medium transition cursor-pointer ${
                    lockedWindowId === w.id
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'bg-white/[0.04] text-[#B3BBCB] hover:text-white'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            <StudioSelect
              ariaLabel="选择固定把位伴奏进行"
              value={zoneProgId}
              onChange={(val) => {
                stopAllLoops();
                setZoneProgId(val);
                setZoneStepIdx(0);
              }}
              align="right"
              menuMinWidth={280}
              options={ZONE_PROGRESSIONS.map((p) => ({
                value: p.id,
                label: p.name,
              }))}
            />
          </div>

          {/* 当前进行 4 小节指示条（支持手动点击预览每小节） */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {activeZoneProg.degrees.map((deg, idx) => {
              const ch = zoneDiatonicChords[(deg - 1) % 7];
              const isCurrent = zoneStepIdx === idx;
              return (
                <button
                  key={`z-bar-${idx}`}
                  type="button"
                  onClick={() => {
                    setZoneStepIdx(idx);
                    const v = generateVerifiedVoicings(tuning, ch.root.pitchClass, ch.triadQuality)[0];
                    if (v) guitarAudio.strumChord(v.midis, { duration: 1.6, velocity: 0.72 });
                  }}
                  className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                    isCurrent
                      ? 'border-[#D9A05B] bg-[#D9A05B]/18 shadow-md shadow-[#D9A05B]/10'
                      : 'border-white/[0.07] bg-[#0F1117] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-num text-[#D9A05B]">Bar {idx + 1} · {ch.triadRoman}</span>
                    {isCurrent && <span className="text-[10px] text-[#FFE0AF]">当前和弦</span>}
                  </div>
                  <div className="mt-1 text-lg font-bold text-[#F5F3EE]">{ch.triadSymbol}</div>
                  <div className="font-mono-num text-[11px] text-[#8E96A8]">
                    内音：{ch.triadNotes.map((n) => n.displayName).join(' - ')}
                  </div>
                </button>
              );
            })}
          </div>

          <Fretboard
            tuning={tuning}
            maxFret={22}
            markers={lockedZoneMarkers}
            highlightFretRange={activeZoneWindow.range}
          />
        </div>
      )}

      {/* 模式 4：CAGED 把位识别盲测 */}
      {subMode === 'position-quiz' && (
        <div className="studio-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div>
              <h3 className="text-lg font-semibold text-[#F5F3EE]">
                CAGED 把位指型快速盲测
              </h3>
              <p className="mt-0.5 text-xs text-[#8E96A8]">
                观察下方指板高亮的金色主音锚点（R）与三/五音和弦骨架，判断它属于 C / A / G / E / D 哪一个把位型！
              </p>
            </div>
            <div className="font-mono-num rounded-xl border border-white/[0.08] bg-[#0F1117] px-3.5 py-2 text-xs text-[#E4E9F2]">
              已识别 {quizStats.correct} / {quizStats.total}
            </div>
          </div>

          <Fretboard
            tuning={tuning}
            maxFret={22}
            markers={quizMarkers}
            highlightFretRange={quizData.fretSpan}
            showTelemetry={false}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              {CAGED_ORDER.map((sh) => {
                const isAnswer = sh === quizShape;
                let style = 'border-white/10 bg-[#0F1117] text-[#EEF1F7] hover:border-[#D9A05B]';
                if (quizResult !== 'idle') {
                  if (isAnswer) style = 'border-[#3FA47B] bg-[#3FA47B]/20 text-[#E5FFF2]';
                  else style = 'border-white/[0.05] bg-[#0F1117] text-[#697183]';
                }
                return (
                  <button
                    key={`q-${sh}`}
                    type="button"
                    onClick={() => handleQuizGuess(sh)}
                    className={`rounded-xl border px-5 py-2.5 text-sm font-bold transition cursor-pointer ${style}`}
                  >
                    {sh} 型把位
                  </button>
                );
              })}
            </div>

            {quizResult !== 'idle' && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className={quizResult === 'correct' ? 'text-[#7CE2B7]' : 'text-[#F28E88]'}>
                  {quizResult === 'correct' ? '精准识别！' : `正确答案是 ${quizShape} 型把位`}（
                  {getRootById(quizRootId).displayName} {quizQuality === 'major' ? '大调' : '小调'} ·{' '}
                  {quizData.rootAnchorDesc}）
                </span>
                <button
                  type="button"
                  onClick={nextQuizQuestion}
                  className="rounded-lg bg-[#D9A05B] px-3.5 py-1.5 font-semibold text-[#0B0C0F] cursor-pointer"
                >
                  下一题
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
