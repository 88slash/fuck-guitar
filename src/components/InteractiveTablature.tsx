/**
 * 互动式专业吉他六线谱（SVG TAB）组件
 *
 * 设计说明：
 * 1. 按时间轴等比排布 6 条琴弦（1 弦高音在顶，6 弦低音在底）、小节线、伴奏和弦标记、
 *    推弦弯曲箭头（1/4、1/2、Full、1.5）、滑音斜线、击勾弦标记（H/P）、扫击（Rake）与颤音波浪。
 * 2. 播放时实时同步推进垂直游标，点击六线谱中任意音符即可单独慢听该音及其推弦/颤音技法。
 */

import React, { useMemo } from 'react';
import type { BackingBarChord, LickNote } from '../data/master-styles';
import {
  FLAT_DISPLAY_NAMES,
  midiToNoteName,
  mod12,
  SHARP_DISPLAY_NAMES,
} from '../core/music-theory';
import type { TuningPreset } from '../core/tunings';

interface InteractiveTablatureProps {
  notes: readonly LickNote[];
  backingChords: readonly BackingBarChord[];
  totalBeats: number;
  beatsPerBar?: number;
  tuning: TuningPreset;
  /** 标准调弦到当前调弦的整体半音偏移（用于准确标出实响和弦名） */
  tuningShiftSemitones: number;
  /** 当前播放进度拍数（null 表示未播放） */
  currentBeat: number | null;
  /** 当前高亮音符索引（单音兼容） */
  activeNoteIndex?: number | null;
  /** 同拍双音/多音高亮索引集合 */
  activeNoteIndices?: readonly number[] | ReadonlySet<number> | null;
  /** 点击单个音符进行慢速单音试听 */
  onNoteClick: (note: LickNote, index: number) => void;
}

const QUALITY_SHORT: Record<string, string> = {
  maj: '',
  min: 'm',
  dim: '°',
  aug: '+',
  maj7: 'maj7',
  min7: 'm7',
  dom7: '7',
  m7b5: 'm7♭5',
  dim7: '°7',
  mMaj7: 'm(maj7)',
  dom9: '9',
};

function formatBendLabel(semitones?: number): string {
  if (!semitones) return '';
  if (semitones <= 0.5) return '1/4';
  if (semitones === 1) return '1/2';
  if (semitones === 2) return 'Full';
  if (semitones >= 3) return '1.5';
  return `+${semitones}`;
}

