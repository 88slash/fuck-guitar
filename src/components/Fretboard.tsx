/**
 * 高精度互动吉他指板 SVG 组件
 *
 * 设计说明：
 * 1. 采用混合对数品距模型（55% 物理十二平均律弦长比例 + 45% 线性可读补偿），
 *    在保留真实吉他品格视觉渐窄质感的同时，确保 15–22 高把位依然清晰易点。
 * 2. 弦序严格遵循标准六线谱与视角（上方 1 弦高音 E → 下方 6 弦低音 E），
 *    每个交点均可直接点击试听对应精准 MIDI 音高，并支持鬼影音阶参考、当前演奏光标与八度几何连线。
 */

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { guitarAudio } from '../core/audio-engine';
import {
  formatFrequency,
  midiToNoteName,
} from '../core/music-theory';
import { buildStringsForTuning, getFretMidi, type TuningPreset } from '../core/tunings';

export type MarkerColorRole =
  | 'root'
  | 'third'
  | 'fifth'
  | 'seventh'
  | 'blue'
  | 'tension'
  | 'target'
  | 'correct'
  | 'wrong'
  | 'accent';

export interface FretboardMarker {
  stringNumber: 1 | 2 | 3 | 4 | 5 | 6;
  fret: number;
  label: string;
  subLabel?: string;
  role: MarkerColorRole;
  /** 是否为调式特征音（外圈细虚线光环标识） */
  isCharacteristic?: boolean;
  /** 是否以低透明度鬼影模式显示（用于展现全指板联系） */
  ghost?: boolean;
}

export interface FretConnector {
  from: { stringNumber: number; fret: number };
  to: { stringNumber: number; fret: number };
  label?: string;
}

export interface LastPluckedInfo {
  stringNumber: number;
  fret: number;
  midi: number;
  noteName: string;
  frequency: string;
}

interface FretboardProps {
  tuning: TuningPreset;
  maxFret?: number;
  markers?: readonly FretboardMarker[];
  /** 当前正在发声或高亮的格点键，格式 `${stringNumber}-${fret}` */
  activeCellKey?: string | null;
  /** 支持同拍多音/双音同时高亮的格点键集合 */
  activeCellKeys?: readonly string[] | ReadonlySet<string> | null;
  /** 可选几何连线（用于八度连线、音程形状可视化） */
  connectors?: readonly FretConnector[];
  /** 是否允许点击任意格点触发试听/交互 */
  interactive?: boolean;
  /** 是否在点击时自动发出对应吉他音（指板听音测验等场景可自定义发声逻辑） */
  playSoundOnClick?: boolean;
  /** 是否在底部显示实时点击音高参数条 */
  showTelemetry?: boolean;
  /** 仅高亮某个把位范围的背景框 */
  highlightFretRange?: [number, number] | null;
  /** 点击某弦某品的回调 */
  onFretClick?: (info: LastPluckedInfo) => void;
}

const INLAY_SINGLE_FRETS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
const INLAY_DOUBLE_FRETS = new Set([12, 24]);

const ROLE_STYLES: Record<MarkerColorRole, { fill: string; text: string; stroke: string }> = {
  root: { fill: '#D9A05B', text: '#0B0C0F', stroke: '#F4CE97' },
  third: { fill: '#5B8EC9', text: '#F7FAFF', stroke: '#8AB5E8' },
  fifth: { fill: '#4E9A7E', text: '#F4FBF8', stroke: '#7CC6AA' },
  seventh: { fill: '#8E75B8', text: '#FAF7FF', stroke: '#B6A0DB' },
  blue: { fill: '#D46E5A', text: '#FFF8F6', stroke: '#F09784' },
  tension: { fill: '#2F3645', text: '#ECEFF5', stroke: '#556078' },
  target: { fill: '#D9A05B', text: '#0B0C0F', stroke: '#FFE3B8' },
  correct: { fill: '#3FA47B', text: '#F3FFF9', stroke: '#7CE2B7' },
  wrong: { fill: '#C9544D', text: '#FFF5F5', stroke: '#F28E88' },
  accent: { fill: '#C68848', text: '#0E0F12', stroke: '#F3C892' },
};

