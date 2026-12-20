/**
 * 八大传奇吉他大师风格工坊（Slash / SRV / B.B. King / Gary Moore / Hendrix / Clapton / Mayer / Gilmour）
 *
 * 设计说明：
 * 1. 每位大师同时提供两大深度实战维度：
 *    - 「完整实战全谱 (12–16 小节)」：Guitar Pro 风格 4 小节一行多行完整六线谱，支持 A/B/C/D 分段 A-B 循环、
 *      点击任意小节跳播、全曲鼓贝斯和弦伴奏，并附真实代表名曲的精确调性/调弦/和声进行档案。
 *    - 「经典乐句拆解 (4 条招牌短句)」：聚焦 2 小节高频核心动机，逐音慢速精雕推弦、滑音与颤音细节。
 * 2. 支持 50% / 75% / 100% 变速、三轨混音（完整示范 / 纯独奏 / 纯伴奏即兴），以及标准/降半音调弦自动实响移调。
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Disc3,
  Flame,
  Guitar,
  Headphones,
  ListMusic,
  Play,
  Repeat,
  SlidersHorizontal,
  Square,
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
import { MASTER_FULL_SONGS } from '../../data/master-songs';
import {
  type BackingBarChord,
  type LickNote,
  MASTER_PROFILES,
  type MasterId,
  type MasterLick,
} from '../../data/master-styles';

type MixMode = 'full' | 'solo-only' | 'backing-only';
type StudyViewMode = 'full-song' | 'licks';

interface MasterStylesViewProps {
  tuning: TuningPreset;
  onChangeTuning: (tuningId: string) => void;
  onChangeTone: (toneId: GuitarToneId) => void;
  onJumpToScale: (rootId: string, scaleId: string) => void;
}

export const MasterStylesView: React.FC<MasterStylesViewProps> = ({
  tuning,
  onChangeTuning,
  onChangeTone,
  onJumpToScale,
}) => {
  const [masterId, setMasterId] = useState<MasterId>('slash');
  const [studyMode, setStudyMode] = useState<StudyViewMode>('full-song');
  const [selectedLickId, setSelectedLickId] = useState<string>(MASTER_PROFILES[0].licks[0].id);
  const [loopRangeBars, setLoopRangeBars] = useState<[number, number]>([
    1,
    MASTER_FULL_SONGS.slash.totalBars,
  ]);
  const [speedRatio, setSpeedRatio] = useState<0.5 | 0.75 | 1>(1);
  const [mixMode, setMixMode] = useState<MixMode>('full');
  const [loopEnabled, setLoopEnabled] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeat, setCurrentBeat] = useState<number | null>(null);
  const [activeNoteIndex, setActiveNoteIndex] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const scheduleTimerRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(false);

  const master = useMemo(
    () => MASTER_PROFILES.find((m) => m.id === masterId) ?? MASTER_PROFILES[0],
    [masterId],
  );

  const fullSong = useMemo(() => MASTER_FULL_SONGS[masterId], [masterId]);

  const lick = useMemo<MasterLick>(
    () => master.licks.find((l) => l.id === selectedLickId) ?? master.licks[0],
    [master, selectedLickId],
  );

  // 当前统一活动乐谱源（完整曲谱或单条短乐句）
  const activePiece = useMemo(() => {
    if (studyMode === 'full-song') {
      return {
        title: fullSong.title,
        subtitle: fullSong.inspiredBy,
        shapeRootId: fullSong.shapeRootId,
        scaleId: fullSong.scaleId,
        bpm: fullSong.bpm,
        totalBeats: fullSong.totalBeats,
        feel: fullSong.feel,
        backingChords: fullSong.backingChords,
        notes: fullSong.notes,
        breakdown: fullSong.overview,
      };
    }
    return {
      title: lick.title,
      subtitle: lick.subtitle,
      shapeRootId: lick.shapeRootId,
      scaleId: lick.scaleId,
      bpm: lick.bpm,
      totalBeats: lick.totalBeats,
      feel: lick.feel,
      backingChords: lick.backingChords,
      notes: lick.notes,
      breakdown: lick.theoryBreakdown,
    };
  }, [studyMode, fullSong, lick]);

  // 相对标准调弦 E2(40) 的半音偏移量，确保 Eb Standard 与 Standard E 下实响与伴奏严格同步
  const tuningShift = useMemo(() => tuning.openMidisHighToLow[5] - 40, [tuning]);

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

  // 计算当前可视把位区间（全谱模式下按当前 A-B 循环区间动态聚焦把位，读谱更清晰！）
  const visibleNotesForSpan = useMemo(() => {
    if (studyMode === 'licks') return activePiece.notes;
    const startB = (loopRangeBars[0] - 1) * 4;
    const endB = loopRangeBars[1] * 4;
    const subset = activePiece.notes.filter((n) => n.beat >= startB && n.beat < endB);
    return subset.length > 0 ? subset : activePiece.notes;
  }, [studyMode, activePiece.notes, loopRangeBars]);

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

  const activeCellKey = useMemo(() => {
    if (activeNoteIndex === null) return null;
    const note = activePiece.notes[activeNoteIndex];
    return note ? `${note.stringNumber}-${note.fret}` : null;
  }, [activeNoteIndex, activePiece.notes]);

  const stopPlayback = useCallback(() => {
    isPlayingRef.current = false;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (scheduleTimerRef.current !== null) {
      window.clearTimeout(scheduleTimerRef.current);
      scheduleTimerRef.current = null;
    }
    setIsPlaying(false);
    setCurrentBeat(null);
    setActiveNoteIndex(null);
    guitarAudio.stopAll();
  }, []);

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  // 切换大师：自动切换标志音色、默认调弦、首条乐句并重置全曲循环区间
  const handleSelectMaster = (nextMasterId: MasterId) => {
    stopPlayback();
    const profile = MASTER_PROFILES.find((m) => m.id === nextMasterId);
    if (!profile) return;
    setMasterId(nextMasterId);
    setSelectedLickId(profile.licks[0].id);
    setLoopRangeBars([1, MASTER_FULL_SONGS[nextMasterId].totalBars]);
    onChangeTone(profile.defaultToneId);
    onChangeTuning(profile.defaultTuningId);
  };

  useEffect(() => {
    if (isPlayingRef.current) {
      stopPlayback();
    }
  }, [selectedLickId, studyMode, tuning.id, speedRatio, mixMode, stopPlayback]);

  // 点击六线谱任意品位单音慢听
  const handlePreviewSingleNote = useCallback(
    (note: LickNote, index: number) => {
      const midi = getFretMidi(tuning, note.stringNumber, note.fret);
      const secPerBeat = 60 / (activePiece.bpm * speedRatio);
      guitarAudio.playGuitarNote({
        midi,
        duration: Math.max(0.45, note.durationBeats * secPerBeat * 1.15),
        velocity: 0.92,
        tone: master.defaultToneId,
        articulation: note.articulation,
        bendSemitones: note.bendSemitones,
        slideFromSemitones: note.slideFromSemitones,
        vibrato: note.vibrato,
      });
      setActiveNoteIndex(index);
      window.setTimeout(() => {
        setActiveNoteIndex((prev) => (prev === index ? null : prev));
      }, 650);
    },
    [tuning, activePiece.bpm, speedRatio, master.defaultToneId],
  );

  /**
   * 精准按拍区间 [segStartBeat, segEndBeat) 排程主音与鼓贝斯伴奏（支持全曲、段落 A-B 循环与任意小节跳播）
   */
  const scheduleSegment = useCallback(
    (segStartAudioTime: number, segStartBeat: number, segEndBeat: number, loopStartBeat: number) => {
      const effectiveBpm = activePiece.bpm * speedRatio;
      const secPerBeat = 60 / effectiveBpm;
      const segBeats = Math.max(1, segEndBeat - segStartBeat);
      const segDurationSec = segBeats * secPerBeat;

      // 1. 排程大师主音轨道
      if (mixMode !== 'backing-only') {
        for (const note of activePiece.notes) {
          if (note.beat < segStartBeat - 0.001 || note.beat >= segEndBeat) continue;
          const midi = getFretMidi(tuning, note.stringNumber, note.fret);
          const when = segStartAudioTime + (note.beat - segStartBeat) * secPerBeat;
          const dur = Math.max(0.16, note.durationBeats * secPerBeat * 0.96);
          guitarAudio.playGuitarNote({
            midi,
            when,
            duration: dur,
            velocity: 0.9,
            tone: master.defaultToneId,
            articulation: note.articulation,
            bendSemitones: note.bendSemitones,
            slideFromSemitones: note.slideFromSemitones,
            vibrato: note.vibrato,
          });
        }
      }

      // 2. 排程鼓组 + 真实电贝斯 + 和弦扫弦伴奏
      if (mixMode !== 'solo-only') {
        const firstIntBeat = Math.floor(segStartBeat);
        const lastIntBeat = Math.ceil(segEndBeat);
        for (let b = firstIntBeat; b < lastIntBeat; b++) {
          const beatTime = segStartAudioTime + (b - segStartBeat) * secPerBeat;
          const beatInBar = b % 4;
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

        let chordCursor = 0;
        for (const chord of activePiece.backingChords as readonly BackingBarChord[]) {
          const chordStartBeat = chordCursor;
          const chordEndBeat = chordCursor + chord.beats;
          chordCursor = chordEndBeat;

          if (chordEndBeat <= segStartBeat || chordStartBeat >= segEndBeat) continue;

          const overlapStart = Math.max(segStartBeat, chordStartBeat);
          const overlapEnd = Math.min(segEndBeat, chordEndBeat);
          const actualPc = mod12(chord.rootPcStandard + tuningShift);
          const bassRootMidi = 36 + (actualPc >= 8 ? actualPc - 12 : actualPc);
          const chordAudioStart = segStartAudioTime + (overlapStart - segStartBeat) * secPerBeat;
          const overlapBeats = overlapEnd - overlapStart;

          const voicings = generateVerifiedVoicings(tuning, actualPc, chord.quality);
          const compMidis = voicings[0]?.midis ?? [48 + actualPc, 52 + actualPc, 55 + actualPc];
          guitarAudio.strumChord(compMidis, {
            when: chordAudioStart,
            duration: overlapBeats * secPerBeat * 0.92,
            velocity: mixMode === 'backing-only' ? 0.44 : 0.25,
            tone: 'clean',
            spreadSec: 0.016,
          });

          for (let sub = 0; sub < overlapBeats; sub++) {
            const bt = chordAudioStart + sub * secPerBeat;
            const bassMidi = sub % 2 === 1 && overlapBeats >= 2 ? bassRootMidi + 7 : bassRootMidi;
            guitarAudio.playBassNote(bassMidi, bt, secPerBeat * 0.85, 0.72);
            if (activePiece.feel === 'shuffle') {
              guitarAudio.playBassNote(
                bassRootMidi + (sub % 2 === 0 ? 4 : 7),
                bt + secPerBeat * (2 / 3),
                secPerBeat * 0.3,
                0.46,
              );
            }
          }
        }
      }

      // 3. 实时推进多行六线谱游标与指板脉冲
      const animate = () => {
        if (!isPlayingRef.current) return;
        const elapsed = guitarAudio.getCurrentTime() - segStartAudioTime;
        const beatNow = segStartBeat + elapsed / secPerBeat;

        if (beatNow >= segStartBeat && beatNow <= segEndBeat) {
          setCurrentBeat(beatNow);
          let foundIdx: number | null = null;
          for (let i = 0; i < activePiece.notes.length; i++) {
            const n = activePiece.notes[i];
            if (beatNow >= n.beat - 0.04 && beatNow < n.beat + n.durationBeats) {
              foundIdx = i;
              break;
            }
          }
          setActiveNoteIndex(foundIdx);
        }

        if (elapsed < segDurationSec) {
          rafRef.current = window.requestAnimationFrame(animate);
        }
      };

      rafRef.current = window.requestAnimationFrame(animate);

      // 段落结束：循环或停止
      scheduleTimerRef.current = window.setTimeout(() => {
        if (!isPlayingRef.current) return;
        if (loopEnabled) {
          scheduleSegment(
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
    [activePiece, speedRatio, mixMode, tuning, master.defaultToneId, tuningShift, loopEnabled, stopPlayback],
  );

  const startPlaybackFromBeat = useCallback(
    (customStartBeat?: number) => {
      stopPlayback();
      const ctx = guitarAudio.ensureContext();
      guitarAudio.preloadCorePacks();
      isPlayingRef.current = true;
      setIsPlaying(true);

      const loopStartBeat = studyMode === 'full-song' ? (loopRangeBars[0] - 1) * 4 : 0;
      const loopEndBeat =
        studyMode === 'full-song' ? loopRangeBars[1] * 4 : activePiece.totalBeats;
      const startBeat =
        customStartBeat !== undefined && customStartBeat < loopEndBeat
          ? customStartBeat
          : loopStartBeat;

      scheduleSegment(ctx.currentTime + 0.08, startBeat, loopEndBeat, loopStartBeat);
    },
    [stopPlayback, studyMode, loopRangeBars, activePiece.totalBeats, scheduleSegment],
  );

  const handleSeekToBar = useCallback(
    (barNumber: number) => {
      const targetBeat = (barNumber - 1) * 4;
      // 若点击的小节位于当前循环范围外，自动扩展到全曲并从该小节起播
      if (barNumber < loopRangeBars[0] || barNumber > loopRangeBars[1]) {
        setLoopRangeBars([1, fullSong.totalBars]);
        stopPlayback();
        const ctx = guitarAudio.ensureContext();
        isPlayingRef.current = true;
        setIsPlaying(true);
        scheduleSegment(ctx.currentTime + 0.08, targetBeat, fullSong.totalBeats, 0);
        return;
      }
      startPlaybackFromBeat(targetBeat);
    },
    [loopRangeBars, fullSong.totalBars, fullSong.totalBeats, stopPlayback, scheduleSegment, startPlaybackFromBeat],
  );

  const handleChangeLoopBars = useCallback(
    (range: [number, number]) => {
      stopPlayback();
      setLoopRangeBars(range);
    },
    [stopPlayback],
  );

  const recommendedTuning = getTuningById(master.defaultTuningId);
  const isUsingRecommendedTuning = tuning.id === master.defaultTuningId;

  return (
    <div className="space-y-6">
      {/* 八大传奇吉他大师选择卡片（2×4 平衡网格） */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {MASTER_PROFILES.map((profile) => {
          const active = profile.id === masterId;
          return (
            <button
              key={profile.id}
              type="button"
              onClick={() => handleSelectMaster(profile.id)}
              className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer ${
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
                  {MASTER_FULL_SONGS[profile.id].totalBars}小节全谱
                </span>
              </div>
              <div className="mt-2.5 text-lg font-bold tracking-tight text-[#F5F3EE]">
                {profile.name}
              </div>
              <div className="text-xs font-medium text-[#D9A05B]">{profile.chineseTitle}</div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#8E96A8] line-clamp-2">
                {profile.signatureGear}
              </p>
            </button>
          );
        })}
      </div>

      {/* 大师总览 + 完整全谱 / 经典短句双模式切换 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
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
                className="w-full rounded-lg bg-[#D9A05B]/18 border border-[#D9A05B]/45 py-1.5 text-center font-medium text-[#F7D39C] hover:bg-[#D9A05B]/28 transition cursor-pointer"
              >
                切回大师原版：{recommendedTuning.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onChangeTuning(tuning.id === 'eb-standard' ? 'standard' : 'eb-standard')
                }
                className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-1.5 text-center text-[#A8B0C0] hover:text-white transition cursor-pointer"
              >
                {tuning.id === 'eb-standard'
                  ? '家里琴是标准 E？一键切至标准调弦跟练'
                  : '对比切换为降半音（E♭）调弦'}
              </button>
            )}
          </div>
        </div>

        {/* 核心双模式切换：完整实战全谱 (12-16小节) vs 经典招牌乐句拆解 (4条) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0D0F15] p-1 text-xs">
            <button
              type="button"
              onClick={() => setStudyMode('full-song')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold transition cursor-pointer ${
                studyMode === 'full-song'
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'text-[#9BA3B4] hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              完整实战全谱 ({fullSong.totalBars} 小节多行六线谱)
            </button>
            <button
              type="button"
              onClick={() => setStudyMode('licks')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold transition cursor-pointer ${
                studyMode === 'licks'
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'text-[#9BA3B4] hover:text-white'
              }`}
            >
              <ListMusic className="h-3.5 w-3.5" />
              经典招牌乐句精拆 ({master.licks.length} 条)
            </button>
          </div>

          {studyMode === 'full-song' && (
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-md border border-[#D9A05B]/35 bg-[#D9A05B]/12 px-2.5 py-1 font-medium text-[#F5CE93]">
                难度：{fullSong.difficulty}
              </span>
              <span className="font-mono-num text-[#9BA3B4]">
                {fullSong.bpm} BPM · {fullSong.totalBars} 小节 ·{' '}
                {fullSong.feel === 'shuffle' ? 'Shuffle 摇摆' : '4/4 直拍'}
              </span>
            </div>
          )}
        </div>

        {/* 短句模式下展示 4 条乐句切换卡片 */}
        {studyMode === 'licks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {master.licks.map((item, idx) => {
              const selected = item.id === lick.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedLickId(item.id)}
                  className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                    selected
                      ? 'border-[#D9A05B]/75 bg-[#D9A05B]/12'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-num text-[#D9A05B]">LICK 0{idx + 1}</span>
                    <span className="font-mono-num text-[#8E96A8]">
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

      {/* 主演奏舞台：播放控制台 + 实时同步指板 + 多行完整六线谱 / 短句六线谱 */}
      <div className="studio-card rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => (isPlaying ? stopPlayback() : startPlaybackFromBeat())}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                isPlaying
                  ? 'bg-[#C9544D] text-white hover:bg-[#B2443E]'
                  : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" /> 停止播放
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {studyMode === 'full-song'
                    ? `演奏全谱 (${loopRangeBars[0]}–${loopRangeBars[1]} 小节)`
                    : '演奏乐句与伴奏'}
                </>
              )}
            </button>

            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1 text-xs">
              {([0.5, 0.75, 1] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setSpeedRatio(ratio)}
                  className={`font-mono-num rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                    speedRatio === ratio
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'text-[#9BA3B4] hover:text-[#F5F3EE]'
                  }`}
                >
                  {Math.round(ratio * 100)}% ({Math.round(activePiece.bpm * ratio)})
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1">
              {(
                [
                  { id: 'full', label: '完整示范', icon: Headphones },
                  { id: 'solo-only', label: '纯独奏拆解', icon: Guitar },
                  { id: 'backing-only', label: '纯伴奏即兴', icon: Disc3 },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMixMode(m.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition cursor-pointer ${
                      mixMode === m.id
                        ? 'bg-white/14 text-[#F5F3EE]'
                        : 'text-[#8E96A8] hover:text-[#F5F3EE]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setLoopEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-medium transition cursor-pointer ${
                loopEnabled
                  ? 'border-[#D9A05B]/45 bg-[#D9A05B]/15 text-[#F4CE97]'
                  : 'border-white/[0.08] text-[#8E96A8]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" /> 循环
            </button>
          </div>
        </div>

        {/* 互动指板实时同步 */}
        <Fretboard
          tuning={tuning}
          maxFret={22}
          markers={fretboardMarkers}
          activeCellKey={activeCellKey}
          highlightFretRange={fretSpan}
        />

        {/* 乐谱主体：完整 12-16 小节多行六线谱 OR 2 小节单句六线谱 */}
        {studyMode === 'full-song' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#F5F3EE]">{fullSong.title}</h3>
                <div className="text-xs text-[#8E96A8]">
                  {fullSong.englishTitle} · {fullSong.inspiredBy}
                </div>
              </div>
            </div>

            <FullSongTablature
              song={fullSong}
              tuning={tuning}
              tuningShiftSemitones={tuningShift}
              currentBeat={currentBeat}
              activeNoteIndex={activeNoteIndex}
              loopRangeBars={loopRangeBars}
              onChangeLoopBars={handleChangeLoopBars}
              onSeekToBar={handleSeekToBar}
              onNoteClick={handlePreviewSingleNote}
            />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-medium text-[#E7EBF3]">
                动态同步六线谱 — {lick.title}
                <span className="ml-2 text-[#8E96A8]">({lick.subtitle})</span>
              </div>
              <div className="text-[#8E96A8]">点击谱面上任意品位数字可单音慢听该推弦/颤音技法</div>
            </div>

            <InteractiveTablature
              notes={lick.notes}
              backingChords={lick.backingChords}
              totalBeats={lick.totalBeats}
              tuning={tuning}
              tuningShiftSemitones={tuningShift}
              currentBeat={currentBeat}
              activeNoteIndex={activeNoteIndex}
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

      {/* 真实代表名曲精准乐理档案（原曲调性 / 调弦 / BPM / 真实核心和声进行） */}
      <div className="studio-card rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
            <BookOpen className="h-4 w-4 text-[#D9A05B]" />
            {master.name} 真实代表名曲乐理对照档案
          </div>
          <span className="text-xs text-[#8E96A8]">
            精准还原原曲实录调性、调弦、拍速与核心和弦进行，助你直接扒带跟弹原版唱片
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {fullSong.iconicTracks.map((tr) => (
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

      {/* 大师核心音阶体系 + 招牌演奏技法双栏百科 */}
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
    </div>
  );
};
