/**
 * Guitar Pro 风格多行完整吉他六线谱组件（4 小节一行 + 段落导航 + A-B 区间循环 + 点击任意小节定位）
 *
 * 设计说明：
 * 1. 将 12 小节 / 16 小节完整独奏谱按每行 4 小节自动切分为专业多行乐谱系统，
 *    避免将几十拍挤在同一条超宽横轴上导致读谱困难。
 * 2. 支持实时游标跨行无缝追踪、点击任意小节头定位起播、一键单独循环任意 A/B/C/D 段落，
 *    以及点击谱面上任意品位数字单音慢听。
 */

import React, { useMemo } from 'react';
import { Play, Repeat } from 'lucide-react';
import {
  FLAT_DISPLAY_NAMES,
  midiToNoteName,
  mod12,
  SHARP_DISPLAY_NAMES,
} from '../core/music-theory';
import type { TuningPreset } from '../core/tunings';
import type { MasterFullSongStudy } from '../data/master-songs';
import type { LickNote } from '../data/master-styles';

interface FullSongTablatureProps {
  song: MasterFullSongStudy;
  tuning: TuningPreset;
  tuningShiftSemitones: number;
  /** 当前全局播放拍数（null 表示未播放） */
  currentBeat: number | null;
  /** 当前高亮音符在 song.notes 中的全局索引（单音兼容） */
  activeNoteIndex?: number | null;
  /** 支持同拍双音/和弦同时高亮的全局索引集合 */
  activeNoteIndices?: readonly number[] | ReadonlySet<number> | null;
  /** 当前 A-B 循环起止小节（1-based，含首尾） */
  loopRangeBars: [number, number];
  /** 设置循环小节区间 */
  onChangeLoopBars: (range: [number, number]) => void;
  /** 一键单练并立即从该行起播 */
  onSoloRowPlay?: (range: [number, number]) => void;
  /** 点击某小节头定位播放 */
  onSeekToBar: (barNumber: number) => void;
  /** 点击单个音符慢听 */
  onNoteClick: (note: LickNote, globalIndex: number) => void;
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

export const FullSongTablature: React.FC<FullSongTablatureProps> = React.memo(
  function FullSongTablature({
    song,
    tuning,
    tuningShiftSemitones,
    currentBeat,
    activeNoteIndex = null,
    activeNoteIndices = null,
    loopRangeBars,
    onChangeLoopBars,
    onSoloRowPlay,
    onSeekToBar,
    onNoteClick,
  }) {
    const barsPerRow = 4;
    const beatsPerBar = song.beatsPerBar ?? 4;
    const rowBeats = barsPerRow * beatsPerBar;
    const chordNames = tuning.preferFlats ? FLAT_DISPLAY_NAMES : SHARP_DISPLAY_NAMES;

    // 按当前调弦动态推导 6 根弦名（1 弦小写区分高音弦，兼容 Standard / Eb / Drop D / Open G / DADGAD）
    const stringLabels = useMemo(
      () =>
        tuning.openMidisHighToLow.map((midi, idx) => {
          const name = midiToNoteName(midi, tuning.preferFlats, true).replace(/\d+$/, '');
          return idx === 0 ? `${name[0].toLowerCase()}${name.slice(1)}` : name;
        }),
      [tuning.openMidisHighToLow, tuning.preferFlats],
    );

    const activeIndexSet = useMemo(() => {
      const set = new Set<number>();
      if (activeNoteIndex !== null && activeNoteIndex !== undefined) set.add(activeNoteIndex);
      if (activeNoteIndices) {
        for (const i of activeNoteIndices) set.add(i);
      }
      return set;
    }, [activeNoteIndex, activeNoteIndices]);

    // 预计算每个和弦段的精确起止拍（支持 1 小节内多和弦与 3/4、6/8 等非 4 拍小节）
    const chordSegments = useMemo(() => {
      let beatCursor = 0;
      return song.backingChords.map((ch) => {
        const startBeat = beatCursor;
        const endBeat = beatCursor + ch.beats;
        beatCursor = endBeat;
        const actualPc = mod12(ch.rootPcStandard + tuningShiftSemitones);
        const symbol = `${chordNames[actualPc]}${QUALITY_SHORT[ch.quality] ?? ''}`;
        return { startBeat, endBeat, symbol, roman: ch.roman };
      });
    }, [song.backingChords, tuningShiftSemitones, chordNames]);

    // 将音符与和弦按每行 4 小节切分，同时保留全局索引便于高亮与点击回调
    const rows = useMemo(() => {
      const rowCount = Math.ceil(song.totalBars / barsPerRow);
      return Array.from({ length: rowCount }, (_, rIdx) => {
        const startBar = rIdx * barsPerRow + 1;
        const endBar = Math.min(song.totalBars, startBar + barsPerRow - 1);
        const startBeat = (startBar - 1) * beatsPerBar;
        const endBeat = endBar * beatsPerBar;
        const section = song.sections.find(
          (sec) => sec.startBar <= startBar && sec.endBar >= startBar,
        );
        const rowNotes = song.notes
          .map((note, globalIdx) => ({ note, globalIdx }))
          .filter(({ note }) => note.beat >= startBeat - 0.001 && note.beat < endBeat - 0.001);

        // 将本行内每一个小节切成独立的 bar 元数据，并附带落在该小节内的和弦切片
        const bars = Array.from({ length: endBar - startBar + 1 }, (_, bIdx) => {
          const barNumber = startBar + bIdx;
          const bStart = (barNumber - 1) * beatsPerBar;
          const bEnd = barNumber * beatsPerBar;
          const slices = chordSegments
            .filter((seg) => seg.endBeat > bStart + 0.001 && seg.startBeat < bEnd - 0.001)
            .map((seg) => ({
              startBeat: Math.max(bStart, seg.startBeat),
              endBeat: Math.min(bEnd, seg.endBeat),
              symbol: seg.symbol,
              roman: seg.roman,
              isContinuation: seg.startBeat < bStart - 0.001,
            }));
          return { barNumber, startBeat: bStart, endBeat: bEnd, slices };
        });

        return {
          rowIndex: rIdx,
          startBar,
          endBar,
          startBeat,
          endBeat,
          section,
          bars,
          notes: rowNotes,
        };
      });
    }, [song, beatsPerBar, chordSegments]);

    // SVG 每行统一坐标系
    const viewWidth = 1180;
    const viewHeight = 204;
    const leftMargin = 48;
    const rightMargin = 24;
    const trackWidth = viewWidth - leftMargin - rightMargin;
    const topStringY = 66;
    const stringGap = 20;
    const bottomStringY = topStringY + stringGap * 5;

    const stringToY = (stringNumber: number): number =>
      topStringY + (stringNumber - 1) * stringGap;

    return (
      <div className="space-y-4 select-none">
        {/* 段落快捷 A-B 循环筛选条 */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/[0.07] bg-[#0D0F15] px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[#8E96A8] mr-1">
              <Repeat className="h-3.5 w-3.5 text-[#D9A05B]" /> 练习区间 (A-B Loop)：
            </span>
            <button
              type="button"
              onClick={() => onChangeLoopBars([1, song.totalBars])}
              className={`rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                loopRangeBars[0] === 1 && loopRangeBars[1] === song.totalBars
                  ? 'bg-[#D9A05B] text-[#0B0C0F]'
                  : 'bg-white/[0.04] text-[#B3BBCB] hover:text-white'
              }`}
            >
              全曲 (1–{song.totalBars} 小节)
            </button>
            {song.sections.map((sec) => {
              const selected =
                loopRangeBars[0] === sec.startBar && loopRangeBars[1] === sec.endBar;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onChangeLoopBars([sec.startBar, sec.endBar])}
                  className={`rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                    selected
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'bg-white/[0.04] text-[#B3BBCB] hover:text-white'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-[#7D8596]">
            点击任意小节号可跳播 · 点击品位数字可单音慢听
          </span>
        </div>

        {/* 多行专业 4 小节乐谱系统 */}
        <div className="space-y-3.5">
          {rows.map((row) => {
            const isRowSelectedLoop =
              loopRangeBars[0] <= row.startBar && loopRangeBars[1] >= row.endBar;
            const playheadInRow =
              currentBeat !== null &&
              currentBeat >= row.startBeat &&
              currentBeat < row.endBeat;
            const rowSpanBeats = Math.max(beatsPerBar, row.endBeat - row.startBeat);
            const beatToX = (globalBeat: number): number =>
              leftMargin + ((globalBeat - row.startBeat) / rowBeats) * trackWidth;

            return (
              <div
                key={`tab-row-${row.rowIndex}`}
                className={`rounded-2xl border p-3 transition ${
                  playheadInRow
                    ? 'border-[#D9A05B]/55 bg-[#131620]'
                    : isRowSelectedLoop
                      ? 'border-white/[0.1] bg-[#0F1118]'
                      : 'border-white/[0.05] bg-[#0C0E14] opacity-65 hover:opacity-100'
                }`}
              >
                {/* 行首段落标题与要点 */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num rounded-md bg-[#D9A05B]/18 px-2 py-0.5 font-semibold text-[#F4CE97]">
                      {row.section?.label ?? `第 ${row.startBar}–${row.endBar} 小节`}
                    </span>
                    {row.section?.focusTip && (
                      <span className="text-[11px] text-[#9BA3B4]">{row.section.focusTip}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onSoloRowPlay && (
                      <button
                        type="button"
                        onClick={() => onSoloRowPlay([row.startBar, row.endBar])}
                        className="inline-flex items-center gap-1 rounded-md border border-[#D9A05B]/45 bg-[#D9A05B]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F5CE93] hover:bg-[#D9A05B]/28 cursor-pointer"
                      >
                        <Play className="h-2.5 w-2.5 fill-current" />
                        循环播放本行
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onChangeLoopBars([row.startBar, row.endBar])}
                      className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#B8C0CF] hover:border-[#D9A05B]/60 hover:text-[#F5CE93] cursor-pointer"
                    >
                      仅设区间 ({row.startBar}–{row.endBar})
                    </button>
                  </div>
                </div>

                {/* 4 小节 SVG 谱面 */}
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${viewWidth} ${viewHeight}`}
                    className="w-full min-w-[820px] h-auto block"
                    role="img"
                    aria-label={`第 ${row.startBar} 到 ${row.endBar} 小节六线谱`}
                  >
                    {/* 小节顶部可点击和弦条（精准支持一小节内单和弦或多和弦切片） */}
                    {row.bars.map((bar) => {
                      const barX1 = beatToX(bar.startBeat);
                      const barX2 = beatToX(bar.endBeat);
                      const isCurrentBar =
                        currentBeat !== null &&
                        currentBeat >= bar.startBeat &&
                        currentBeat < bar.endBeat;
                      const inLoop =
                        bar.barNumber >= loopRangeBars[0] && bar.barNumber <= loopRangeBars[1];

                      return (
                        <g
                          key={`bar-hdr-${bar.barNumber}`}
                          onClick={() => onSeekToBar(bar.barNumber)}
                          className="cursor-pointer group"
                        >
                          <rect
                            x={barX1 + 2}
                            y={10}
                            width={Math.max(20, barX2 - barX1 - 4)}
                            height={24}
                            rx={6}
                            fill={
                              isCurrentBar
                                ? 'rgba(217, 160, 91, 0.25)'
                                : inLoop
                                  ? 'rgba(255,255,255,0.04)'
                                  : 'rgba(255,255,255,0.015)'
                            }
                            stroke={
                              isCurrentBar
                                ? 'rgba(217, 160, 91, 0.75)'
                                : 'rgba(255,255,255,0.08)'
                            }
                            className="group-hover:stroke-[#D9A05B]"
                          />
                          <text
                            x={barX1 + 9}
                            y={26}
                            className="font-mono-num"
                            fontSize="10.5"
                            fill="#7D8596"
                          >
                            {bar.barNumber}
                          </text>
                          {bar.slices.map((slice, sIdx) => {
                            const sx1 = beatToX(slice.startBeat);
                            const sx2 = beatToX(slice.endBeat);
                            const showRoman = bar.slices.length === 1;
                            const labelX = sIdx === 0 ? barX1 + 28 : sx1 + 6;
                            return (
                              <g key={`bar-${bar.barNumber}-sl-${sIdx}`}>
                                {sIdx > 0 && (
                                  <line
                                    x1={sx1}
                                    y1={13}
                                    x2={sx1}
                                    y2={31}
                                    stroke="rgba(255,255,255,0.12)"
                                    strokeWidth={1}
                                  />
                                )}
                                <text
                                  x={labelX}
                                  y={26}
                                  className="font-mono-num"
                                  fontSize={bar.slices.length > 1 ? '11' : '12'}
                                  fontWeight="700"
                                  fill={isCurrentBar ? '#FFE2B3' : '#D9A05B'}
                                >
                                  {slice.symbol}
                                </text>
                                {showRoman && (
                                  <text
                                    x={sx2 - 10}
                                    y={26}
                                    textAnchor="end"
                                    className="font-mono-num"
                                    fontSize="10.5"
                                    fill="#8E96A8"
                                  >
                                    {slice.roman}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                        </g>
                      );
                    })}

                    {/* 小节线与拍点虚线 */}
                    {Array.from({ length: rowSpanBeats + 1 }, (_, relB) => {
                      const x = beatToX(row.startBeat + relB);
                      const isBarLine = relB % beatsPerBar === 0;
                      return (
                        <line
                          key={`grid-${relB}`}
                          x1={x}
                          y1={topStringY}
                          x2={x}
                          y2={bottomStringY}
                          stroke={isBarLine ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.045)'}
                          strokeWidth={isBarLine ? 1.5 : 1}
                          strokeDasharray={isBarLine ? undefined : '2 3'}
                        />
                      );
                    })}

                    {/* 6 条琴弦 */}
                    {stringLabels.map((lbl, idx) => {
                      const y = topStringY + idx * stringGap;
                      return (
                        <g key={`str-${idx}`}>
                          <text
                            x={24}
                            y={y + 4}
                            textAnchor="middle"
                            className="font-mono-num"
                            fontSize="10.5"
                            fontWeight="600"
                            fill="#7C8496"
                          >
                            {lbl}
                          </text>
                          <line
                            x1={leftMargin}
                            y1={y}
                            x2={beatToX(row.endBeat)}
                            y2={y}
                            stroke="rgba(255,255,255,0.16)"
                            strokeWidth={1 + idx * 0.12}
                          />
                        </g>
                      );
                    })}

                    {/* 实时播放金色游标 */}
                    {playheadInRow && currentBeat !== null && (
                      <line
                        x1={beatToX(currentBeat)}
                        y1={40}
                        x2={beatToX(currentBeat)}
                        y2={bottomStringY + 12}
                        stroke="#D9A05B"
                        strokeWidth={2.2}
                        opacity={0.9}
                      />
                    )}

                    {/* 本行音符品位与技法符号 */}
                    {row.notes.map(({ note, globalIdx }) => {
                      const x = beatToX(note.beat) + 11;
                      const y = stringToY(note.stringNumber);
                      const isActive = activeIndexSet.has(globalIdx);
                      const hasBend =
                        note.articulation === 'bend' ||
                        note.articulation === 'bend-release' ||
                        note.articulation === 'pre-bend';
                      const bendLabel = formatBendLabel(note.bendSemitones);

                      return (
                        <g
                          key={`fn-${globalIdx}`}
                          onClick={() => onNoteClick(note, globalIdx)}
                          className="cursor-pointer group"
                        >
                          {note.articulation === 'slide-in' && (
                            <line
                              x1={x - 15}
                              y1={y + 5}
                              x2={x - 8}
                              y2={y - 5}
                              stroke="#D9A05B"
                              strokeWidth={1.5}
                            />
                          )}
                          {note.articulation === 'rake' && (
                            <text
                              x={x - 13}
                              y={y + 14}
                              className="font-mono-num"
                              fontSize="9.5"
                              fill="#D46E5A"
                            >
                              ×
                            </text>
                          )}

                          <rect
                            x={x - 10}
                            y={y - 8.5}
                            width={20}
                            height={17}
                            rx={4.5}
                            fill={isActive ? '#D9A05B' : '#181C26'}
                            stroke={isActive ? '#FFE4BA' : 'rgba(255,255,255,0.15)'}
                            strokeWidth={isActive ? 1.5 : 1}
                            className="transition-colors group-hover:stroke-[#D9A05B]"
                          />
                          <text
                            x={x}
                            y={y + 3.5}
                            textAnchor="middle"
                            className="font-mono-num pointer-events-none"
                            fontSize="10.8"
                            fontWeight="700"
                            fill={isActive ? '#0B0C0F' : '#F3F5FA'}
                          >
                            {note.fret}
                          </text>

                          {hasBend && (
                            <g>
                              <path
                                d={`M ${x + 10} ${y + 1} Q ${x + 18} ${y + 1} ${x + 18} ${y - 12}`}
                                fill="none"
                                stroke="#E59B52"
                                strokeWidth={1.4}
                              />
                              <polygon
                                points={`${x + 18},${y - 16} ${x + 15},${y - 10} ${x + 21},${y - 10}`}
                                fill="#E59B52"
                              />
                              <text
                                x={x + 18}
                                y={y - 18}
                                textAnchor="middle"
                                className="font-mono-num"
                                fontSize="8.5"
                                fontWeight="700"
                                fill="#F4C585"
                              >
                                {bendLabel}
                              </text>
                            </g>
                          )}

                          {(note.articulation === 'hammer' || note.articulation === 'pull') && (
                            <text
                              x={x - 9}
                              y={y - 10}
                              textAnchor="middle"
                              className="font-mono-num"
                              fontSize="9"
                              fontWeight="700"
                              fill="#7EB0E6"
                            >
                              {note.articulation === 'hammer' ? 'H' : 'P'}
                            </text>
                          )}

                          {note.articulation === 'palm-mute' && (
                            <text
                              x={x}
                              y={topStringY - 22}
                              textAnchor="middle"
                              className="font-mono-num"
                              fontSize="8"
                              fontWeight="700"
                              fill="#9EA7B8"
                            >
                              P.M.
                            </text>
                          )}

                          {note.vibrato && note.vibrato !== 'none' && (
                            <text
                              x={x + 12}
                              y={topStringY - 10}
                              className="font-mono-num"
                              fontSize="10"
                              fill="#5AA88A"
                            >
                              {note.vibrato === 'butterfly' ? '≈≈' : '~~~'}
                            </text>
                          )}

                          {note.annotation && (
                            <g>
                              <line
                                x1={x}
                                y1={bottomStringY + 3}
                                x2={x}
                                y2={bottomStringY + 11}
                                stroke="rgba(217,160,91,0.38)"
                                strokeWidth={1}
                              />
                              <text
                                x={x}
                                y={bottomStringY + 23}
                                textAnchor="middle"
                                fontSize="9.2"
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
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);
