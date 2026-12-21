/**
 * 交互式五度圈（Circle of Fifths）大师工坊
 *
 * 设计说明：
 * 1. 借鉴 Muted.io 与 Fifths.io 的极简视觉逻辑，用高精度双环 SVG 呈现 12 大调外环与 12 关系小调内环。
 * 2. 选中任意主调即自动框出顺阶 6 和弦扇区（外环 IV-I-V，内环 ii-vi-iii）+ 精确七级减三和弦，
 *    支持叠加显示 ii→V→I 逆时针解决路径与 180° 三全音代理轴线。
 * 3. 右侧实时联动标准五线谱高音谱表调号 SVG、顺阶和弦试听、一键同步至指板/级数模块，以及五度圈速答测验。
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  GitBranch,
  HelpCircle,
  Shuffle,
  Volume2,
} from 'lucide-react';
import { guitarAudio } from '../../core/audio-engine';
import {
  buildDiatonicChords,
  generateVerifiedVoicings,
  type KeyModeType,
} from '../../core/chords';
import {
  CIRCLE_OF_FIFTHS,
  type CircleOfFifthsEntry,
  getCircleNeighbors,
  TREBLE_FLAT_STAFF_STEPS,
  TREBLE_SHARP_STAFF_STEPS,
} from '../../core/circle-of-fifths';
import { getRootById } from '../../core/music-theory';
import type { TuningPreset } from '../../core/tunings';

interface CircleOfFifthsViewProps {
  tuning: TuningPreset;
  onJumpToScale: (rootId: string, scaleId: string) => void;
  onJumpToDegrees: (rootId: string, mode: KeyModeType) => void;
}

type OverlayMode = 'diatonic' | 'ii-v-i' | 'tritone';

interface QuizQuestion {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

/**
 * 极坐标转笛卡尔坐标（0° 位于正上方 12 点方向，顺时针增加）
 */