/**
 * 计算所有品丝 X 坐标（含 0 品琴枕左边界），返回长度为 maxFret + 1 的数组
 * fretLines[0] = 琴枕位置（0 品右边界），fretLines[f] = 第 f 品品丝位置
 */
function computeFretWirePositions(maxFret: number, nutX: number, boardWidth: number): number[] {
  const rawMax = 1 - Math.pow(2, -maxFret / 12);
  const lines: number[] = [nutX];
  for (let f = 1; f <= maxFret; f++) {
    const physicalRatio = (1 - Math.pow(2, -f / 12)) / rawMax;
    const linearRatio = f / maxFret;
    // 55% 物理弦长比例 + 45% 线性补偿，兼顾真实感与高把位触控精度
    const blended = physicalRatio * 0.55 + linearRatio * 0.45;
    lines.push(nutX + blended * boardWidth);
  }
  return lines;
}

export const Fretboard: React.FC<FretboardProps> = React.memo(function Fretboard({
  tuning,
  maxFret = 22,
  markers = [],
  activeCellKey = null,
  activeCellKeys = null,
  connectors = [],
  interactive = true,
  playSoundOnClick = true,
  showTelemetry = true,
  highlightFretRange = null,
  onFretClick,
}) {
  const [recentPluck, setRecentPluck] = useState<{ tuningId: string; info: LastPluckedInfo } | null>(null);
  const [flashCell, setFlashCell] = useState<string | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const svgIdPrefix = useId().replace(/:/g, '');

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const visibleRecentPluck = recentPluck?.tuningId === tuning.id ? recentPluck.info : null;

  const activeKeySet = useMemo(() => {
    const set = new Set<string>();
    if (activeCellKey) set.add(activeCellKey);
    if (activeCellKeys) {
      for (const k of activeCellKeys) set.add(k);
    }
    return set;
  }, [activeCellKey, activeCellKeys]);

  const strings = useMemo(() => buildStringsForTuning(tuning), [tuning]);

  // SVG 坐标系常量
  const viewWidth = 1320;
  const viewHeight = 252;
  const openColWidth = 58;
  const nutX = 76;
  const rightPadding = 22;
  const boardWidth = viewWidth - nutX - rightPadding;
  const topY = 34;
  const bottomY = 202;
  const stringStep = (bottomY - topY) / 5;

  const fretWires = useMemo(
    () => computeFretWirePositions(maxFret, nutX, boardWidth),
    [maxFret, nutX, boardWidth],
  );

  const getCellCenterX = useCallback(
    (fret: number): number => {
      if (fret === 0) {
        return nutX - openColWidth * 0.48;
      }
      const left = fretWires[fret - 1];
      const right = fretWires[fret];
      return (left + right) / 2;
    },
    [fretWires, nutX, openColWidth],
  );

  const getStringY = useCallback(
    (stringNumber: number): number => topY + (stringNumber - 1) * stringStep,
    [topY, stringStep],
  );

  const markerMap = useMemo(() => {
    const map = new Map<string, FretboardMarker>();
    for (const m of markers) {
      const key = `${m.stringNumber}-${m.fret}`;
      const existing = map.get(key);
      // 实心主标记优先覆盖鬼影标记
      if (!existing || (existing.ghost && !m.ghost)) {
        map.set(key, m);
      }
    }
    return map;
  }, [markers]);

  const handleCellTrigger = useCallback(
    (stringNumber: 1 | 2 | 3 | 4 | 5 | 6, fret: number) => {
      if (!interactive) return;
      const midi = getFretMidi(tuning, stringNumber, fret);
      const info: LastPluckedInfo = {
        stringNumber,
        fret,
        midi,
        noteName: midiToNoteName(midi, tuning.preferFlats, true),
        frequency: formatFrequency(midi),
      };

      if (playSoundOnClick) {
        guitarAudio.playGuitarNote({ midi, duration: 1.5, velocity: 0.88 });
      }

      const key = `${stringNumber}-${fret}`;
      setRecentPluck({ tuningId: tuning.id, info });
      setFlashCell(key);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      flashTimerRef.current = window.setTimeout(() => {
        setFlashCell((prev) => (prev === key ? null : prev));
        flashTimerRef.current = null;
      }, 420);

      onFretClick?.(info);
    },
    [interactive, tuning, playSoundOnClick, onFretClick],
  );

  // 窄屏横向溢出时，自动把高亮把位居中滚动至可见区域
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !highlightFretRange) return;
    if (container.scrollWidth <= container.clientWidth + 4) return;
    const midFret = Math.round((highlightFretRange[0] + highlightFretRange[1]) / 2);
    const centerRatio = getCellCenterX(Math.max(0, Math.min(maxFret, midFret))) / viewWidth;
    const targetScrollLeft = Math.max(0, centerRatio * container.scrollWidth - container.clientWidth / 2);
    container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
  }, [highlightFretRange, getCellCenterX, maxFret, viewWidth]);

  const woodGradId = `${svgIdPrefix}-wood`;
  const nutGradId = `${svgIdPrefix}-nut`;
  const wireGradId = `${svgIdPrefix}-wire`;
  const plainGradId = `${svgIdPrefix}-plain`;
  const woundGradId = `${svgIdPrefix}-wound`;

  const highlightBox = useMemo(() => {
    if (!highlightFretRange) return null;
    const startFret = Math.max(0, Math.min(maxFret, highlightFretRange[0]));
    const endFret = Math.max(startFret, Math.min(maxFret, highlightFretRange[1]));
    const x = startFret === 0 ? nutX - 36 : fretWires[Math.max(0, startFret - 1)];
    const rightX = endFret === 0 ? nutX : fretWires[endFret];
    return { x, width: Math.max(12, rightX - x) };
  }, [highlightFretRange, maxFret, nutX, fretWires]);

  return (
    <div className="w-full select-none">
      <div ref={scrollContainerRef} className="w-full overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          className="w-full min-w-[920px] h-auto block"
          role="img"
          aria-label="交互式吉他指板"
        >
          <defs>
            {/* 玫瑰木/乌木高级指板渐变 */}
            <linearGradient id={woodGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1C1817" />
              <stop offset="50%" stopColor="#151212" />
              <stop offset="100%" stopColor="#1B1716" />
            </linearGradient>
            {/* 象牙琴枕渐变 */}
            <linearGradient id={nutGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D7CEBC" />
              <stop offset="50%" stopColor="#EFE8DA" />
              <stop offset="100%" stopColor="#BEB3A0" />
            </linearGradient>
            {/* 金属品丝高光 */}
            <linearGradient id={wireGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6D727D" />
              <stop offset="50%" stopColor="#A9B0BE" />
              <stop offset="100%" stopColor="#5D626D" />
            </linearGradient>
            {/* 高音光弦与低音缠绕弦渐变 */}
            <linearGradient id={plainGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D8DCE6" />
              <stop offset="100%" stopColor="#8F96A4" />
            </linearGradient>
            <linearGradient id={woundGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#CBB79C" />
              <stop offset="100%" stopColor="#7C6D5A" />
            </linearGradient>
          </defs>

          {/* 琴头空弦底区 */}
          <rect
            x={16}
            y={topY - 14}
            width={nutX - 16}
            height={bottomY - topY + 28}
            rx={6}
            fill="#101218"
            stroke="rgba(255,255,255,0.06)"
          />

          {/* 指板本体 */}
          <rect
            x={nutX}
            y={topY - 14}
            width={boardWidth}
            height={bottomY - topY + 28}
            rx={4}
            fill={`url(#${woodGradId})`}
            stroke="rgba(255,255,255,0.09)"
          />

          {/* 把位范围柔光提示框 */}
          {highlightBox && (
            <rect
              x={highlightBox.x}
              y={topY - 14}
              width={highlightBox.width}
              height={bottomY - topY + 28}
              fill="rgba(217, 160, 91, 0.09)"
              stroke="rgba(217, 160, 91, 0.35)"
              strokeDasharray="4 4"
              rx={3}
            />
          )}

          {/* 珍珠母贝品记镶嵌 */}
          {Array.from({ length: maxFret }, (_, i) => i + 1).map((fret) => {
            const cx = getCellCenterX(fret);
            const midY = (topY + bottomY) / 2;
            if (INLAY_SINGLE_FRETS.has(fret)) {
              return (
                <circle
                  key={`inlay-${fret}`}
                  cx={cx}
                  cy={midY}
                  r={5.2}
                  fill="rgba(235, 228, 212, 0.16)"
                />
              );
            }
            if (INLAY_DOUBLE_FRETS.has(fret)) {
              return (
                <g key={`inlay-${fret}`}>
                  <circle
                    cx={cx}
                    cy={topY + stringStep * 1.5}
                    r={5.2}
                    fill="rgba(235, 228, 212, 0.2)"
                  />
                  <circle
                    cx={cx}
                    cy={topY + stringStep * 3.5}
                    r={5.2}
                    fill="rgba(235, 228, 212, 0.2)"
                  />
                </g>
              );
            }
            return null;
          })}

          {/* 金属品丝（1..maxFret） */}
          {fretWires.slice(1).map((x, idx) => (
            <line
              key={`wire-${idx + 1}`}
              x1={x}
              y1={topY - 14}
              x2={x}
              y2={bottomY + 14}
              stroke={`url(#${wireGradId})`}
              strokeWidth={idx + 1 === 12 ? 2.4 : 1.7}
              opacity={0.78}
            />
          ))}

          {/* 象牙琴枕 (Nut) */}
          <rect
            x={nutX - 3.5}
            y={topY - 15}
            width={7}
            height={bottomY - topY + 30}
            rx={1.5}
            fill={`url(#${nutGradId})`}
          />

          {/* 6 根吉他弦（上方 1 弦高音，下方 6 弦低音） */}
          {strings.map((str) => {
            const y = getStringY(str.stringNumber);
            return (
              <g key={`str-${str.stringNumber}`}>
                {/* 左侧空弦音名微标 */}
                <text
                  x={26}
                  y={y + 4}
                  textAnchor="middle"
                  className="font-mono-num"
                  fontSize="11"
                  fontWeight="600"
                  fill="#8B93A5"
                >
                  {str.openNoteName.replace(/\d+$/, '')}
                </text>
                {/* 弦阴影 */}
                <line
                  x1={nutX - openColWidth + 22}
                  y1={y + 1.2}
                  x2={viewWidth - rightPadding}
                  y2={y + 1.2}
                  stroke="rgba(0,0,0,0.6)"
                  strokeWidth={str.visualThickness + 0.6}
                />
                {/* 弦本体 */}
                <line
                  x1={nutX - openColWidth + 22}
                  y1={y}
                  x2={viewWidth - rightPadding}
                  y2={y}
                  stroke={str.wound ? `url(#${woundGradId})` : `url(#${plainGradId})`}
                  strokeWidth={str.visualThickness}
                  opacity={0.86}
                />
              </g>
            );
          })}

          {/* 几何连线（用于八度连线与音程形状教学） */}
          {connectors.map((conn, idx) => {
            const x1 = getCellCenterX(conn.from.fret);
            const y1 = getStringY(conn.from.stringNumber);
            const x2 = getCellCenterX(conn.to.fret);
            const y2 = getStringY(conn.to.stringNumber);
            return (
              <g key={`conn-${idx}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#D9A05B"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  opacity={0.75}
                />
                {conn.label && (
                  <text
                    x={(x1 + x2) / 2}
                    y={(y1 + y2) / 2 - 7}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#F3CA8E"
                  >
                    {conn.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 交互热区 + 音符标记层 */}
          {strings.map((str) => {
            const y = getStringY(str.stringNumber);
            return Array.from({ length: maxFret + 1 }, (_, fret) => {
              const key = `${str.stringNumber}-${fret}`;
              const cx = getCellCenterX(fret);
              const cellLeft = fret === 0 ? nutX - openColWidth + 14 : fretWires[fret - 1];
              const cellRight = fret === 0 ? nutX - 4 : fretWires[fret];
              const cellWidth = Math.max(18, cellRight - cellLeft);

              const marker = markerMap.get(key);
              const isActive = activeKeySet.has(key) || flashCell === key;
              const style = marker ? ROLE_STYLES[marker.role] : null;
              const radius = fret >= 16 ? 11.2 : 12.6;

              return (
                <g
                  key={key}
                  onClick={() => handleCellTrigger(str.stringNumber, fret)}
                  className={interactive ? 'cursor-pointer group' : ''}
                >
                  {/* 透明宽容点击热区 */}
                  <rect
                    x={cellLeft}
                    y={y - stringStep * 0.48}
                    width={cellWidth}
                    height={stringStep * 0.96}
                    fill="transparent"
                  />

                  {/* 悬停微光提示（无标记位置也有温柔反馈） */}
                  {interactive && !marker && (
                    <circle
                      cx={cx}
                      cy={y}
                      r={radius - 1.5}
                      fill="rgba(255,255,255,0.12)"
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                    />
                  )}

                  {/* 正在演奏/刚点击时的脉冲波纹 */}
                  {isActive && (
                    <circle
                      cx={cx}
                      cy={y}
                      r={radius + 4}
                      fill="none"
                      stroke="#FFE5BA"
                      strokeWidth={2.2}
                      className="animate-note-ring"
                    />
                  )}

                  {/* 音符圆点 */}
                  {marker && style && (
                    <g opacity={marker.ghost ? 0.24 : 1}>
                      {marker.isCharacteristic && !marker.ghost && (
                        <circle
                          cx={cx}
                          cy={y}
                          r={radius + 3.4}
                          fill="none"
                          stroke="#F09784"
                          strokeWidth={1.3}
                          strokeDasharray="3 2"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={y}
                        r={isActive ? radius + 1.5 : radius}
                        fill={isActive ? '#FFF3DC' : style.fill}
                        stroke={isActive ? '#D9A05B' : style.stroke}
                        strokeWidth={isActive ? 2.4 : marker.role === 'root' ? 1.8 : 1.1}
                      />
                      <text
                        x={cx}
                        y={y + (marker.label.length > 2 ? 3.5 : 4)}
                        textAnchor="middle"
                        className="font-mono-num pointer-events-none"
                        fontSize={
                          marker.label.length >= 4
                            ? '8.2'
                            : marker.label.length === 3
                              ? '9.5'
                              : '11.2'
                        }
                        fontWeight="700"
                        fill={isActive ? '#0B0C0F' : style.text}
                      >
                        {marker.label}
                      </text>
                    </g>
                  )}

                  {/* 若无标记但被直接点响，短暂显示发光圆点 */}
                  {!marker && isActive && (
                    <circle
                      cx={cx}
                      cy={y}
                      r={radius - 1}
                      fill="#FFF3DC"
                      stroke="#D9A05B"
                      strokeWidth={2}
                    />
                  )}
                </g>
              );
            });
          })}

          {/* 底部品位数字标尺 */}
          <text
            x={getCellCenterX(0)}
            y={bottomY + 34}
            textAnchor="middle"
            className="font-mono-num"
            fontSize="11"
            fill="#666E80"
          >
            0
          </text>
          {Array.from({ length: maxFret }, (_, i) => i + 1).map((fret) => {
            const isLandmark = INLAY_SINGLE_FRETS.has(fret) || INLAY_DOUBLE_FRETS.has(fret);
            return (
              <text
                key={`fnum-${fret}`}
                x={getCellCenterX(fret)}
                y={bottomY + 34}
                textAnchor="middle"
                className="font-mono-num"
                fontSize={isLandmark ? '11.5' : '10.5'}
                fontWeight={isLandmark ? '700' : '500'}
                fill={isLandmark ? '#D9A05B' : '#646C7E'}
              >
                {fret}
              </text>
            );
          })}
        </svg>
      </div>

      {/* 底部实时精确声学遥测栏 */}
      {showTelemetry && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-2.5 text-xs text-[#8D96A8]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D9A05B]" /> 主音 R
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5B8EC9]" /> 三音 3/♭3
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4E9A7E]" /> 五音 5
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8E75B8]" /> 七音 7/♭7
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D46E5A]" /> 蓝音/特征音
            </span>
          </div>

          <div className="font-mono-num flex items-center gap-2 text-[#C8CFDC]">
            {visibleRecentPluck ? (
              <>
                <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[#D9A05B]">
                  {visibleRecentPluck.stringNumber} 弦 · {visibleRecentPluck.fret} 品
                </span>
                <span className="font-semibold text-[#F5F3EE]">{visibleRecentPluck.noteName}</span>
                <span className="text-[#8D96A8]">{visibleRecentPluck.frequency}</span>
                <span className="text-[#636B7C]">MIDI {visibleRecentPluck.midi}</span>
              </>
            ) : (
              <span className="text-[#6F7788]">点击指板任意弦品即可试听精准吉他实音（A4 = 440.00 Hz）</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
