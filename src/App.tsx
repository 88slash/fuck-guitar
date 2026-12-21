/**
 * FRETSTUDIO 吉他臻境 — 主应用入口壳体
 *
 * 设计说明：
 * 1. 遵循“简洁、大气、零视觉噪音”的专业录音室美学，顶部单排导航清晰区隔七大核心练习板块
 *    （音阶、把位、八大传奇大师风格、指板特训、级数和声、五度圈、自定义练习日程），
 *    右上角常驻音色预设、调弦切换、实时麦克风调音器与主音量。
 * 2. 练习日程计时器托管于顶层，支持带着悬浮倒计时条跳入任意工坊模块实战跟练。
 * 3. 七大功能视图全部采用 React.lazy 按需懒加载，保证首屏秒开与低内存占用。
 */

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AudioWaveform,
  CalendarClock,
  Compass,
  Flame,
  GitMerge,
  Grid3X3,
  Layers,
  Music,
  Pause,
  Play,
  Sliders,
  Volume2,
} from 'lucide-react';
import { StudioSelect, type StudioSelectOption } from './components/StudioSelect';
import { TunerCalibrationModal } from './components/TunerCalibrationModal';
import { GUITAR_TONE_PRESETS, guitarAudio, type GuitarToneId } from './core/audio-engine';
import type { KeyModeType } from './core/chords';
import { getTuningById, TUNING_PRESETS } from './core/tunings';
import { useAudioEngine } from './hooks/useAudioEngine';
import { type LinkedModuleId, usePracticeRoutine } from './hooks/usePracticeRoutine';

const ScalePracticeView = React.lazy(() =>
  import('./features/scales/ScalePracticeView').then((m) => ({ default: m.ScalePracticeView })),
);
const PositionsPracticeView = React.lazy(() =>
  import('./features/positions/PositionsPracticeView').then((m) => ({
    default: m.PositionsPracticeView,
  })),
);
const MasterStylesView = React.lazy(() =>
  import('./features/styles/MasterStylesView').then((m) => ({ default: m.MasterStylesView })),
);
const FretboardPracticeView = React.lazy(() =>
  import('./features/fretboard/FretboardPracticeView').then((m) => ({
    default: m.FretboardPracticeView,
  })),
);
const DegreesPracticeView = React.lazy(() =>
  import('./features/degrees/DegreesPracticeView').then((m) => ({
    default: m.DegreesPracticeView,
  })),
);
const CircleOfFifthsView = React.lazy(() =>
  import('./features/circle-of-fifths/CircleOfFifthsView').then((m) => ({
    default: m.CircleOfFifthsView,
  })),
);
const PracticeRoutineView = React.lazy(() =>
  import('./features/routine/PracticeRoutineView').then((m) => ({
    default: m.PracticeRoutineView,
  })),
);

type NavSectionId = LinkedModuleId | 'routine';

const NAV_ITEMS: readonly {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'scales', label: '音阶', icon: Music },
  { id: 'positions', label: '把位', icon: GitMerge },
  { id: 'styles', label: '大师风格', icon: Flame },
  { id: 'fretboard', label: '指板特训', icon: Grid3X3 },
  { id: 'degrees', label: '级数和声', icon: Layers },
  { id: 'circle', label: '五度圈', icon: Compass },
  { id: 'routine', label: '练习日程', icon: CalendarClock },
];

function formatMiniClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavSectionId>('scales');
  const [tuningId, setTuningId] = useState<string>('standard');
  const [tunerOpen, setTunerOpen] = useState<boolean>(false);

  // 跨模块无缝跳转上下文
  const [scaleTarget, setScaleTarget] = useState<{ rootId: string; scaleId: string }>({
    rootId: 'A',
    scaleId: 'minor-pentatonic',
  });
  const [degreeTarget, setDegreeTarget] = useState<{ rootId: string; mode: KeyModeType }>({
    rootId: 'C',
    mode: 'major',
  });

  const { toneId, volume, isCurrentPackReady, setToneId, setVolume } = useAudioEngine();
  const routine = usePracticeRoutine();
  const tuning = useMemo(() => getTuningById(tuningId), [tuningId]);

  const toneOptions = useMemo<StudioSelectOption<GuitarToneId>[]>(
    () =>
      GUITAR_TONE_PRESETS.map((t) => ({
        value: t.id,
        label: t.name,
        description: t.subtitle,
      })),
    [],
  );

  const tuningOptions = useMemo<StudioSelectOption<string>[]>(
    () =>
      TUNING_PRESETS.map((tp) => ({
        value: tp.id,
        label: tp.name,
        triggerLabel: `${tp.name} (${tp.shortLabel})`,
        badge: tp.shortLabel,
        description: tp.description,
      })),
    [],
  );

  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    win.__verifyGuitarAudioPacks = async () => {
      guitarAudio.ensureContext();
      await Promise.all([
        guitarAudio.loadPack('electric'),
        guitarAudio.loadPack('acoustic'),
        guitarAudio.loadPack('nylon'),
        guitarAudio.loadPack('bass'),
      ]);
      return guitarAudio.getCalibrationReport();
    };
  }, []);

  const handleTabSwitch = useCallback(
    (nextTab: NavSectionId) => {
      guitarAudio.stopAll();
      if (nextTab !== 'routine') {
        routine.stopMetronome();
      }
      setActiveTab(nextTab);
    },
    [routine],
  );

  const handleJumpToScale = useCallback(
    (rootId: string, scaleId: string) => {
      guitarAudio.stopAll();
      routine.stopMetronome();
      setScaleTarget({ rootId, scaleId });
      setActiveTab('scales');
    },
    [routine],
  );

  const handleJumpToDegrees = useCallback(
    (rootId: string, mode: KeyModeType) => {
      guitarAudio.stopAll();
      routine.stopMetronome();
      setDegreeTarget({ rootId, mode });
      setActiveTab('degrees');
    },
    [routine],
  );

  const handleOpenTuner = useCallback(() => {
    guitarAudio.stopAll();
    routine.stopMetronome();
    setTunerOpen(true);
  }, [routine]);

  return (
    <div className="min-h-screen studio-shell-bg flex flex-col">
      {/* 顶部极简专业工作室导航栏 */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0B0C0F]/88 backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-3 py-2.5">
            {/* 品牌标识 */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D9A05B]/40 bg-gradient-to-br from-[#D9A05B]/25 to-transparent">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-[#D9A05B]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M4 6h16M4 10h16M4 14h16M4 18h16" opacity="0.45" />
                  <circle cx="9" cy="10" r="2.2" fill="currentColor" />
                  <circle cx="15" cy="14" r="2.2" fill="currentColor" />
                </svg>
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-bold tracking-tight text-[#F5F3EE]">
                    FRETSTUDIO
                  </span>
                  <span className="text-xs font-medium text-[#D9A05B]">吉他臻境</span>
                </div>
                <div className="text-[10px] tracking-wide text-[#7E8698]">
                  精准乐理 · 真实采样 · 八大师工坊
                </div>
              </div>
            </div>

            {/* 七大核心练习模块导航 */}
            <nav className="flex flex-wrap items-center gap-0.5 rounded-2xl border border-white/[0.07] bg-[#12141B] p-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSwitch(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#D9A05B] text-[#0B0C0F] font-semibold shadow-sm'
                        : 'text-[#9CA4B5] hover:text-[#F5F3EE] hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* 全局实时音色 + 调弦 + 麦克风调音器 + 主音量 */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <StudioSelect
                ariaLabel="选择吉他音色"
                value={toneId}
                options={toneOptions}
                onChange={setToneId}
                leadingIcon={<Sliders className="h-3.5 w-3.5 text-[#D9A05B]" />}
                trailingAdornment={
                  <span
                    title={isCurrentPackReady ? '本地真实多采样已就绪' : '点击发声即自动载入真实多采样'}
                    className={`h-2 w-2 rounded-full ${
                      isCurrentPackReady ? 'bg-[#4E9A7E]' : 'bg-[#D9A05B]/60'
                    }`}
                  />
                }
                menuMinWidth={270}
              />

              <StudioSelect
                ariaLabel="选择吉他调弦"
                value={tuningId}
                options={tuningOptions}
                onChange={setTuningId}
                tone="gold-text"
                mono
                menuMinWidth={290}
              />

              <button
                type="button"
                onClick={handleOpenTuner}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#12141B] px-2.5 py-1.5 text-xs font-medium text-[#E5EAF2] transition hover:border-[#D9A05B]/55 hover:text-[#F5CE93] cursor-pointer"
              >
                <AudioWaveform className="h-3.5 w-3.5 text-[#D9A05B]" />
                <span>调音器</span>
              </button>

              <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#12141B] px-2.5 py-1.5">
                <Volume2 className="h-3.5 w-3.5 text-[#9BA3B4]" />
                <input
                  type="range"
                  aria-label="主音量"
                  min={0}
                  max={1}
                  step={0.02}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-16 accent-[#D9A05B] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容舞台 */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-8 py-7">
        <Suspense
          fallback={
            <div className="studio-card rounded-2xl p-12 text-center text-sm text-[#8E96A8]">
              正在载入练习工坊模块…
            </div>
          }
        >
          {activeTab === 'scales' && (
            <ScalePracticeView
              tuning={tuning}
              initialRootId={scaleTarget.rootId}
              initialScaleId={scaleTarget.scaleId}
            />
          )}
          {activeTab === 'positions' && <PositionsPracticeView tuning={tuning} />}
          {activeTab === 'styles' && (
            <MasterStylesView
              tuning={tuning}
              toneId={toneId}
              shortcutsDisabled={tunerOpen}
              onChangeTuning={setTuningId}
              onChangeTone={setToneId}
              onJumpToScale={handleJumpToScale}
            />
          )}
          {activeTab === 'fretboard' && <FretboardPracticeView tuning={tuning} />}
          {activeTab === 'degrees' && (
            <DegreesPracticeView
              tuning={tuning}
              initialRootId={degreeTarget.rootId}
              initialMode={degreeTarget.mode}
            />
          )}
          {activeTab === 'circle' && (
            <CircleOfFifthsView
              tuning={tuning}
              onJumpToScale={handleJumpToScale}
              onJumpToDegrees={handleJumpToDegrees}
            />
          )}
          {activeTab === 'routine' && (
            <PracticeRoutineView
              routine={routine}
              onNavigateModule={(modId) => handleTabSwitch(modId)}
            />
          )}
        </Suspense>
      </main>

      {/* 跨模块悬浮倒计时微条（运行中或已暂停在半途时均保留可见，自动避让大师工坊底部悬浮播放条） */}
      {activeTab !== 'routine' &&
        routine.activeBlock &&
        (routine.isRunning ||
          (routine.secondsLeft > 0 &&
            routine.secondsLeft < routine.activeBlock.durationMinutes * 60)) && (
          <div
            className={`fixed right-5 z-40 flex items-center gap-3 rounded-2xl border border-[#D9A05B]/45 bg-[#12151E]/95 px-4 py-2.5 shadow-2xl shadow-black/70 backdrop-blur-md ${
              activeTab === 'styles' ? 'bottom-28 sm:bottom-24' : 'bottom-5'
            }`}
          >
            <div
              className={`h-2 w-2 rounded-full ${
                routine.isRunning ? 'bg-[#D9A05B] animate-pulse' : 'bg-[#8E96A8]'
              }`}
            />
            <button
              type="button"
              onClick={() => handleTabSwitch('routine')}
              className="text-left cursor-pointer"
            >
              <div className="text-[11px] font-semibold text-[#F5F3EE] max-w-[180px] truncate">
                {routine.activeBlock.title}
              </div>
              <div className="font-mono-num text-xs text-[#D9A05B]">
                {routine.isRunning ? '剩余 ' : '已暂停 '}
                {formatMiniClock(routine.secondsLeft)}
              </div>
            </button>
            <button
              type="button"
              onClick={routine.toggleTimer}
              title={routine.isRunning ? '暂停计时' : '继续计时'}
              className="rounded-lg border border-white/10 bg-white/[0.06] p-1.5 text-[#F5F3EE] hover:border-[#D9A05B] cursor-pointer"
            >
              {routine.isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>
        )}

      {/* 麦克风实时校音器与声学自检弹窗 */}
      <TunerCalibrationModal
        open={tunerOpen}
        tuning={tuning}
        onClose={() => setTunerOpen(false)}
      />

      {/* 极简底部声明栏 */}
      <footer className="border-t border-white/[0.06] py-5 text-xs text-[#6E7687]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
          <div>
            FRETSTUDIO 吉他臻境 · 十二平均律 A4 = 440.00 Hz · 实时麦克风校音 · 八大传奇大师风格工坊
          </div>
          <div className="font-mono-num">
            当前调弦：{tuning.name} ({tuning.shortLabel})
          </div>
        </div>
      </footer>
    </div>
  );
}