function polarToXY(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/**
 * 生成圆环扇区 SVG path 字符串
 */
function describeAnnularSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToXY(cx, cy, outerR, startDeg);
  const p2 = polarToXY(cx, cy, outerR, endDeg);
  const p3 = polarToXY(cx, cy, innerR, endDeg);
  const p4 = polarToXY(cx, cy, innerR, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

/**
 * 精准高音谱表调号 SVG 组件（严格遵循标准五线谱线间位置）
 */
const KeySignatureStaff: React.FC<{ entry: CircleOfFifthsEntry }> = React.memo(
  function KeySignatureStaff({ entry }) {
    const count = entry.signatureCount;
    const isSharp = count > 0;
    const absCount = Math.abs(count);
    const steps = isSharp ? TREBLE_SHARP_STAFF_STEPS : TREBLE_FLAT_STAFF_STEPS;

    // 5 条线从底线(step 0 = E4) 到顶线(step 8 = F5)，每半步 5.5px，预留充足上方空间给 G5 升号
    const bottomLineY = 78;
    const halfStepPx = 5.5;
    const stepToY = (step: number) => bottomLineY - step * halfStepPx;

    return (
      <svg viewBox="0 0 264 104" className="w-full max-w-[264px] h-auto" aria-label="五线谱调号">
        <rect x={0} y={0} width={264} height={104} rx={10} fill="#0D0F15" stroke="rgba(255,255,255,0.06)" />
        {/* 五条标准谱线（step 0, 2, 4, 6, 8） */}
        {[0, 2, 4, 6, 8].map((step) => (
          <line
            key={step}
            x1={16}
            y1={stepToY(step)}
            x2={248}
            y2={stepToY(step)}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.1}
          />
        ))}
        {/* 高音谱号标识（定位 G4 第二线中心） */}
        <text x={24} y={76} fontSize="48" fill="#D9A05B" opacity={0.9}>
          𝄞
        </text>
        {/* 调号升降记号 */}
        {absCount === 0 ? (
          <text x={148} y={59} textAnchor="middle" fontSize="12" fill="#8E96A8">
            无升降号（全自然音）
          </text>
        ) : (
          Array.from({ length: absCount }, (_, i) => {
            const x = 76 + i * 22;
            const centerY = stepToY(steps[i]);
            return (
              <text
                key={`sig-${i}`}
                x={x}
                y={isSharp ? centerY : centerY - 2.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="19"
                fontWeight="700"
                fill="#F5CE93"
              >
                {isSharp ? '♯' : '♭'}
              </text>
            );
          })
        )}
      </svg>
    );
  },
);

/**
 * 生成随机五度圈乐理速答题
 */
function buildCircleQuizQuestion(): QuizQuestion {
  const idx = Math.floor(Math.random() * 12);
  const entry = CIRCLE_OF_FIFTHS[idx];
  const neighbors = getCircleNeighbors(idx);
  const type = Math.floor(Math.random() * 4);

  const pickDistractors = (correct: string, pool: string[]): string[] => {
    const others = pool.filter((item) => item !== correct);
    const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
    return [correct, ...shuffled].sort(() => Math.random() - 0.5);
  };

  if (type === 0) {
    const answer = entry.signatureLabel;
    const pool = CIRCLE_OF_FIFTHS.map((e) => e.signatureLabel);
    return {
      prompt: `${entry.majorDisplay} 大调（关系小调 ${entry.minorDisplay}）的调号包含几个升降号？`,
      options: pickDistractors(answer, pool),
      answer,
      explanation: `${entry.majorDisplay} 大调位于五度圈第 ${idx === 0 ? 12 : idx} 点方向，调号为 ${entry.signatureLabel}。`,
    };
  }

  if (type === 1) {
    const answer = entry.minorDisplay;
    const pool = CIRCLE_OF_FIFTHS.map((e) => e.minorDisplay);
    return {
      prompt: `${entry.majorDisplay} 大调的关系小调（同调号内环）是哪一个？`,
      options: pickDistractors(answer, pool),
      answer,
      explanation: `关系小调位于大调下方小三度（即 vi 级），${entry.majorDisplay} 大调的关系小调是 ${entry.minorDisplay}。`,
    };
  }

  if (type === 2) {
    const dom = CIRCLE_OF_FIFTHS[neighbors.dominantIndex];
    const answer = dom.majorDisplay;
    const pool = CIRCLE_OF_FIFTHS.map((e) => e.majorDisplay);
    return {
      prompt: `${entry.majorDisplay} 大调的五级属和弦（顺时针纯五度下一格）是？`,
      options: pickDistractors(answer, pool),
      answer,
      explanation: `五度圈顺时针前进一格即纯五度上方：${entry.majorDisplay} → ${dom.majorDisplay}。`,
    };
  }

  const tritone = CIRCLE_OF_FIFTHS[neighbors.tritoneIndex];
  const answer = `${tritone.majorDisplay}7`;
  const pool = CIRCLE_OF_FIFTHS.map((e) => `${e.majorDisplay}7`);
  return {
    prompt: `${entry.majorDisplay}7 的三全音代理属和弦（圆盘正对面 180°）是？`,
    options: pickDistractors(answer, pool),
    answer,
    explanation: `${entry.majorDisplay}7 与 ${tritone.majorDisplay}7 共享完全相同的三音与七音（互换位置），在五度圈上呈 180° 正对。`,
  };
}

export const CircleOfFifthsView: React.FC<CircleOfFifthsViewProps> = ({
  tuning,
  onJumpToScale,
  onJumpToDegrees,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [focusRing, setFocusRing] = useState<'major' | 'minor'>('major');
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('diatonic');

  // 测验状态
  const [quizOpen, setQuizOpen] = useState<boolean>(false);
  const [question, setQuestion] = useState<QuizQuestion>(() => buildCircleQuizQuestion());
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0,
  });

  const entry = CIRCLE_OF_FIFTHS[selectedIndex];
  const neighbors = useMemo(() => getCircleNeighbors(selectedIndex), [selectedIndex]);

  const activeRootId = focusRing === 'major' ? entry.majorRootId : entry.minorRootId;
  const activeRoot = useMemo(() => getRootById(activeRootId), [activeRootId]);
  const diatonicChords = useMemo(
    () => buildDiatonicChords(activeRoot, focusRing === 'major' ? 'major' : 'natural-minor'),
    [activeRoot, focusRing],
  );

  const auditionWedge = (idx: number, ring: 'major' | 'minor') => {
    setSelectedIndex(idx);
    setFocusRing(ring);
    const targetEntry = CIRCLE_OF_FIFTHS[idx];
    const rootOpt = getRootById(ring === 'major' ? targetEntry.majorRootId : targetEntry.minorRootId);
    const voicings = generateVerifiedVoicings(
      tuning,
      rootOpt.pitchClass,
      ring === 'major' ? 'maj' : 'min',
    );
    if (voicings[0]) {
      guitarAudio.strumChord(voicings[0].midis, { duration: 1.85, velocity: 0.78 });
    }
  };

  // 五度圈几何参数
  const cx = 240;
  const cy = 240;
  const outerR = 206;
  const midR = 140;
  const innerR = 82;

  const isNeighborDiatonic = (idx: number): boolean =>
    idx === neighbors.subdominantIndex ||
    idx === neighbors.tonicIndex ||
    idx === neighbors.dominantIndex;

  // ii → V → I 路径三点坐标（以当前大调为例：内环左 ii → 外环右 V → 外环中 I）
  const iiPos = polarToXY(cx, cy, (midR + innerR) / 2, neighbors.subdominantIndex * 30);
  const vPos = polarToXY(cx, cy, (outerR + midR) / 2, neighbors.dominantIndex * 30);
  const iPos = polarToXY(cx, cy, (outerR + midR) / 2, neighbors.tonicIndex * 30);
  const tritonePos = polarToXY(cx, cy, (outerR + midR) / 2, neighbors.tritoneIndex * 30);

  const handleAnswerQuiz = (opt: string) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(opt);
    setQuizScore((prev) => ({
      correct: prev.correct + (opt === question.answer ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNextQuestion = () => {
    setQuestion(buildCircleQuizQuestion());
    setSelectedAnswer(null);
  };

  return (
    <div className="space-y-6">
      {/* 顶部栏 */}
      <div className="studio-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium tracking-widest uppercase text-[#D9A05B]">
            Interactive Circle of Fifths · 交互式五度圈
          </div>
          <h2 className="mt-1 text-2xl font-semibold text-[#F5F3EE]">
            一目了然掌握 12 调号、顺阶和声邻居与五度下行引力
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0F1117] p-1">
            {(
              [
                { id: 'diatonic', label: '顺阶六和弦扇区', icon: Compass },
                { id: 'ii-v-i', label: 'ii → V → I 路径', icon: GitBranch },
                { id: 'tritone', label: '180° 三全音代理', icon: Shuffle },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOverlayMode(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                    overlayMode === m.id
                      ? 'bg-[#D9A05B] text-[#0B0C0F]'
                      : 'text-[#9BA3B4] hover:text-[#F5F3EE]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {m.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setQuizOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-semibold transition cursor-pointer ${
              quizOpen
                ? 'border-[#D9A05B] bg-[#D9A05B]/18 text-[#F8D6A1]'
                : 'border-white/10 bg-white/[0.04] text-[#D8DFEC] hover:border-[#D9A05B]/45'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" /> {quizOpen ? '关闭五度圈测验' : '五度圈速答测验'}
          </button>
        </div>
      </div>

      {/* 主体双栏：左五度圈交互圆盘 + 右调性解剖与顺阶联动 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 左侧高精度 SVG 双环五度圈 */}
        <div className="studio-card rounded-2xl p-5 xl:col-span-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between text-xs text-[#8E96A8] mb-2">
            <span>↺ 逆时针：纯四度 / 降号增多（爵士五度下行方向）</span>
            <span>顺时针：纯五度 / 升号增多 ↻</span>
          </div>

          <svg
            viewBox="0 0 480 480"
            className="w-full max-w-[470px] h-auto select-none"
            role="img"
            aria-label="交互式五度圈"
          >
            {/* 柔和外圈光环 */}
            <circle
              cx={cx}
              cy={cy}
              r={outerR + 12}
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={1}
            />

            {/* 12 个外环大调扇区 + 12 个内环关系小调扇区 */}
            {CIRCLE_OF_FIFTHS.map((item) => {
              const startDeg = item.index * 30 - 15;
              const endDeg = item.index * 30 + 15;
              const midDeg = item.index * 30;
              const isSelectedMajor = item.index === selectedIndex && focusRing === 'major';
              const isSelectedMinor = item.index === selectedIndex && focusRing === 'minor';
              const inDiatonicSlice = overlayMode === 'diatonic' && isNeighborDiatonic(item.index);
              const isTritoneTarget = overlayMode === 'tritone' && item.index === neighbors.tritoneIndex;

              const outerPath = describeAnnularSector(cx, cy, midR, outerR, startDeg, endDeg);
              const innerPath = describeAnnularSector(cx, cy, innerR, midR, startDeg, endDeg);
              const outerTextPos = polarToXY(cx, cy, (outerR + midR) / 2, midDeg);
              const innerTextPos = polarToXY(cx, cy, (midR + innerR) / 2, midDeg);
              const sigPos = polarToXY(cx, cy, outerR + 18, midDeg);

              // 计算大调顺阶罗马数字微标（IV / I / V 及内环 ii / vi / iii）
              let outerDegreeTag = '';
              let innerDegreeTag = '';
              if (inDiatonicSlice) {
                if (item.index === neighbors.subdominantIndex) {
                  outerDegreeTag = 'IV';
                  innerDegreeTag = 'ii';
                } else if (item.index === neighbors.tonicIndex) {
                  outerDegreeTag = 'I';
                  innerDegreeTag = 'vi';
                } else if (item.index === neighbors.dominantIndex) {
                  outerDegreeTag = 'V';
                  innerDegreeTag = 'iii';
                }
              }

              return (
                <g key={item.index}>
                  {/* 外圈调号简写 */}
                  <text
                    x={sigPos.x}
                    y={sigPos.y + 3.5}
                    textAnchor="middle"
                    className="font-mono-num"
                    fontSize="9.5"
                    fill={item.index === selectedIndex ? '#D9A05B' : '#656D7F'}
                  >
                    {item.signatureCount === 0
                      ? '0'
                      : item.signatureCount > 0
                        ? `${item.signatureCount}♯`
                        : `${Math.abs(item.signatureCount)}♭`}
                  </text>

                  {/* 外环大调扇区 */}
                  <path
                    d={outerPath}
                    onClick={() => auditionWedge(item.index, 'major')}
                    fill={
                      isSelectedMajor
                        ? '#D9A05B'
                        : isTritoneTarget
                          ? 'rgba(212, 110, 90, 0.35)'
                          : inDiatonicSlice
                            ? 'rgba(217, 160, 91, 0.18)'
                            : '#151822'
                    }
                    stroke={
                      isSelectedMajor
                        ? '#FFE4B9'
                        : inDiatonicSlice
                          ? 'rgba(217, 160, 91, 0.55)'
                          : 'rgba(255,255,255,0.08)'
                    }
                    strokeWidth={isSelectedMajor ? 2 : 1}
                    className="cursor-pointer transition-colors hover:brightness-125"
                  />
                  <text
                    x={outerTextPos.x}
                    y={outerTextPos.y + (outerDegreeTag ? 1 : 5)}
                    textAnchor="middle"
                    className="font-mono-num pointer-events-none"
                    fontSize="15"
                    fontWeight="700"
                    fill={isSelectedMajor ? '#0B0C0F' : '#F3F5FA'}
                  >
                    {item.majorDisplay}
                  </text>
                  {outerDegreeTag && (
                    <text
                      x={outerTextPos.x}
                      y={outerTextPos.y + 15}
                      textAnchor="middle"
                      className="font-mono-num pointer-events-none"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={isSelectedMajor ? '#3E2B11' : '#D9A05B'}
                    >
                      {outerDegreeTag}
                    </text>
                  )}

                  {/* 内环关系小调扇区 */}
                  <path
                    d={innerPath}
                    onClick={() => auditionWedge(item.index, 'minor')}
                    fill={
                      isSelectedMinor
                        ? '#5B8EC9'
                        : inDiatonicSlice
                          ? 'rgba(91, 142, 201, 0.16)'
                          : '#10131B'
                    }
                    stroke={
                      isSelectedMinor
                        ? '#C2DCFA'
                        : inDiatonicSlice
                          ? 'rgba(91, 142, 201, 0.45)'
                          : 'rgba(255,255,255,0.07)'
                    }
                    strokeWidth={isSelectedMinor ? 2 : 1}
                    className="cursor-pointer transition-colors hover:brightness-125"
                  />
                  <text
                    x={innerTextPos.x}
                    y={innerTextPos.y + (innerDegreeTag ? 1 : 4)}
                    textAnchor="middle"
                    className="font-mono-num pointer-events-none"
                    fontSize="11.5"
                    fontWeight="600"
                    fill={isSelectedMinor ? '#FFFFFF' : '#B7C0D1'}
                  >
                    {item.minorDisplay}
                  </text>
                  {innerDegreeTag && (
                    <text
                      x={innerTextPos.x}
                      y={innerTextPos.y + 13}
                      textAnchor="middle"
                      className="font-mono-num pointer-events-none"
                      fontSize="8.8"
                      fontWeight="600"
                      fill={isSelectedMinor ? '#E1EEFF' : '#85B3E6'}
                    >
                      {innerDegreeTag}
                    </text>
                  )}
                </g>
              );
            })}

            {/* 叠加路径：ii → V → I 五度下行箭线 */}
            {overlayMode === 'ii-v-i' && (
              <g className="pointer-events-none">
                <line
                  x1={iiPos.x}
                  y1={iiPos.y}
                  x2={vPos.x}
                  y2={vPos.y}
                  stroke="#5B8EC9"
                  strokeWidth={2.2}
                  strokeDasharray="5 4"
                />
                <line
                  x1={vPos.x}
                  y1={vPos.y}
                  x2={iPos.x}
                  y2={iPos.y}
                  stroke="#D9A05B"
                  strokeWidth={2.6}
                />
                <circle cx={iiPos.x} cy={iiPos.y} r={5} fill="#5B8EC9" />
                <circle cx={vPos.x} cy={vPos.y} r={5} fill="#D46E5A" />
                <circle cx={iPos.x} cy={iPos.y} r={6} fill="#D9A05B" />
              </g>
            )}

            {/* 叠加路径：180° 三全音代理中轴线 */}
            {overlayMode === 'tritone' && (
              <g className="pointer-events-none">
                <line
                  x1={iPos.x}
                  y1={iPos.y}
                  x2={tritonePos.x}
                  y2={tritonePos.y}
                  stroke="#D46E5A"
                  strokeWidth={2.4}
                  strokeDasharray="6 4"
                />
                <circle cx={iPos.x} cy={iPos.y} r={5.5} fill="#D9A05B" />
                <circle cx={tritonePos.x} cy={tritonePos.y} r={5.5} fill="#D46E5A" />
              </g>
            )}

            {/* 圆心信息仪表盘 */}
            <circle cx={cx} cy={cy} r={innerR - 4} fill="#0B0D12" stroke="rgba(255,255,255,0.08)" />
            <text
              x={cx}
              y={cy - 18}
              textAnchor="middle"
              fontSize="10.5"
              fill="#8E96A8"
            >
              {focusRing === 'major' ? '当前大调' : '当前关系小调'}
            </text>
            <text
              x={cx}
              y={cy + 12}
              textAnchor="middle"
              className="font-mono-num"
              fontSize="30"
              fontWeight="700"
              fill={focusRing === 'major' ? '#D9A05B' : '#7EB0E6'}
            >
              {focusRing === 'major' ? entry.majorDisplay : entry.minorDisplay}
            </text>
            <text
              x={cx}
              y={cy + 34}
              textAnchor="middle"
              fontSize="10.5"
              fill="#9AA3B5"
            >
              {entry.signatureLabel}
            </text>
          </svg>
        </div>

        {/* 右侧：五线谱调号 + 和声家族 + 吉他实战提示 + 跨模块一键跳转 */}
        <div className="xl:col-span-6 space-y-5">
          <div className="studio-card rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs text-[#D9A05B] font-medium">
                  Key Signature & Diatonic Family · 调号与顺阶家族
                </div>
                <h3 className="text-2xl font-bold text-[#F5F3EE]">
                  {entry.majorDisplay} 大调 / {entry.minorDisplay} 关系小调
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9DA5B5]">
                  <span>调号：{entry.signatureLabel}</span>
                  <span>·</span>
                  <span>七级减三和弦：{entry.diminishedSymbol}</span>
                  {entry.enharmonicMajor && (
                    <>
                      <span>·</span>
                      <span>等音调：{entry.enharmonicMajor} / {entry.enharmonicMinor}</span>
                    </>
                  )}
                </div>
              </div>

              {/* 精准五线谱调号 SVG */}
              <KeySignatureStaff entry={entry} />
            </div>

            {/* 调内 7 个顺阶和弦一键点击试听 */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#8E96A8]">
                <span>
                  {focusRing === 'major' ? `${entry.majorDisplay} 大调` : `${entry.minorDisplay} 自然小调`} 全部顺阶和弦（点击即扫弦试听）
                </span>
                <span className="font-mono-num">
                  三全音代理：{CIRCLE_OF_FIFTHS[neighbors.tritoneIndex].majorDisplay}7
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {diatonicChords.map((c) => (
                  <button
                    key={`cof-ch-${c.degree}`}
                    type="button"
                    onClick={() => {
                      const v = generateVerifiedVoicings(tuning, c.root.pitchClass, c.triadQuality)[0];
                      if (v) guitarAudio.strumChord(v.midis, { duration: 1.7, velocity: 0.78 });
                    }}
                    className="group rounded-xl border border-white/[0.08] bg-[#0F1117] p-2.5 text-center transition hover:border-[#D9A05B] cursor-pointer"
                  >
                    <div className="font-mono-num text-[10px] text-[#D9A05B]">{c.triadRoman}</div>
                    <div className="mt-0.5 text-sm font-bold text-[#F5F3EE]">{c.triadSymbol}</div>
                    <Volume2 className="mx-auto mt-1 h-3 w-3 text-[#6E7687] group-hover:text-[#D9A05B]" />
                  </button>
                ))}
              </div>
            </div>

            {/* 吉他实用把位建议 */}
            <div className="rounded-xl border border-white/[0.06] bg-[#0E1016] p-4 space-y-1">
              <div className="text-xs font-semibold text-[#F4CE97]">吉他指板实战洞察</div>
              <p className="text-sm leading-relaxed text-[#C2C9D6]">{entry.guitarTip}</p>
            </div>

            {/* 跨模块无缝联动按钮（借鉴 Strumly / Fifths.io 最受好评的动线） */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  onJumpToScale(
                    activeRoot.id,
                    focusRing === 'major' ? 'ionian' : 'aeolian',
                  )
                }
                className="flex items-center justify-between rounded-xl border border-[#D9A05B]/45 bg-[#D9A05B]/12 px-4 py-3 text-left transition hover:bg-[#D9A05B]/22 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-[#F8D6A1]">
                    在音阶指板中查看 {activeRoot.displayName} {focusRing === 'major' ? '大调' : '小调'}
                  </div>
                  <div className="text-[11px] text-[#B8A58A]">联动 CAGED / 3NPS 把位练习</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#D9A05B]" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onJumpToDegrees(
                    activeRoot.id,
                    focusRing === 'major' ? 'major' : 'natural-minor',
                  )
                }
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-[#D9A05B]/45 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-[#F5F3EE]">
                    在级数实验室练习 {activeRoot.displayName} 调和弦进行
                  </div>
                  <div className="text-[11px] text-[#8E96A8]">查看校验和弦图与伴奏循环</div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#9BA3B4]" />
              </button>
            </div>
          </div>

          {/* 折叠/展开式五度圈乐理速答测验 */}
          {quizOpen && (
            <div className="studio-card rounded-2xl p-5 space-y-4 border-[#D9A05B]/35">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F5CE93]">五度圈核心乐理速答</span>
                <span className="font-mono-num text-xs text-[#9BA3B4]">
                  得分 {quizScore.correct} / {quizScore.total}
                </span>
              </div>

              <div className="text-base font-medium text-[#F5F3EE]">{question.prompt}</div>

              <div className="grid grid-cols-2 gap-2.5">
                {question.options.map((opt) => {
                  const isCorrectOpt = opt === question.answer;
                  const isPicked = selectedAnswer === opt;
                  let btnStyle =
                    'border-white/10 bg-[#0F1117] text-[#E6EBF4] hover:border-[#D9A05B]/60';
                  if (selectedAnswer !== null) {
                    if (isCorrectOpt) {
                      btnStyle = 'border-[#3FA47B] bg-[#3FA47B]/20 text-[#E5FFF2]';
                    } else if (isPicked) {
                      btnStyle = 'border-[#C9544D] bg-[#C9544D]/20 text-[#FFD5D2]';
                    } else {
                      btnStyle = 'border-white/[0.05] bg-[#0F1117] text-[#697183]';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition text-left cursor-pointer ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0E1016] px-4 py-3 text-xs">
                  <span className="text-[#CBD2DF]">{question.explanation}</span>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="rounded-lg bg-[#D9A05B] px-3.5 py-1.5 font-semibold text-[#0B0C0F] cursor-pointer"
                  >
                    下一题
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
