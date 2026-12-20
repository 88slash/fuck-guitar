/**
 * 精准 SVG 吉他和弦指法图组件
 *
 * 设计说明：
 * 自动根据最低按弦品位计算起始把位（含 0 品琴枕或高把位品号标注），
 * 支持横按条、闷音 ×、空弦 ○ 与建议手指编号，并可一键扫弦试听。
 */

import React from 'react';
import { Volume2 } from 'lucide-react';
import { guitarAudio } from '../core/audio-engine';
import type { GuitarChordVoicing } from '../core/chords';

interface ChordDiagramProps {
  symbol: string;
  voicing: GuitarChordVoicing;
  compact?: boolean;
}

export const ChordDiagram: React.FC<ChordDiagramProps> = React.memo(function ChordDiagram({
  symbol,
  voicing,
  compact = false,
}) {
  const positiveFrets = voicing.fretsLowToHigh.filter((f) => f > 0);
  const minFret = positiveFrets.length > 0 ? Math.min(...positiveFrets) : 1;
  const maxFret = positiveFrets.length > 0 ? Math.max(...positiveFrets) : 4;
  // 若最高品不超过 4 品，则直接从 1 品琴枕起画，直观易懂
  const baseFret = maxFret <= 4 ? 1 : minFret;
  const visibleFrets = 4;

  const width = compact ? 152 : 176;
  const height = compact ? 162 : 186;
  const leftX = 38;
  const rightX = width - 18;
  const topY = 34;
  const bottomY = height - 22;
  const colStep = (rightX - leftX) / 5;
  const rowStep = (bottomY - topY) / visibleFrets;

  const isFallbackOnly = voicing.fretsLowToHigh.every((f) => f === -1);

  const handleStrum = () => {
    guitarAudio.strumChord(voicing.midis, { duration: 2.0, velocity: 0.78 });
  };

  return (
    <div className="studio-card rounded-xl p-3.5 flex flex-col justify-between gap-2 transition-colors hover:border-[#D9A05B]/35">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-[#F5F3EE]">{symbol}</div>
          <div className="text-[11px] text-[#8E96A8]">{voicing.name}</div>
          <div className="font-mono-num text-[10px] text-[#D9A05B]/85">{voicing.shapeLabel}</div>
        </div>
        <button
          type="button"
          onClick={handleStrum}
          title="扫弦试听该把位"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#D9A05B] transition hover:bg-[#D9A05B] hover:text-[#0B0C0F] cursor-pointer"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>

      {isFallbackOnly ? (
        <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-white/10 text-center text-xs text-[#8E96A8] px-3">
          当前非常规调弦请点击右上角试听精确柱式和弦
        </div>
      ) : (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto mx-auto max-w-[168px]">
          {/* 起始把位标号或琴枕粗线 */}
          {baseFret === 1 ? (
            <line x1={leftX - 1} y1={topY} x2={rightX + 1} y2={topY} stroke="#E8DFCF" strokeWidth={4} />
          ) : (
            <text
              x={leftX - 10}
              y={topY + rowStep * 0.6}
              textAnchor="end"
              className="font-mono-num"
              fontSize="11"
              fontWeight="700"
              fill="#D9A05B"
            >
              {baseFret}fr
            </text>
          )}

          {/* 横向品丝线 */}
          {Array.from({ length: visibleFrets + 1 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1={leftX}
              y1={topY + i * rowStep}
              x2={rightX}
              y2={topY + i * rowStep}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={i === 0 ? 1.5 : 1}
            />
          ))}

          {/* 6 根竖向琴弦（左=6弦低音，右=1弦高音） */}
          {Array.from({ length: 6 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={leftX + i * colStep}
              y1={topY}
              x2={leftX + i * colStep}
              y2={bottomY}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1.6 - i * 0.14}
            />
          ))}

          {/* 横按标记 */}
          {voicing.barreFret !== undefined &&
            voicing.barreFret >= baseFret &&
            voicing.barreFret < baseFret + visibleFrets && (() => {
              const barreRow = voicing.barreFret - baseFret;
              const barreStrings = voicing.fretsLowToHigh
                .map((f, idx) => (f === voicing.barreFret ? idx : -1))
                .filter((idx) => idx >= 0);
              if (barreStrings.length < 2) return null;
              const startCol = Math.min(...barreStrings);
              const endCol = Math.max(...barreStrings);
              const y = topY + (barreRow + 0.5) * rowStep;
              return (
                <line
                  x1={leftX + startCol * colStep}
                  y1={y}
                  x2={leftX + endCol * colStep}
                  y2={y}
                  stroke="#D9A05B"
                  strokeWidth={13}
                  strokeLinecap="round"
                  opacity={0.35}
                />
              );
            })()}

          {/* 每根弦的 × / ○ / 按弦圆点 */}
          {voicing.fretsLowToHigh.map((fret, idx) => {
            const x = leftX + idx * colStep;
            const finger = voicing.fingersLowToHigh[idx];
            if (fret === -1) {
              return (
                <text
                  key={`mute-${idx}`}
                  x={x}
                  y={topY - 11}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="#6E7687"
                >
                  ×
                </text>
              );
            }
            if (fret === 0) {
              return (
                <circle
                  key={`open-${idx}`}
                  cx={x}
                  cy={topY - 14}
                  r={4.2}
                  fill="none"
                  stroke="#D9A05B"
                  strokeWidth={1.5}
                />
              );
            }
            const relRow = fret - baseFret;
            if (relRow < 0 || relRow >= visibleFrets) return null;
            const cy = topY + (relRow + 0.5) * rowStep;
            return (
              <g key={`dot-${idx}`}>
                <circle cx={x} cy={cy} r={8.5} fill="#D9A05B" stroke="#F8E2BC" strokeWidth={1.2} />
                {finger > 0 && (
                  <text
                    x={x}
                    y={cy + 3.5}
                    textAnchor="middle"
                    className="font-mono-num"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#0B0C0F"
                  >
                    {finger}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
});
