/**
 * 专业吉他调音器与声学自检弹窗（麦克风实时拾音 + 参考标准音 + 多采样 YIN 校准）
 *
 * 设计说明：
 * 1. 「麦克风实时校音」内置高精度半圆音分仪表盘（-50¢ .. 0¢ .. +50¢），自动匹配当前调弦的 6 根目标弦并给出旋紧/放松提示。
 * 2. 「参考标准音发声」支持点击 6 根弦试听绝对精准的 A4=440Hz 参考音。
 * 3. 「音源 YIN 自检」一键验证全部 4 套本地真实 MP3 多采样基频精度。
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Mic,
  MicOff,
  Volume2,
  X,
} from 'lucide-react';
import { guitarAudio } from '../core/audio-engine';
import { buildStringsForTuning, type TuningPreset } from '../core/tunings';
import { useMicTuner } from '../hooks/useMicTuner';

interface TunerCalibrationModalProps {
  open: boolean;
  tuning: TuningPreset;
  onClose: () => void;
}

type TunerTab = 'mic' | 'reference' | 'calibration';

const PACK_LABELS: Record<string, string> = {
  electric: '电吉他多采样 (17音)',
  acoustic: '钢弦木吉他半音级采样 (37音)',
  nylon: '古典尼龙弦采样 (29音)',
  bass: '电贝斯多采样 (17音)',
};

export const TunerCalibrationModal: React.FC<TunerCalibrationModalProps> = ({
  open,
  tuning,
  onClose,
}) => {
  const [tab, setTab] = useState<TunerTab>('mic');
  const [verifying, setVerifying] = useState(false);
  const [report, setReport] = useState<
    Record<string, { expectedHz: number; measuredHz: number | null; semitoneCorrection: number }>
  >(() => guitarAudio.getCalibrationReport());
  const [activeString, setActiveString] = useState<number | null>(null);
  const pluckTimerRef = useRef<number | null>(null);

  const mic = useMicTuner(tuning);

  // 关闭弹窗或切换标签时自动释放麦克风（含权限请求阶段），避免后台持续占用
  useEffect(() => {
    if (!open && (mic.status === 'listening' || mic.status === 'requesting')) {
      mic.stop();
    }
  }, [open, mic]);

  useEffect(() => {
    return () => {
      if (pluckTimerRef.current !== null) {
        window.clearTimeout(pluckTimerRef.current);
      }
    };
  }, []);

  // 支持按 Escape 键快速关闭调音器弹窗
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        mic.stop();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mic, onClose]);

  if (!open) return null;

  const strings = [...buildStringsForTuning(tuning)].reverse(); // 6弦低音 → 1弦高音

  const handlePluckReference = (stringNumber: number, midi: number) => {
    setActiveString(stringNumber);
    guitarAudio.playGuitarNote({ midi, duration: 2.8, velocity: 0.9 });
    if (pluckTimerRef.current !== null) {
      window.clearTimeout(pluckTimerRef.current);
    }
    pluckTimerRef.current = window.setTimeout(() => {
      setActiveString((prev) => (prev === stringNumber ? null : prev));
      pluckTimerRef.current = null;
    }, 1200);
  };

  const handleVerifyAllPacks = async () => {
    setVerifying(true);
    try {
      guitarAudio.ensureContext();
      await Promise.all([
        guitarAudio.loadPack('electric'),
        guitarAudio.loadPack('acoustic'),
        guitarAudio.loadPack('nylon'),
        guitarAudio.loadPack('bass'),
      ]);
      setReport(guitarAudio.getCalibrationReport());
    } finally {
      setVerifying(false);
    }
  };

  // 计算半圆表盘指针角度（-50¢ => -72°, 0¢ => 0°, +50¢ => +72°）
  const displayCents = mic.reading
    ? Math.max(-50, Math.min(50, mic.reading.centsFromTargetString ?? mic.reading.cents))
    : 0;
  const needleAngleDeg = (displayCents / 50) * 72;
  const isInTune = mic.reading !== null && Math.abs(displayCents) <= 5;

  const tuningGuidance = !mic.reading
    ? mic.status === 'listening'
      ? '请拨响任意一根琴弦，保持自然延音…'
      : '点击下方按钮开启麦克风实时拾音校音'
    : isInTune
      ? '音准精准锁定 ✓'
      : displayCents < 0
        ? `偏低 ${Math.abs(displayCents)} 音分 · 请旋紧弦钮 ↑`
        : `偏高 +${displayCents} 音分 · 请略放松弦钮 ↓`;

  const handleClose = () => {
    mic.stop();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={handleClose}
    >
      <div
        className="studio-card w-full max-w-2xl rounded-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-widest text-[#D9A05B]">
              Studio Chromatic Tuner · A4 = 440.00 Hz
            </div>
            <h3 className="mt-1 text-xl font-semibold text-[#F5F3EE]">
              吉他调音器与声学自检 · {tuning.name} ({tuning.shortLabel})
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="关闭调音器"
            className="rounded-lg border border-white/10 p-1.5 text-[#9BA3B4] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 模式选项卡 */}
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0D0F15] p-1 text-xs">
          {(
            [
              { id: 'mic', label: '麦克风实时拾音校音', icon: Mic },
              { id: 'reference', label: '参考标准音发声', icon: Volume2 },
              { id: 'calibration', label: '本地音源 YIN 自检', icon: Activity },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id !== 'mic' && (mic.status === 'listening' || mic.status === 'requesting')) {
                    mic.stop();
                  }
                  setTab(item.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-medium transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#D9A05B] text-[#0B0C0F]'
                    : 'text-[#9BA3B4] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: 麦克风实时拾音校音 */}
        {tab === 'mic' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0D0F15] p-5 flex flex-col items-center gap-3">
              {/* 半圆专业音分表盘 SVG */}
              <svg viewBox="0 0 320 158" className="w-full max-w-[320px] h-auto" aria-label="实时音分仪表盘">
                {/* 刻度底弧 */}
                <path
                  d="M 40 138 A 120 120 0 0 1 280 138"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                {/* 中心 ±5 音分精准绿区 */}
                <path
                  d="M 148 19 A 120 120 0 0 1 172 19"
                  fill="none"
                  stroke="#3FA47B"
                  strokeWidth={10}
                  strokeLinecap="round"
                  opacity={isInTune ? 1 : 0.45}
                />
                {/* 刻度标签 */}
                <text x={32} y={152} fontSize="10" fill="#7D8596" className="font-mono-num">
                  -50¢
                </text>
                <text x={160} y={11} textAnchor="middle" fontSize="10" fill="#4E9A7E" className="font-mono-num">
                  0¢
                </text>
                <text x={288} y={152} textAnchor="end" fontSize="10" fill="#7D8596" className="font-mono-num">
                  +50¢
                </text>

                {/* 平滑旋转外弧指针（沿外弧滑动，完全不遮挡中央音名读数） */}
                <g
                  transform={`rotate(${needleAngleDeg} 160 138)`}
                  style={{ transition: 'transform 110ms ease-out' }}
                >
                  <line
                    x1={160}
                    y1={42}
                    x2={160}
                    y2={14}
                    stroke={isInTune ? '#4E9A7E' : mic.reading ? '#D9A05B' : '#6A7284'}
                    strokeWidth={3.5}
                    strokeLinecap="round"
                  />
                  <polygon
                    points="160,46 155.5,38 164.5,38"
                    fill={isInTune ? '#4E9A7E' : mic.reading ? '#D9A05B' : '#6A7284'}
                  />
                </g>

                {/* 中央大号检测音名 */}
                <text
                  x={160}
                  y={96}
                  textAnchor="middle"
                  className="font-mono-num"
                  fontSize="36"
                  fontWeight="700"
                  fill={isInTune ? '#7CE2B7' : '#F5F3EE'}
                >
                  {mic.reading ? mic.reading.noteName : '—'}
                </text>
                <text
                  x={160}
                  y={116}
                  textAnchor="middle"
                  className="font-mono-num"
                  fontSize="12"
                  fill="#9BA3B4"
                >
                  {mic.reading ? `${mic.reading.frequency.toFixed(2)} Hz` : '等待信号输入'}
                </text>
              </svg>

              {/* 调音方向引导提示 */}
              <div
                className={`rounded-full border px-4 py-1 text-xs font-semibold ${
                  isInTune
                    ? 'border-[#3FA47B]/60 bg-[#3FA47B]/18 text-[#8CF0C5]'
                    : 'border-white/10 bg-white/[0.04] text-[#D7DCE7]'
                }`}
              >
                {tuningGuidance}
              </div>

              {/* 实时麦克风电平条 + 启动/停止开关 */}
              <div className="w-full flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-3.5">
                <div className="flex items-center gap-2.5 flex-1 min-w-[160px]">
                  <span className="text-[11px] text-[#8E96A8] shrink-0">拾音电平</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-[#D9A05B] transition-all duration-75"
                      style={{ width: `${Math.round(mic.signalLevel * 100)}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => (mic.status === 'listening' ? mic.stop() : void mic.start())}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    mic.status === 'listening'
                      ? 'bg-[#C9544D] text-white hover:bg-[#B2443E]'
                      : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
                  }`}
                >
                  {mic.status === 'listening' ? (
                    <>
                      <MicOff className="h-4 w-4" /> 停止麦克风拾音
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" /> {mic.status === 'requesting' ? '请求权限中…' : '开启麦克风实时校音'}
                    </>
                  )}
                </button>
              </div>

              {mic.errorMessage && (
                <div className="w-full rounded-xl border border-[#C9544D]/45 bg-[#C9544D]/12 px-3.5 py-2 text-xs text-[#FFC8C4]">
                  {mic.errorMessage}
                </div>
              )}
            </div>

            {/* 当前调弦 6 根目标弦自动匹配条 */}
            <div className="grid grid-cols-6 gap-2 text-center">
              {strings.map((s) => {
                const matched = mic.reading?.matchedStringNumber === s.stringNumber;
                return (
                  <div
                    key={`mic-str-${s.stringNumber}`}
                    className={`rounded-xl border p-2.5 transition ${
                      matched
                        ? isInTune
                          ? 'border-[#3FA47B] bg-[#3FA47B]/20'
                          : 'border-[#D9A05B] bg-[#D9A05B]/16'
                        : 'border-white/[0.07] bg-[#0F1117]'
                    }`}
                  >
                    <div className="text-[10px] text-[#8E96A8]">{s.stringNumber} 弦</div>
                    <div className="font-mono-num mt-0.5 text-sm font-bold text-[#F5F3EE]">
                      {s.openNoteName}
                    </div>
                    <div className="font-mono-num text-[10px] text-[#8E96A8]">
                      {s.openFrequency.toFixed(1)}Hz
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: 6 根空弦参考标准音发声 */}
        {tab === 'reference' && (
          <div className="space-y-2.5">
            <div className="text-xs text-[#8E96A8]">
              点击任意弦号即可持续发声（基准 A4 = 440.00 Hz，十二平均律）：
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {strings.map((s) => {
                const active = activeString === s.stringNumber;
                return (
                  <button
                    key={s.stringNumber}
                    type="button"
                    onClick={() => handlePluckReference(s.stringNumber, s.openMidi)}
                    className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#D9A05B] bg-[#D9A05B]/18'
                        : 'border-white/[0.08] bg-[#0F1117] hover:border-[#D9A05B]/55'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] text-[#8E96A8]">第 {s.stringNumber} 弦</div>
                      <div className="font-mono-num mt-0.5 text-xl font-bold text-[#F5F3EE]">
                        {s.openNoteName}
                      </div>
                      <div className="font-mono-num text-[11px] text-[#D9A05B]">
                        {s.openFrequency.toFixed(2)} Hz
                      </div>
                    </div>
                    <Volume2 className={`h-4 w-4 ${active ? 'text-[#D9A05B]' : 'text-[#6F7788]'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: 全部 4 套本地真实 MP3 采样声学自检 */}
        {tab === 'calibration' && (
          <div className="rounded-xl border border-white/[0.07] bg-[#0D0F15] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F3EE]">
                <Activity className="h-4 w-4 text-[#D9A05B]" />
                本地多采样音高 YIN 自相关实测校验
              </div>
              <button
                type="button"
                onClick={handleVerifyAllPacks}
                disabled={verifying}
                className="rounded-lg bg-[#D9A05B] px-3 py-1.5 text-xs font-semibold text-[#0B0C0F] hover:bg-[#E5B06D] disabled:opacity-60 cursor-pointer"
              >
                {verifying ? '正在解码校验…' : '立即校验全部 4 套音源'}
              </button>
            </div>

            {Object.keys(report).length === 0 ? (
              <div className="text-xs text-[#8E96A8]">
                点击右侧按钮解码全部本地 MP3 采样并自动检验真实基频（Hz）与八度偏移。
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {Object.entries(report).map(([pack, info]) => (
                  <div
                    key={pack}
                    className="rounded-lg border border-white/[0.06] bg-[#141720] p-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#E5EAF2]">{PACK_LABELS[pack] ?? pack}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#4E9A7E]" />
                    </div>
                    <div className="font-mono-num text-[11px] text-[#9BA3B4]">
                      基准 {info.expectedHz} Hz · 实测 {info.measuredHz ?? '—'} Hz · 补偿{' '}
                      <span className="text-[#D9A05B]">
                        {info.semitoneCorrection === 0 ? '0 半音 (原音精准)' : `${info.semitoneCorrection} 半音`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