export const InteractiveTablature: React.FC<InteractiveTablatureProps> = React.memo(
  function InteractiveTablature({
    notes,
    backingChords,
    totalBeats,
    beatsPerBar = 4,
    tuning,
    tuningShiftSemitones,
    currentBeat,
    activeNoteIndex = null,
    activeNoteIndices = null,
    onNoteClick,
  }) {
    const viewWidth = 1080;
    const viewHeight = 222;
    const leftMargin = 54;
    const rightMargin = 32;
    const trackWidth = viewWidth - leftMargin - rightMargin;
    const topStringY = 74;
    const stringGap = 22;
    const bottomStringY = topStringY + stringGap * 5;

    const beatToX = (beat: number): number =>
      leftMargin + (beat / Math.max(1, totalBeats)) * trackWidth;

    const stringToY = (stringNumber: number): number =>
      topStringY + (stringNumber - 1) * stringGap;

    const chordNames = tuning.preferFlats ? FLAT_DISPLAY_NAMES : SHARP_DISPLAY_NAMES;

    // 计算每个伴奏和弦对应的起始拍位置
    const chordSegments = React.useMemo(() => {
      let cursor = 0;
      return backingChords.map((c) => {
        const start = cursor;
        cursor += c.beats;
        const actualPc = mod12(c.rootPcStandard + tuningShiftSemitones);
        const symbol = `${chordNames[actualPc]}${QUALITY_SHORT[c.quality] ?? ''}`;
        return { ...c, startBeat: start, endBeat: cursor, symbol };
      });
    }, [backingChords, tuningShiftSemitones, chordNames]);

    const activeIndexSet = useMemo(() => {
      const set = new Set<number>();
      if (activeNoteIndex !== null && activeNoteIndex !== undefined) set.add(activeNoteIndex);
      if (activeNoteIndices) {
        for (const i of activeNoteIndices) set.add(i);
      }
      return set;
    }, [activeNoteIndex, activeNoteIndices]);

    const stringLabels = useMemo(
      () =>
        tuning.openMidisHighToLow.map((midi, idx) => {
          const name = midiToNoteName(midi, tuning.preferFlats, true).replace(/\d+$/, '');
          return idx === 0 ? `${name[0].toLowerCase()}${name.slice(1)}` : name;
        }),
      [tuning.openMidisHighToLow, tuning.preferFlats],
    );

    return (
      <div className="w-full overflow-x-auto select-none">
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          className="w-full min-w-[780px] h-auto block"
          role="img"
          aria-label="互动吉他六线谱"
        >
          {/* 背景底板 */}
          <rect
            x={8}
            y={8}
            width={viewWidth - 16}
            height={viewHeight - 16}
            rx={12}
            fill="#0E1016"
            stroke="rgba(255,255,255,0.07)"
          />

          {/* 和弦进行顶部色带与小节分割 */}
          {chordSegments.map((seg, idx) => {
            const x1 = beatToX(seg.startBeat);
            const x2 = beatToX(seg.endBeat);
            const isCurrentBar =
              currentBeat !== null && currentBeat >= seg.startBeat && currentBeat < seg.endBeat;
            return (
              <g key={`chord-seg-${idx}`}>
                <rect
                  x={x1 + 2}
                  y={16}
                  width={Math.max(12, x2 - x1 - 4)}
                  height={24}
                  rx={6}
                  fill={isCurrentBar ? 'rgba(217, 160, 91, 0.22)' : 'rgba(255,255,255,0.03)'}
                  stroke={isCurrentBar ? 'rgba(217, 160, 91, 0.65)' : 'rgba(255,255,255,0.06)'}
                />
                <text
                  x={x1 + 12}
                  y={32}
                  className="font-mono-num"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={isCurrentBar ? '#FFE0AF' : '#D9A05B'}
                >
                  {seg.symbol}
                </text>
                <text
                  x={x2 - 10}
                  y={32}
                  textAnchor="end"
                  className="font-mono-num"
                  fontSize="10.5"
                  fill="#7D8596"
                >
                  {seg.roman}
                </text>
              </g>
            );
          })}

          {/* 节拍辅助竖线与小节线 */}
          {Array.from({ length: totalBeats + 1 }, (_, b) => {
            const x = beatToX(b);
            const isBarLine = b % beatsPerBar === 0;
            return (
              <line
                key={`beat-${b}`}
                x1={x}
                y1={topStringY}
                x2={x}
                y2={bottomStringY}
                stroke={isBarLine ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.05)'}
                strokeWidth={isBarLine ? 1.5 : 1}
                strokeDasharray={isBarLine ? undefined : '3 3'}
              />
            );
          })}

          {/* 6 条六线谱琴弦与左侧标识 */}
          {stringLabels.map((lbl, idx) => {
            const y = topStringY + idx * stringGap;
            return (
              <g key={`tab-str-${idx}`}>
                <text
                  x={28}
                  y={y + 4}
                  textAnchor="middle"
                  className="font-mono-num"
                  fontSize="11"
                  fontWeight="600"
                  fill="#7C8496"
                >
                  {lbl}
                </text>
                <line
                  x1={leftMargin}
                  y1={y}
                  x2={viewWidth - rightMargin}
                  y2={y}
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth={1 + idx * 0.12}
                />
              </g>
            );
          })}

          {/* 播放实时垂直游标 */}
          {currentBeat !== null && (
            <line
              x1={beatToX(currentBeat)}
              y1={46}
              x2={beatToX(currentBeat)}
              y2={bottomStringY + 14}
              stroke="#D9A05B"
              strokeWidth={2}
              opacity={0.85}
            />
          )}

          {/* 逐音品位数字与专业演奏技法符号 */}
          {notes.map((note, idx) => {
            const x = beatToX(note.beat) + 12;
            const y = stringToY(note.stringNumber);
            const isActive = activeIndexSet.has(idx);
            const hasBend =
              note.articulation === 'bend' ||
              note.articulation === 'bend-release' ||
              note.articulation === 'pre-bend';
            const bendLabel = formatBendLabel(note.bendSemitones);

            return (
              <g
                key={`tab-note-${idx}`}
                onClick={() => onNoteClick(note, idx)}
                className="cursor-pointer group"
              >
                {/* 滑音前置斜线 */}
                {note.articulation === 'slide-in' && (
                  <line
                    x1={x - 16}
                    y1={y + 6}
                    x2={x - 8}
                    y2={y - 5}
                    stroke="#D9A05B"
                    strokeWidth={1.6}
                  />
                )}

                {/* Rake 扫击闷音叉号提示 */}
                {note.articulation === 'rake' && (
                  <text
                    x={x - 14}
                    y={y + 16}
                    className="font-mono-num"
                    fontSize="10"
                    fill="#D46E5A"
                  >
                    ×
                  </text>
                )}

                {/* 品位底色药丸，遮住底层弦线增强对比度 */}
                <rect
                  x={x - 11}
                  y={y - 9.5}
                  width={22}
                  height={19}
                  rx={5}
                  fill={isActive ? '#D9A05B' : '#181C26'}
                  stroke={isActive ? '#FFE4BA' : 'rgba(255,255,255,0.14)'}
                  strokeWidth={isActive ? 1.5 : 1}
                  className="transition-colors group-hover:stroke-[#D9A05B]"
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  className="font-mono-num pointer-events-none"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={isActive ? '#0B0C0F' : '#F3F5FA'}
                >
                  {note.fret}
                </text>

                {/* 推弦向上弯曲箭头与幅度标签 */}
                {hasBend && (
                  <g>
                    <path
                      d={`M ${x + 11} ${y + 2} Q ${x + 21} ${y + 2} ${x + 21} ${y - 14}`}
                      fill="none"
                      stroke="#E59B52"
                      strokeWidth={1.6}
                    />
                    <polygon
                      points={`${x + 21},${y - 18} ${x + 17.5},${y - 11.5} ${x + 24.5},${y - 11.5}`}
                      fill="#E59B52"
                    />
                    <text
                      x={x + 21}
                      y={y - 21}
                      textAnchor="middle"
                      className="font-mono-num"
                      fontSize="9"
                      fontWeight="700"
                      fill="#F4C585"
                    >
                      {bendLabel}
                    </text>
                  </g>
                )}

                {/* 击弦 / 勾弦标注 */}
                {(note.articulation === 'hammer' || note.articulation === 'pull') && (
                  <text
                    x={x - 10}
                    y={y - 12}
                    textAnchor="middle"
                    className="font-mono-num"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#7EB0E6"
                  >
                    {note.articulation === 'hammer' ? 'H' : 'P'}
                  </text>
                )}

                {note.articulation === 'palm-mute' && (
                  <text
                    x={x}
                    y={topStringY - 24}
                    textAnchor="middle"
                    className="font-mono-num"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#9EA7B8"
                  >
                    P.M.
                  </text>
                )}

                {/* 颤音波浪线 */}
                {note.vibrato && note.vibrato !== 'none' && (
                  <text
                    x={x + 14}
                    y={topStringY - 12}
                    className="font-mono-num"
                    fontSize="11"
                    fill="#5AA88A"
                  >
                    {note.vibrato === 'butterfly' ? '≈≈' : '~~~'}
                  </text>
                )}

                {/* 关键技法中文微注（仅展示在乐句底部清晰带中，避免重叠） */}
                {note.annotation && (
                  <g>
                    <line
                      x1={x}
                      y1={bottomStringY + 4}
                      x2={x}
                      y2={bottomStringY + 13}
                      stroke="rgba(217,160,91,0.4)"
                      strokeWidth={1}
                    />
                    <text
                      x={x}
                      y={bottomStringY + 25}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#D9A05B"
                    >
                      {note.annotation}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  },
);
