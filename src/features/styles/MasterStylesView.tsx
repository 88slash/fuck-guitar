/**
 * 八大传奇吉他大师风格工坊 + 公版经典 1:1 完整吉他谱库
 *
 * 设计说明：
 * 1. 提供三大核心实战模式：
 *    - 「大师完整全谱」：每位大师配备 2 首差异化 12–16 小节多行六线谱（支持 A-B 段落循环、一键单练本行即播、点击小节跳播）。
 *    - 「经典招牌乐句精拆」：每位大师 6 条高辨识度招牌乐句（含同拍双音 Double-Stops、CAGED 和弦装饰、低音 Shuffle Riff）。
 *    - 「公版名曲 1:1 全谱」：5 首世界经典公版曲目（爱的罗曼史、卡农 D 大调、日出之屋、绿袖子、巴赫 E 小调布列舞曲），支持 3/4、6/8、4/4 真实拍号。
 * 2. 配备底部独立悬浮播放控制台，支持真正的「暂停/续播」、停止复位、50%/75%/100% 实时变速续播、三轨混音与全局快捷键（Space 播放/暂停、Esc 停止复位）。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Disc3,
  Flame,
  Guitar,
  Headphones,
  Keyboard,
  ListMusic,
  Music2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Fretboard, type FretboardMarker } from '../../components/Fretboard';
import { FullSongTablature } from '../../components/FullSongTablature';
import { InteractiveTablature } from '../../components/InteractiveTablature';
import { guitarAudio, type GuitarToneId } from '../../core/audio-engine';
import { generateVerifiedVoicings } from '../../core/chords';
import {
  FLAT_DISPLAY_NAMES,
  getRootById,
  mod12,
  SHARP_DISPLAY_NAMES,
} from '../../core/music-theory';
import { computeScaleFretboardPositions, getScaleById } from '../../core/scales';
import { getFretMidi, getTuningById, type TuningPreset } from '../../core/tunings';
import {
  MASTER_SONG_COLLECTIONS,
  type MasterFullSongStudy,
} from '../../data/master-songs';
import {
  type BackingBarChord,
  type LickNote,
  MASTER_PROFILES,
  type MasterId,
  type MasterLick,
} from '../../data/master-styles';
import { PUBLIC_DOMAIN_FULL_SONGS } from '../../data/public-domain-songs';

type MixMode = 'full' | 'solo-only' | 'backing-only';
type StudyViewMode = 'full-song' | 'licks' | 'classics';
type PlayState = 'stopped' | 'playing' | 'paused';

const STANDARD_OPEN_MIDIS = [64, 59, 55, 50, 45, 40] as const;

interface MasterStylesViewProps {
  tuning: TuningPreset;
  toneId: GuitarToneId;
  /** 外部弹窗（如调音器）打开时暂避全局快捷键 */
  shortcutsDisabled?: boolean;
  onChangeTuning: (tuningId: string) => void;
  onChangeTone: (toneId: GuitarToneId) => void;
  onJumpToScale: (rootId: string, scaleId: string) => void;
}

/**
 * 判断当前调弦是否相对标准调弦做整体均匀半音移调（例如 Standard E = 0，Eb Standard = -1）
 */
function getUniformTuningShift(tuning: TuningPreset): { isUniform: boolean; shift: number } {
  const firstDiff = tuning.openMidisHighToLow[0] - STANDARD_OPEN_MIDIS[0];
  for (let i = 1; i < 6; i++) {
    if (tuning.openMidisHighToLow[i] - STANDARD_OPEN_MIDIS[i] !== firstDiff) {
      return { isUniform: false, shift: 0 };
    }
  }
  return { isUniform: true, shift: firstDiff };
}

export const MasterStylesView: React.FC<MasterStylesViewProps> = ({
  tuning,
  toneId,
  shortcutsDisabled = false,
  onChangeTuning,
  onChangeTone,
  onJumpToScale,
}) => {
  const [masterId, setMasterId] = useState<MasterId>('slash');
  const [studyMode, setStudyMode] = useState<StudyViewMode>('full-song');
  const [selectedMasterSongId, setSelectedMasterSongId] = useState<string>(
    MASTER_SONG_COLLECTIONS.slash[0].id,
  );
  const [selectedClassicId, setSelectedClassicId] = useState<string>(
    PUBLIC_DOMAIN_FULL_SONGS[0].id,
  );
  const [selectedLickId, setSelectedLickId] = useState<string>(MASTER_PROFILES[0].licks[0].id);
  const [loopRangeBars, setLoopRangeBars] = useState<[number, number]>([
    1,
    MASTER_SONG_COLLECTIONS.slash[0].totalBars,
  ]);
  const [speedRatio, setSpeedRatio] = useState<0.5 | 0.75 | 1>(1);
  const [mixMode, setMixMode] = useState<MixMode>('full');
  const [loopEnabled, setLoopEnabled] = useState<boolean>(true);
  const [playState, setPlayState] = useState<PlayState>('stopped');
  const [currentBeat, setCurrentBeat] = useState<number | null>(null);
  const [activeNoteIndices, setActiveNoteIndices] = useState<number[]>([]);

  const rafRef = useRef<number | null>(null);
  const scheduleTimerRef = useRef<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const currentBeatRef = useRef<number | null>(null);
  const scheduleSegmentRef = useRef<
    (segStartAudioTime: number, segStartBeat: number, segEndBeat: number, loopStartBeat: number) => void
  >(() => {});

  const master = useMemo(
    () => MASTER_PROFILES.find((m) => m.id === masterId) ?? MASTER_PROFILES[0],
    [masterId],
  );

  const masterSongs = useMemo(() => MASTER_SONG_COLLECTIONS[masterId], [masterId]);

  const activeMasterSong = useMemo<MasterFullSongStudy>(
    () => masterSongs.find((s) => s.id === selectedMasterSongId) ?? masterSongs[0],
    [masterSongs, selectedMasterSongId],
  );

  const activeClassicSong = useMemo<MasterFullSongStudy>(
    () => PUBLIC_DOMAIN_FULL_SONGS.find((s) => s.id === selectedClassicId) ?? PUBLIC_DOMAIN_FULL_SONGS[0],
    [selectedClassicId],
  );

  const activeFullSong = studyMode === 'classics' ? activeClassicSong : activeMasterSong;

  const lick = useMemo<MasterLick>(
    () => master.licks.find((l) => l.id === selectedLickId) ?? master.licks[0],
    [master, selectedLickId],
  );

  // 当前统一活动乐谱源（大师完整曲谱 / 公版名曲 1:1 全谱 / 单条短乐句）
  const activePiece = useMemo(() => {
    if (studyMode === 'full-song' || studyMode === 'classics') {
      const song = activeFullSong;
      return {
        id: song.id,
        title: song.title,
        subtitle: song.inspiredBy,
        shapeRootId: song.shapeRootId,
        scaleId: song.scaleId,
        bpm: song.bpm,
        beatsPerBar: song.beatsPerBar ?? 4,
        totalBars: song.totalBars,
        totalBeats: song.totalBeats,
        feel: song.feel,
        backingStyle: song.backingStyle ?? 'band',
        backingChords: song.backingChords,
        notes: song.notes,
        breakdown: song.overview,
        sections: song.sections,
        isFullSongMode: true,
      };
    }
    return {
      id: lick.id,
      title: lick.title,
      subtitle: lick.subtitle,
      shapeRootId: lick.shapeRootId,
      scaleId: lick.scaleId,
      bpm: lick.bpm,
      beatsPerBar: 4,
      totalBars: Math.max(1, Math.round(lick.totalBeats / 4)),
      totalBeats: lick.totalBeats,
      feel: lick.feel,
      backingStyle: 'band' as const,
      backingChords: lick.backingChords,
      notes: lick.notes,
      breakdown: lick.theoryBreakdown,
      sections: [] as readonly { id: string; label: string; startBar: number; endBar: number }[],
      isFullSongMode: false,
    };
  }, [studyMode, activeFullSong, lick]);

  // 均匀移调检查：避免 Drop D / Open G / DADGAD 按 6 弦错误移调全部伴奏
  const { isUniform: isUniformTuning, shift: tuningShift } = useMemo(
    () => getUniformTuningShift(tuning),
    [tuning],
  );

  const shapeRoot = useMemo(() => getRootById(activePiece.shapeRootId), [activePiece.shapeRootId]);
  const soundingRootPc = useMemo(
    () => mod12(shapeRoot.pitchClass + tuningShift),
    [shapeRoot.pitchClass, tuningShift],
  );
  const soundingRootName = useMemo(() => {
    const names = tuning.preferFlats ? FLAT_DISPLAY_NAMES : SHARP_DISPLAY_NAMES;
    return names[soundingRootPc];
  }, [soundingRootPc, tuning.preferFlats]);

  const soundingRootOption = useMemo(() => {
    const asciiNames = tuning.preferFlats
      ? ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
      : ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    return getRootById(asciiNames[soundingRootPc]);
  }, [soundingRootPc, tuning.preferFlats]);

  const pieceScale = useMemo(() => getScaleById(activePiece.scaleId), [activePiece.scaleId]);

  // 动态聚焦当前循环把位区间
  const visibleNotesForSpan = useMemo(() => {
    if (!activePiece.isFullSongMode) return activePiece.notes;
    const bpb = activePiece.beatsPerBar;
    const startB = (loopRangeBars[0] - 1) * bpb;
    const endB = loopRangeBars[1] * bpb;
    const subset = activePiece.notes.filter((n) => n.beat >= startB - 0.001 && n.beat < endB - 0.001);
    return subset.length > 0 ? subset : activePiece.notes;
  }, [activePiece, loopRangeBars]);

  const fretSpan = useMemo<[number, number]>(() => {
    const frets = visibleNotesForSpan.map((n) => n.fret);
    const minF = Math.max(0, Math.min(...frets) - 1);
    const maxF = Math.min(22, Math.max(...frets) + 1);
    return [minF, maxF];
  }, [visibleNotesForSpan]);

  const fretboardMarkers = useMemo<FretboardMarker[]>(() => {
    const scalePositions = computeScaleFretboardPositions(
      tuning,
      soundingRootOption,
      pieceScale,
      'full',
      22,
    );
    const pieceNoteKeys = new Set(visibleNotesForSpan.map((n) => `${n.stringNumber}-${n.fret}`));

    const markers: FretboardMarker[] = [];
    for (const pos of scalePositions) {
      const key = `${pos.stringNumber}-${pos.fret}`;
      const inPiece = pieceNoteKeys.has(key);
      const inSpan = pos.fret >= fretSpan[0] && pos.fret <= fretSpan[1];
      markers.push({
        stringNumber: pos.stringNumber,
        fret: pos.fret,
        label: pos.tone.spelled.displayName,
        role: pos.tone.interval.role,
        isCharacteristic: pos.tone.isCharacteristic,
        ghost: !inPiece && !inSpan,
      });
    }

    for (const n of visibleNotesForSpan) {
      const exists = markers.some(
        (m) => m.stringNumber === n.stringNumber && m.fret === n.fret && !m.ghost,
      );
      if (!exists) {
        const midi = getFretMidi(tuning, n.stringNumber, n.fret);
        const names = tuning.preferFlats ? FLAT_DISPLAY_NAMES : SHARP_DISPLAY_NAMES;
        markers.push({
          stringNumber: n.stringNumber,
          fret: n.fret,
          label: names[mod12(midi)],
          role: 'blue',
          ghost: false,
        });
      }
    }
    return markers;
  }, [tuning, soundingRootOption, pieceScale, visibleNotesForSpan, fretSpan]);

  const activeCellKeys = useMemo(() => {
    const keys: string[] = [];
    for (const idx of activeNoteIndices) {
      const note = activePiece.notes[idx];
      if (note) keys.push(`${note.stringNumber}-${note.fret}`);
    }
    return keys;
  }, [activeNoteIndices, activePiece.notes]);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (scheduleTimerRef.current !== null) {
      window.clearTimeout(scheduleTimerRef.current);
      scheduleTimerRef.current = null;
    }
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }, []);

  /**
   * 完全停止并复位到起点
   */
  const stopPlayback = useCallback(() => {
    isPlayingRef.current = false;
    clearTimers();
    currentBeatRef.current = null;
    setPlayState('stopped');
    setCurrentBeat(null);
    setActiveNoteIndices([]);
    guitarAudio.stopAll();
  }, [clearTimers]);

  /**
   * 暂停播放并保留当前拍位，支持后续无缝续播
   */
  const pausePlayback = useCallback(() => {
    if (!isPlayingRef.current) return;
    isPlayingRef.current = false;
    clearTimers();
    setPlayState('paused');
    guitarAudio.stopAll();
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      clearTimers();
      guitarAudio.stopAll();
    };
  }, [clearTimers]);

  // 点击六线谱任意品位单音慢听（遵循顶栏当前所选音色 toneId）
  const handlePreviewSingleNote = useCallback(
    (note: LickNote, index: number) => {
      const midi = getFretMidi(tuning, note.stringNumber, note.fret);
      const secPerBeat = 60 / (activePiece.bpm * speedRatio);
      guitarAudio.playGuitarNote({
        midi,
        duration: Math.max(0.45, note.durationBeats * secPerBeat * 1.15),
        velocity: 0.92,
        tone: toneId,
        articulation: note.articulation,
        bendSemitones: note.bendSemitones,
        slideFromSemitones: note.slideFromSemitones,
        vibrato: note.vibrato,
      });
      // 同时高亮同拍所有双音/和弦音符视觉位置或该点击音
      setActiveNoteIndices([index]);
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
      previewTimerRef.current = window.setTimeout(() => {
        setActiveNoteIndices((prev) => (prev.length === 1 && prev[0] === index ? [] : prev));
        previewTimerRef.current = null;
      }, 650);
    },
    [tuning, activePiece.bpm, speedRatio, toneId],
  );

  /**
   * 精准按拍区间 [segStartBeat, segEndBeat) 排程主音与伴奏
   * - 主音严格遵循顶栏当前音色 `toneId`
   * - 支持 `solo-guitar`（古典独奏不乱加摇滚鼓组）、`acoustic-bass`（轻原声伴奏）与 `band`（完整摇滚/布鲁斯乐队）
   * - 支持 3/4、6/8、4/4 动态拍号与同拍双音实时多点高亮
   */
  const scheduleSegment = useCallback(
    (
      segStartAudioTime: number,
      segStartBeat: number,
      segEndBeat: number,
      loopStartBeat: number,
      overrideOpts?: { speed?: 0.5 | 0.75 | 1; mix?: MixMode },
    ) => {
      const effSpeed = overrideOpts?.speed ?? speedRatio;
      const effMix = overrideOpts?.mix ?? mixMode;
      const effectiveBpm = activePiece.bpm * effSpeed;
      const secPerBeat = 60 / effectiveBpm;
      const bpb = activePiece.beatsPerBar;
      const segBeats = Math.max(0.25, segEndBeat - segStartBeat);
      const segDurationSec = segBeats * secPerBeat;

      // 1. 排程吉他主音/独奏轨道
      if (effMix !== 'backing-only') {
        for (const note of activePiece.notes) {
          if (note.beat < segStartBeat - 0.001 || note.beat >= segEndBeat - 0.001) continue;
          const midi = getFretMidi(tuning, note.stringNumber, note.fret);
          const when = segStartAudioTime + (note.beat - segStartBeat) * secPerBeat;
          const dur = Math.max(0.16, note.durationBeats * secPerBeat * 0.96);
          guitarAudio.playGuitarNote({
            midi,
            when,
            duration: dur,
            velocity: 0.9,
            tone: toneId,
            articulation: note.articulation,
            bendSemitones: note.bendSemitones,
            slideFromSemitones: note.slideFromSemitones,
            vibrato: note.vibrato,
          });
        }
      }

      // 2. 按曲目伴奏模式排程鼓组 + 贝斯 + 和弦
      const shouldPlayBacking =
        effMix === 'backing-only' ||
        (effMix !== 'solo-only' && activePiece.backingStyle !== 'solo-guitar');

      if (shouldPlayBacking) {
        const firstIntBeat = Math.ceil(segStartBeat - 0.001);
        const lastIntBeat = Math.ceil(segEndBeat - 0.001);

        // 仅 band 模式加入完整鼓组；acoustic-bass 仅打极轻柔节拍脉冲；solo-guitar 在纯伴奏模式下仅播和弦
        if (activePiece.backingStyle === 'band') {
          for (let b = firstIntBeat; b < lastIntBeat; b++) {
            const beatTime = segStartAudioTime + (b - segStartBeat) * secPerBeat;
            const beatInBar = ((b % bpb) + bpb) % bpb;
            if (bpb === 3) {
              if (beatInBar === 0) guitarAudio.playDrumHit('kick', beatTime, 0.58);
              else guitarAudio.playDrumHit('hat', beatTime, 0.28);
            } else if (bpb === 6) {
              if (beatInBar === 0) guitarAudio.playDrumHit('kick', beatTime, 0.62);
              if (beatInBar === 3) guitarAudio.playDrumHit('snare', beatTime, 0.45);
              guitarAudio.playDrumHit('hat', beatTime, beatInBar % 3 === 0 ? 0.34 : 0.2);
            } else {
              if (beatInBar === 0 || beatInBar === 2) {
                guitarAudio.playDrumHit('kick', beatTime, beatInBar === 0 ? 0.72 : 0.56);
              }
              if (beatInBar === 1 || beatInBar === 3) {
                guitarAudio.playDrumHit('snare', beatTime, 0.56);
              }
              if (activePiece.feel === 'shuffle') {
                guitarAudio.playDrumHit('ride', beatTime, 0.46);
                guitarAudio.playDrumHit('ride', beatTime + secPerBeat * (2 / 3), 0.32);
              } else {
                guitarAudio.playDrumHit('hat', beatTime, 0.4);
                guitarAudio.playDrumHit('hat', beatTime + secPerBeat * 0.5, 0.26);
              }
            }
          }
        } else if (activePiece.backingStyle === 'acoustic-bass') {
          for (let b = firstIntBeat; b < lastIntBeat; b++) {
            const beatTime = segStartAudioTime + (b - segStartBeat) * secPerBeat;
            const beatInBar = ((b % bpb) + bpb) % bpb;
            if (beatInBar === 0) {
              guitarAudio.playDrumHit('kick', beatTime, 0.38);
            } else if (bpb === 6 && beatInBar === 3) {
              guitarAudio.playDrumHit('hat', beatTime, 0.22);
            }
          }
        }

        let chordCursor = 0;
        for (const chord of activePiece.backingChords as readonly BackingBarChord[]) {
          const chordStartBeat = chordCursor;
          const chordEndBeat = chordCursor + chord.beats;
          chordCursor = chordEndBeat;

          if (chordEndBeat <= segStartBeat + 0.001 || chordStartBeat >= segEndBeat - 0.001) continue;

          const overlapStart = Math.max(segStartBeat, chordStartBeat);
          const overlapEnd = Math.min(segEndBeat, chordEndBeat);
          const actualPc = mod12(chord.rootPcStandard + tuningShift);
          const bassRootMidi = 36 + (actualPc >= 8 ? actualPc - 12 : actualPc);
          const chordAudioStart = segStartAudioTime + (overlapStart - segStartBeat) * secPerBeat;
          const overlapBeats = overlapEnd - overlapStart;

          const voicings = generateVerifiedVoicings(tuning, actualPc, chord.quality);
          const compMidis = voicings[0]?.midis ?? [48 + actualPc, 52 + actualPc, 55 + actualPc];

          if (activePiece.backingStyle !== 'acoustic-bass' || effMix === 'backing-only') {
            guitarAudio.strumChord(compMidis, {
              when: chordAudioStart,
              duration: overlapBeats * secPerBeat * 0.92,
              velocity: effMix === 'backing-only' ? 0.46 : 0.24,
              tone: activePiece.backingStyle === 'solo-guitar' ? 'nylon-classical' : 'clean',
              spreadSec: 0.018,
            });
          }

          if (activePiece.backingStyle === 'band') {
            const wholeBeats = Math.floor(overlapBeats + 0.001);
            for (let sub = 0; sub < wholeBeats; sub++) {
              const bt = chordAudioStart + sub * secPerBeat;
              const bassMidi = sub % 2 === 1 && overlapBeats >= 2 ? bassRootMidi + 7 : bassRootMidi;
              guitarAudio.playBassNote(bassMidi, bt, secPerBeat * 0.85, 0.7);
              if (activePiece.feel === 'shuffle') {
                guitarAudio.playBassNote(
                  bassRootMidi + (sub % 2 === 0 ? 4 : 7),
                  bt + secPerBeat * (2 / 3),
                  secPerBeat * 0.3,
                  0.45,
                );
              }
            }
          } else if (activePiece.backingStyle === 'acoustic-bass') {
            guitarAudio.playBassNote(bassRootMidi, chordAudioStart, overlapBeats * secPerBeat * 0.9, 0.62);
          }
        }
      }

      // 3. 实时推进六线谱游标与指板多音脉冲（同拍双音/和弦同步点亮）
      const animate = () => {
        if (!isPlayingRef.current) return;
        const elapsed = guitarAudio.getCurrentTime() - segStartAudioTime;
        const beatNow = segStartBeat + elapsed / secPerBeat;

        if (beatNow >= segStartBeat - 0.05 && beatNow <= segEndBeat + 0.05) {
          const clampedBeat = Math.min(segEndBeat, Math.max(segStartBeat, beatNow));
          currentBeatRef.current = clampedBeat;
          setCurrentBeat(clampedBeat);

          const activeIndices: number[] = [];
          for (let i = 0; i < activePiece.notes.length; i++) {
            const n = activePiece.notes[i];
            if (clampedBeat >= n.beat - 0.04 && clampedBeat < n.beat + n.durationBeats) {
              activeIndices.push(i);
            }
          }
          setActiveNoteIndices(activeIndices);
        }

        if (elapsed < segDurationSec) {
          rafRef.current = window.requestAnimationFrame(animate);
        }
      };

      rafRef.current = window.requestAnimationFrame(animate);

      // 段落结束：循环或停止复位
      scheduleTimerRef.current = window.setTimeout(() => {
        if (!isPlayingRef.current) return;
        if (loopEnabled) {
          scheduleSegmentRef.current(
            segStartAudioTime + segDurationSec,
            loopStartBeat,
            segEndBeat,
            loopStartBeat,
          );
        } else {
          stopPlayback();
        }
      }, Math.max(50, (segDurationSec - 0.06) * 1000));
    },
    [activePiece, speedRatio, mixMode, tuning, toneId, tuningShift, loopEnabled, stopPlayback],
  );

  useEffect(() => {
    scheduleSegmentRef.current = scheduleSegment;
  }, [scheduleSegment]);

  const startPlaybackFromBeat = useCallback(
    (
      customStartBeat?: number,
      overrideRangeBars?: [number, number],
      overrideOpts?: { speed?: 0.5 | 0.75 | 1; mix?: MixMode },
    ) => {
      isPlayingRef.current = false;
      clearTimers();
      guitarAudio.stopAll();

      const ctx = guitarAudio.ensureContext();
      guitarAudio.preloadCorePacks();
      isPlayingRef.current = true;
      setPlayState('playing');

      const bpb = activePiece.beatsPerBar;
      const effRange = overrideRangeBars ?? loopRangeBars;
      const loopStartBeat = activePiece.isFullSongMode ? (effRange[0] - 1) * bpb : 0;
      const loopEndBeat = activePiece.isFullSongMode
        ? Math.min(activePiece.totalBeats, effRange[1] * bpb)
        : activePiece.totalBeats;
      const startBeat =
        customStartBeat !== undefined &&
        customStartBeat >= loopStartBeat - 0.01 &&
        customStartBeat < loopEndBeat - 0.05
          ? customStartBeat
          : loopStartBeat;

      currentBeatRef.current = startBeat;
      setCurrentBeat(startBeat);
      scheduleSegment(ctx.currentTime + 0.08, startBeat, loopEndBeat, loopStartBeat, overrideOpts);
    },
    [clearTimers, activePiece, loopRangeBars, scheduleSegment],
  );

  /**
   * 播放 / 暂停 / 续播统一切换（供顶部按钮、底部悬浮条与 Space 空格键共用）
   */
  const togglePlayPause = useCallback(() => {
    if (isPlayingRef.current) {
      pausePlayback();
      return;
    }
    if (playState === 'paused' && currentBeatRef.current !== null) {
      startPlaybackFromBeat(currentBeatRef.current);
      return;
    }
    startPlaybackFromBeat();
  }, [pausePlayback, playState, startPlaybackFromBeat]);

  const handleSeekToBar = useCallback(
    (barNumber: number) => {
      const bpb = activePiece.beatsPerBar;
      const targetBeat = (barNumber - 1) * bpb;
      if (barNumber < loopRangeBars[0] || barNumber > loopRangeBars[1]) {
        const fullRange: [number, number] = [1, activePiece.totalBars];
        setLoopRangeBars(fullRange);
        startPlaybackFromBeat(targetBeat, fullRange);
        return;
      }
      startPlaybackFromBeat(targetBeat);
    },
    [activePiece.beatsPerBar, activePiece.totalBars, loopRangeBars, startPlaybackFromBeat],
  );

  const handleChangeLoopBars = useCallback(
    (range: [number, number]) => {
      stopPlayback();
      setLoopRangeBars(range);
    },
    [stopPlayback],
  );

  // 点击「循环播放本行」：设置区间、确保循环开启并立刻起播
  const handleSoloRowPlay = useCallback(
    (range: [number, number]) => {
      setLoopRangeBars(range);
      setLoopEnabled(true);
      const startBeat = (range[0] - 1) * activePiece.beatsPerBar;
      startPlaybackFromBeat(startBeat, range);
    },
    [activePiece.beatsPerBar, startPlaybackFromBeat],
  );

  // 播放中切换速度或混音：保留当前拍位无缝续播，不再强制回零
  const handleChangeSpeed = useCallback(
    (nextRatio: 0.5 | 0.75 | 1) => {
      setSpeedRatio(nextRatio);
      if (isPlayingRef.current && currentBeatRef.current !== null) {
        startPlaybackFromBeat(currentBeatRef.current, undefined, { speed: nextRatio });
      }
    },
    [startPlaybackFromBeat],
  );

  const handleChangeMix = useCallback(
    (nextMix: MixMode) => {
      setMixMode(nextMix);
      if (isPlayingRef.current && currentBeatRef.current !== null) {
        startPlaybackFromBeat(currentBeatRef.current, undefined, { mix: nextMix });
      }
    },
    [startPlaybackFromBeat],
  );

  // 切换大师
  const handleSelectMaster = (nextMasterId: MasterId) => {
    stopPlayback();
    const profile = MASTER_PROFILES.find((m) => m.id === nextMasterId);
    if (!profile) return;
    const songs = MASTER_SONG_COLLECTIONS[nextMasterId];
    setMasterId(nextMasterId);
    setSelectedMasterSongId(songs[0].id);
    setSelectedLickId(profile.licks[0].id);
    setLoopRangeBars([1, songs[0].totalBars]);
    if (studyMode === 'classics') {
      setStudyMode('full-song');
    }
    onChangeTone(songs[0].recommendedToneId ?? profile.defaultToneId);
    onChangeTuning(profile.defaultTuningId);
  };

  // 切换大师名下的不同全谱
  const handleSelectMasterSong = (song: MasterFullSongStudy) => {
    stopPlayback();
    setSelectedMasterSongId(song.id);
    setLoopRangeBars([1, song.totalBars]);
    if (song.recommendedToneId) {
      onChangeTone(song.recommendedToneId);
    } else {
      onChangeTone(master.defaultToneId);
    }
  };

  // 切换公版名曲 1:1 全谱
  const handleSelectClassicSong = (song: MasterFullSongStudy) => {
    stopPlayback();
    setSelectedClassicId(song.id);
    setLoopRangeBars([1, song.totalBars]);
    onChangeTuning('standard');
    if (song.recommendedToneId) {
      onChangeTone(song.recommendedToneId);
    }
  };

  // 切换学习模式
  const handleSwitchStudyMode = (nextMode: StudyViewMode) => {
    stopPlayback();
    setStudyMode(nextMode);
    if (nextMode === 'classics') {
      setLoopRangeBars([1, activeClassicSong.totalBars]);
      onChangeTuning('standard');
      if (activeClassicSong.recommendedToneId) {
        onChangeTone(activeClassicSong.recommendedToneId);
      }
    } else if (nextMode === 'full-song') {
      setLoopRangeBars([1, activeMasterSong.totalBars]);
      onChangeTuning(master.defaultTuningId);
      onChangeTone(activeMasterSong.recommendedToneId ?? master.defaultToneId);
    } else {
      onChangeTuning(master.defaultTuningId);
      onChangeTone(lick.recommendedToneId ?? master.defaultToneId);
    }
  };

  // 切换单条乐句
  const handleSelectLick = (item: MasterLick) => {
    stopPlayback();
    setSelectedLickId(item.id);
    onChangeTone(item.recommendedToneId ?? master.defaultToneId);
  };

  // 调弦变更时安全停播避免旧排程错音
  const prevTuningIdRef = useRef(tuning.id);
  useEffect(() => {
    if (prevTuningIdRef.current !== tuning.id) {
      prevTuningIdRef.current = tuning.id;
      if (isPlayingRef.current || playState === 'paused') {
        stopPlayback();
      }
    }
  }, [tuning.id, playState, stopPlayback]);

  // 全局快捷键：Space 播放/暂停、Esc 停止复位、←/→ 上/下一小节
  useEffect(() => {
    if (shortcutsDisabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable ||
        target?.closest('[role="combobox"], [role="listbox"]')
      ) {
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        togglePlayPause();
        return;
      }

      if (e.key === 'Escape' && playState !== 'stopped') {
        e.preventDefault();
        stopPlayback();
        return;
      }

      if (activePiece.isFullSongMode && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        const bpb = activePiece.beatsPerBar;
        const curBar =
          currentBeatRef.current !== null
            ? Math.floor(currentBeatRef.current / bpb) + 1
            : loopRangeBars[0];
        const nextBar =
          e.key === 'ArrowLeft'
            ? Math.max(1, curBar - 1)
            : Math.min(activePiece.totalBars, curBar + 1);
        handleSeekToBar(nextBar);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    shortcutsDisabled,
    togglePlayPause,
    stopPlayback,
    playState,
    activePiece.isFullSongMode,
    activePiece.beatsPerBar,
    activePiece.totalBars,
    loopRangeBars,
    handleSeekToBar,
  ]);

  const recommendedTuningId =
    studyMode === 'classics' ? 'standard' : master.defaultTuningId;
  const recommendedTuning = getTuningById(recommendedTuningId);
  const isUsingRecommendedTuning = tuning.id === recommendedTuningId;

  // 当前播放进度元数据（用于悬浮控制条）
  const currentBarNum = useMemo(() => {
    if (currentBeat === null) return activePiece.isFullSongMode ? loopRangeBars[0] : 1;
    return Math.min(activePiece.totalBars, Math.floor(currentBeat / activePiece.beatsPerBar) + 1);
  }, [currentBeat, activePiece.beatsPerBar, activePiece.totalBars, activePiece.isFullSongMode, loopRangeBars]);

  const currentSectionLabel = useMemo(() => {
    if (!activePiece.isFullSongMode) return lick.positionLabel;
    const sec = activePiece.sections.find(
      (s) => currentBarNum >= s.startBar && currentBarNum <= s.endBar,
    );
    return sec?.label ?? `第 ${currentBarNum} 小节`;
  }, [activePiece, currentBarNum, lick.positionLabel]);

  const progressRatio = useMemo(() => {
    if (currentBeat === null) return 0;
    const bpb = activePiece.beatsPerBar;
    const startB = activePiece.isFullSongMode ? (loopRangeBars[0] - 1) * bpb : 0;
    const endB = activePiece.isFullSongMode ? loopRangeBars[1] * bpb : activePiece.totalBeats;
    const span = Math.max(1, endB - startB);
    return Math.max(0, Math.min(1, (currentBeat - startB) / span));
  }, [currentBeat, activePiece, loopRangeBars]);

  const isPlaying = playState === 'playing';
  const isPaused = playState === 'paused';

  return (
    <div className="space-y-6 pb-28">
      {/* 顶层三大实战板块总切换 + 八大师网格 */}
      <div className="studio-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl border border-white/[0.08] bg-[#0D0F15] p-1 text-xs gap-1">
            <button
              type="button"
              onClick={() => handleSwitchStudyMode('full-song')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition cursor-pointer ${
                studyMode === 'full-song'
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'text-[#9BA3B4] hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              大师实战全谱 ({masterSongs.length} 首)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchStudyMode('licks')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition cursor-pointer ${
                studyMode === 'licks'
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'text-[#9BA3B4] hover:text-white'
              }`}
            >
              <ListMusic className="h-3.5 w-3.5" />
              大师招牌乐句 ({master.licks.length} 条)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchStudyMode('classics')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition cursor-pointer ${
                studyMode === 'classics'
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'text-[#9BA3B4] hover:text-white'
              }`}
            >
              <Music2 className="h-3.5 w-3.5" />
              公版名曲 1:1 完整全谱 ({PUBLIC_DOMAIN_FULL_SONGS.length} 首)
            </button>
          </div>

          <div className="inline-flex items-center gap-2 text-[11px] text-[#8E96A8]">
            <Keyboard className="h-3.5 w-3.5 text-[#D9A05B]" />
            <span>
              <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono-num text-[10px] text-[#F5F3EE]">
                Space
              </kbd>{' '}
              播放/暂停 ·{' '}
              <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono-num text-[10px] text-[#F5F3EE]">
                Esc
              </kbd>{' '}
              停止 ·{' '}
              <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono-num text-[10px] text-[#F5F3EE]">
                ←/→
              </kbd>{' '}
              切换小节
            </span>
          </div>
        </div>

        {/* 公版名曲 1:1 完整吉他谱选择器 */}
        {studyMode === 'classics' ? (
          <div className="space-y-4 border-t border-white/[0.06] pt-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D9A05B]">
                  <Sparkles className="h-3.5 w-3.5" /> Public Domain 1:1 Masterpieces · 无版权经典逐音全谱
                </div>
                <h2 className="text-xl font-semibold text-[#F5F3EE]">
                  世界吉他名曲 1:1 完整交互谱库
                </h2>
                <p className="text-xs leading-relaxed text-[#A7B0C0]">
                  逐小节忠实还原原版旋律、低音对位与分解织体（涵盖 3/4 古典三连音、6/8 民谣分解、4/4 卡农变奏与巴洛克复调），支持点击任意品位单音试听、段落 A-B 循环与任意音色自由切换。
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0F1117] px-3.5 py-2.5 text-xs space-y-1 min-w-[210px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#8E96A8]">当前实响调性</span>
                  <span className="font-mono-num font-bold text-[#F5CE93]">
                    {soundingRootName}（{activeClassicSong.meterLabel ?? '4/4'}）
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#8E96A8]">推荐调弦</span>
                  <span className="font-medium text-[#E4E8F1]">Standard E</span>
                </div>
                {!isUsingRecommendedTuning && (
                  <button
                    type="button"
                    onClick={() => onChangeTuning('standard')}
                    className="mt-1 w-full rounded-lg bg-[#D9A05B]/18 border border-[#D9A05B]/45 py-1 text-center font-medium text-[#F7D39C] hover:bg-[#D9A05B]/28 transition cursor-pointer"
                  >
                    一键切回标准调弦 (E)
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2.5">
              {PUBLIC_DOMAIN_FULL_SONGS.map((song) => {
                const active = song.id === activeClassicSong.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleSelectClassicSong(song)}
                    className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#D9A05B]/80 bg-gradient-to-b from-[#D9A05B]/16 to-[#141720] shadow-lg shadow-black/30'
                        : 'border-white/[0.07] bg-[#12141A] hover:border-white/20 hover:bg-[#171A23]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono-num">
                      <span className="rounded bg-[#D9A05B]/18 px-1.5 py-0.5 font-semibold text-[#F5CE93]">
                        1:1 原版
                      </span>
                      <span className="text-[#8E96A8]">
                        {song.totalBars} 小节 · {song.difficulty}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-[#F5F3EE] leading-snug">
                      {song.title.split('（')[0]}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#D9A05B] truncate">
                      {song.composer}
                    </div>
                    <div className="mt-1.5 text-[11px] font-mono-num text-[#8E96A8]">
                      {song.bpm} BPM · {song.meterLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* 八大传奇吉他大师选择卡片（2×4 平衡网格） */
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 border-t border-white/[0.06] pt-4">
            {MASTER_PROFILES.map((profile) => {
              const active = profile.id === masterId;
              const songCount = MASTER_SONG_COLLECTIONS[profile.id].length;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => handleSelectMaster(profile.id)}
                  className={`group rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#D9A05B]/75 bg-gradient-to-b from-[#D9A05B]/16 to-[#141720] shadow-lg shadow-black/40'
                      : 'border-white/[0.07] bg-[#12141A] hover:border-white/20 hover:bg-[#171A23]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: profile.accentHex }}
                    />
                    <span className="font-mono-num text-[10px] uppercase tracking-wider text-[#8E96A8]">
                      {profile.defaultTuningId === 'eb-standard' ? 'E♭ 标准' : 'E 标准'} ·{' '}
                      {songCount} 全谱 · {profile.licks.length} 乐句
                    </span>
                  </div>
                  <div className="mt-2 text-base font-bold tracking-tight text-[#F5F3EE]">
                    {profile.name}
                  </div>
                  <div className="text-xs font-medium text-[#D9A05B]">{profile.chineseTitle}</div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#8E96A8] line-clamp-1">
                    {profile.signatureGear}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 大师总览 + 当前大师多曲全谱 / 6 条招牌乐句选择器 */}
      {studyMode !== 'classics' && (
        <div className="studio-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#D9A05B]">
                  Master Style Workshop · {master.eraTag}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#C4CCDA]">
                  经典配置：{master.signatureGear}
                </span>
              </div>
              <h2 className="text-2xl font-semibold text-[#F5F3EE]">
                {master.name} — {master.chineseTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#B2BAC9]">{master.philosophy}</p>
            </div>

            {/* 调弦提醒与一键切换 */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0F1117] p-3.5 text-xs space-y-2 min-w-[240px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8E96A8]">当前实响调性</span>
                <span className="font-mono-num font-bold text-[#F5CE93]">
                  {soundingRootName}（指型 {shapeRoot.displayName}）
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E96A8]">当前调弦</span>
                <span className="font-medium text-[#E4E8F1]">{tuning.name}</span>
              </div>
              {!isUsingRecommendedTuning ? (
                <button
                  type="button"
                  onClick={() => onChangeTuning(master.defaultTuningId)}
                  className="w-full rounded-lg bg-[#D9A05B]/18 border border-[#D9A05B]/45 px-3 py-1.5 text-center font-medium text-[#F7D39C] hover:bg-[#D9A05B]/28 transition cursor-pointer"
                >
                  切回大师原版：{recommendedTuning.name}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onChangeTuning(tuning.id === 'eb-standard' ? 'standard' : 'eb-standard')
                  }
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-center text-[#A8B0C0] hover:text-white transition cursor-pointer"
                >
                  {tuning.id === 'eb-standard'
                    ? '家里琴是标准 E？一键切至标准调弦跟练'
                    : '对比切换为降半音（E♭）调弦'}
                </button>
              )}
            </div>
          </div>

          {/* 全谱模式下：支持在大师 2 首完整实战全谱间切换 */}
          {studyMode === 'full-song' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 border-t border-white/[0.06] pt-4">
              {masterSongs.map((song, idx) => {
                const selected = song.id === activeMasterSong.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleSelectMasterSong(song)}
                    className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      selected
                        ? 'border-[#D9A05B]/75 bg-[#D9A05B]/12'
                        : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-num">
                      <span className="text-[#D9A05B] font-semibold">
                        FULL SOLO 0{idx + 1} · {song.difficulty}
                      </span>
                      <span className="text-[#8E96A8]">
                        {song.bpm} BPM · {song.totalBars} 小节 ·{' '}
                        {song.meterLabel ?? (song.feel === 'shuffle' ? 'Shuffle 摇摆' : '4/4 直拍')}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#F5F3EE]">{song.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#9BA3B4] truncate">
                      {song.inspiredBy}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 短句模式下：展示 6 条高辨识度含双音/Riff 招牌乐句切换卡片 */}
          {studyMode === 'licks' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 border-t border-white/[0.06] pt-4">
              {master.licks.map((item, idx) => {
                const selected = item.id === lick.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectLick(item)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      selected
                        ? 'border-[#D9A05B]/75 bg-[#D9A05B]/12'
                        : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-num text-[#D9A05B]">
                        LICK 0{idx + 1}
                        {item.referenceTag ? ` · ${item.referenceTag}` : ''}
                      </span>
                      <span className="font-mono-num text-[#8E96A8] shrink-0">
                        {item.bpm} BPM · {item.feel === 'shuffle' ? 'Shuffle' : 'Straight'}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#F5F3EE]">{item.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#8E96A8] truncate">
                      {item.positionLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 特殊非均匀调弦提醒（如 Drop D / Open G / DADGAD） */}
      {!isUniformTuning && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9A05B]/40 bg-[#D9A05B]/10 px-4 py-2.5 text-xs text-[#F7D7A3]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#D9A05B]" />
            <span>
              当前顶栏为特殊非均匀调弦（{tuning.name}），为防伴奏移调错音已保持标准调性和声；建议切回{' '}
              <strong>{recommendedTuning.name}</strong> 以获得精确指法与实响。
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChangeTuning(recommendedTuningId)}
            className="rounded-lg bg-[#D9A05B] px-3 py-1 font-semibold text-[#0B0C0F] hover:bg-[#E5B06D] cursor-pointer shrink-0"
          >
            切回 {recommendedTuning.name}
          </button>
        </div>
      )}

      {/* 主演奏舞台：实时同步指板 + 多行完整六线谱 / 短句六线谱 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[#F5F3EE]">{activePiece.title}</h3>
              {activePiece.isFullSongMode && (
                <span className="rounded-md border border-[#D9A05B]/35 bg-[#D9A05B]/12 px-2 py-0.5 text-[11px] font-medium text-[#F5CE93]">
                  {activeFullSong.meterLabel ??
                    (activeFullSong.feel === 'shuffle' ? 'Shuffle 摇摆' : '4/4 直拍')}
                </span>
              )}
            </div>
            <div className="text-xs text-[#8E96A8] mt-0.5">{activePiece.subtitle}</div>
          </div>

          {/* 快捷顶部播放/暂停状态提示（主控与底部悬浮播放条完全同步） */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePlayPause}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                isPlaying
                  ? 'bg-[#C9544D] text-white hover:bg-[#B2443E]'
                  : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" /> 暂停（Space）
                </>
              ) : isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" /> 继续演奏（第 {currentBarNum} 小节）
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {activePiece.isFullSongMode
                    ? `演奏全谱 (${loopRangeBars[0]}–${loopRangeBars[1]} 小节)`
                    : '演奏乐句与伴奏'}
                </>
              )}
            </button>
            {playState !== 'stopped' && (
              <button
                type="button"
                onClick={stopPlayback}
                title="停止并回到起点 (Esc)"
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#C4CCDA] hover:border-[#D9A05B]/50 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 复位
              </button>
            )}
          </div>
        </div>

        {/* 互动指板实时同步（支持同拍双音/和弦多点脉冲高亮） */}
        <Fretboard
          tuning={tuning}
          maxFret={22}
          markers={fretboardMarkers}
          activeCellKeys={activeCellKeys}
          highlightFretRange={fretSpan}
        />

        {/* 乐谱主体：完整多行六线谱 OR 2 小节单句六线谱 */}
        {activePiece.isFullSongMode ? (
          <FullSongTablature
            song={activeFullSong}
            tuning={tuning}
            tuningShiftSemitones={tuningShift}
            currentBeat={currentBeat}
            activeNoteIndices={activeNoteIndices}
            loopRangeBars={loopRangeBars}
            onChangeLoopBars={handleChangeLoopBars}
            onSoloRowPlay={handleSoloRowPlay}
            onSeekToBar={handleSeekToBar}
            onNoteClick={handlePreviewSingleNote}
          />
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-medium text-[#E7EBF3]">
                动态同步六线谱 — {lick.title}
                <span className="ml-2 text-[#8E96A8]">({lick.subtitle})</span>
              </div>
              <div className="text-[#8E96A8]">点击谱面上任意品位数字可单音慢听该推弦/双音/颤音技法</div>
            </div>

            <InteractiveTablature
              notes={lick.notes}
              backingChords={lick.backingChords}
              totalBeats={lick.totalBeats}
              tuning={tuning}
              tuningShiftSemitones={tuningShift}
              currentBeat={currentBeat}
              activeNoteIndices={activeNoteIndices}
              onNoteClick={handlePreviewSingleNote}
            />
          </div>
        )}

        {/* 曲谱/乐句乐理精解 */}
        <div className="rounded-xl border border-[#D9A05B]/25 bg-[#D9A05B]/[0.06] p-4 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4CE97]">
              <Flame className="h-3.5 w-3.5" /> 曲式结构与和弦内音精解
            </div>
            <p className="text-sm leading-relaxed text-[#DDE2EC]">{activePiece.breakdown}</p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToScale(soundingRootOption.id, activePiece.scaleId)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9A05B]/45 bg-[#D9A05B]/14 px-3.5 py-2 text-xs font-semibold text-[#F8D6A1] hover:bg-[#D9A05B]/25 transition cursor-pointer shrink-0"
          >
            在音阶工坊深入练习 {soundingRootName} {pieceScale.name}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 真实代表名曲精准乐理档案 */}
      <div className="studio-card rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
            <BookOpen className="h-4 w-4 text-[#D9A05B]" />
            {studyMode === 'classics'
              ? `${activeClassicSong.title.split('（')[0]} 作品档案与演奏要点`
              : `${master.name} 真实代表名曲乐理对照档案`}
          </div>
          <span className="text-xs text-[#8E96A8]">
            精准记录原曲调性、调弦、拍速与核心和声进行，方便对照原版唱片跟弹
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {activeFullSong.iconicTracks.map((tr) => (
            <div
              key={tr.songTitle}
              className="rounded-xl border border-white/[0.07] bg-[#0F1117] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-base font-bold text-[#F5F3EE]">
                  {tr.songTitle}
                  <span className="font-mono-num ml-2 text-xs font-normal text-[#8E96A8]">
                    ({tr.year})
                  </span>
                </div>
                <span className="font-mono-num rounded-md bg-[#D9A05B]/16 px-2 py-0.5 text-[11px] font-semibold text-[#F4CE97]">
                  {tr.bpmAndMeter}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-white/[0.025] px-2.5 py-1.5">
                  <span className="text-[#7D8596]">原曲调性：</span>
                  <span className="text-[#E6EBF3] font-medium">{tr.originalKey}</span>
                </div>
                <div className="rounded-lg bg-white/[0.025] px-2.5 py-1.5">
                  <span className="text-[#7D8596]">原曲调弦：</span>
                  <span className="text-[#E6EBF3] font-medium">{tr.tuning}</span>
                </div>
              </div>

              <div className="rounded-lg border border-white/[0.06] bg-[#141720] px-3 py-2 text-xs">
                <span className="text-[#8E96A8]">核心和声：</span>
                <span className="font-mono-num font-semibold text-[#F5CE93]">
                  {tr.coreProgression}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#A7B0C0]">{tr.leadTheoryNote}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 大师核心音阶体系 + 招牌演奏技法双栏百科（大师模式下展示） */}
      {studyMode !== 'classics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="studio-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
              <SlidersHorizontal className="h-4 w-4 text-[#D9A05B]" />
              {master.name} 核心音阶体系
            </div>
            <div className="space-y-2.5">
              {master.coreScales.map((cs) => (
                <div
                  key={cs.scaleId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0F1117] p-3.5"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[#F5F3EE]">{cs.label}</div>
                    <div className="text-xs leading-relaxed text-[#929AA9]">{cs.reason}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToScale(soundingRootOption.id, cs.scaleId)}
                    className="shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#E5C18A] hover:border-[#D9A05B]/50 cursor-pointer"
                  >
                    练此音阶
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="studio-card rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
              <Guitar className="h-4 w-4 text-[#D9A05B]" />
              标志性灵魂技法拆解
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {master.signatureTechniques.map((tech) => (
                <div
                  key={tech.name}
                  className="rounded-xl border border-white/[0.06] bg-[#0F1117] p-3.5 space-y-1"
                >
                  <div className="text-xs font-semibold text-[#F4CE97]">{tech.name}</div>
                  <p className="text-xs leading-relaxed text-[#9DA5B5]">{tech.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 底部独立悬浮播放控制台（滚屏查看任何段落时随时暂停、续播、变速、切换混音） */}
      <div
        role="region"
        aria-label="悬浮播放控制台"
        className="fixed bottom-4 left-1/2 z-40 w-[min(96vw,960px)] -translate-x-1/2 rounded-2xl border border-[#D9A05B]/40 bg-[#10131C]/95 px-3.5 py-2.5 shadow-2xl shadow-black/80 backdrop-blur-xl"
      >
        {/* 极细进度条（点击可快速定位至任意小节） */}
        <div
          className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08] cursor-pointer"
          title="点击进度条快速跳转位置"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const bpb = activePiece.beatsPerBar;
            const startB = activePiece.isFullSongMode ? (loopRangeBars[0] - 1) * bpb : 0;
            const endB = activePiece.isFullSongMode ? loopRangeBars[1] * bpb : activePiece.totalBeats;
            const targetBeat = startB + ratio * (endB - startB);
            const snappedBeat = Math.floor(targetBeat);
            startPlaybackFromBeat(snappedBeat);
          }}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D9A05B] to-[#F7D7A3] transition-[width] duration-75"
            style={{ width: `${Math.round(progressRatio * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* 左：播放/暂停 + 复位 + 当前曲目与小节状态 */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? '暂停播放' : isPaused ? '继续播放' : '开始播放'}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer shrink-0 ${
                isPlaying
                  ? 'bg-[#C9544D] text-white hover:bg-[#B2443E]'
                  : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" /> 暂停
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" /> {isPaused ? '继续' : '播放'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={stopPlayback}
              disabled={playState === 'stopped'}
              title="停止并复位到区间起点 (Esc)"
              aria-label="停止并复位"
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-[#B8C0CF] transition hover:border-[#D9A05B]/50 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <div className="min-w-0 pl-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5F3EE]">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    isPlaying
                      ? 'bg-[#4E9A7E] animate-pulse'
                      : isPaused
                        ? 'bg-[#D9A05B]'
                        : 'bg-white/25'
                  }`}
                />
                <span className="truncate max-w-[180px] sm:max-w-[240px]">
                  {activePiece.title.split('（')[0]}
                </span>
              </div>
              <div className="font-mono-num text-[11px] text-[#9BA3B4] truncate max-w-[210px] sm:max-w-[270px]">
                第 {currentBarNum}/{activePiece.totalBars} 小节 · {currentSectionLabel}
              </div>
            </div>
          </div>

          {/* 右：变速 + 三轨混音 + 循环 */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B0D13] p-0.5">
              {([0.5, 0.75, 1] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => handleChangeSpeed(ratio)}
                  className={`font-mono-num rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    speedRatio === ratio
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'text-[#9BA3B4] hover:text-[#F5F3EE]'
                  }`}
                >
                  {Math.round(ratio * 100)}%
                  <span className="hidden md:inline"> ({Math.round(activePiece.bpm * ratio)})</span>
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B0D13] p-0.5">
              {(
                [
                  { id: 'full', label: '完整', icon: Headphones },
                  { id: 'solo-only', label: '独奏', icon: Guitar },
                  { id: 'backing-only', label: '伴奏', icon: Disc3 },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleChangeMix(m.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                      mixMode === m.id
                        ? 'bg-white/14 text-[#F5F3EE]'
                        : 'text-[#8E96A8] hover:text-[#F5F3EE]'
                    }`}
                  >
                    <Icon className="h-3 w-3" /> {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setLoopEnabled((v) => !v)}
              title="开关区间循环"
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                loopEnabled
                  ? 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F4CE97]'
                  : 'border-white/[0.08] text-[#8E96A8] hover:text-white'
              }`}
            >
              <Repeat className="h-3 w-3" /> 循环
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
