/**
 * 自定义吉他练习日程与节拍器引导工坊视图
 *
 * 设计说明：
 * 集成 4 套职业级练习模板、可视化自由编排器（增删排序自定义模块/时长/目标BPM）、
 * 独立录音室节拍器与近 7 日练习时长柱状趋势，点击任意日程项可带着后台计时器直接跳入对应模块跟练。
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  CheckCircle2,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { StudioSelect } from '../../components/StudioSelect';
import {
  type LinkedModuleId,
  ROUTINE_TEMPLATES,
  type usePracticeRoutine,
} from '../../hooks/usePracticeRoutine';

interface PracticeRoutineViewProps {
  routine: ReturnType<typeof usePracticeRoutine>;
  onNavigateModule: (moduleId: LinkedModuleId) => void;
}

const MODULE_LABELS: Record<LinkedModuleId, string> = {
  scales: '音阶工坊',
  positions: '把位工坊',
  styles: '大师风格',
  fretboard: '指板特训',
  degrees: '级数和声',
  circle: '五度圈',
};

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PracticeRoutineView: React.FC<PracticeRoutineViewProps> = ({
  routine,
  onNavigateModule,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newModule, setNewModule] = useState<LinkedModuleId>('positions');
  const [newMinutes, setNewMinutes] = useState<number>(8);
  const [newBpm, setNewBpm] = useState<number>(90);
  const [newNotes, setNewNotes] = useState('');

  // 近 7 日练习时长柱状数据
  const last7Days = useMemo(() => {
    const arr: { iso: string; label: string; minutes: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${day}`;
      const secs = routine.dailySecondsLog[iso] ?? 0;
      arr.push({
        iso,
        label: offset === 0 ? '今天' : `${d.getMonth() + 1}/${d.getDate()}`,
        minutes: Number((secs / 60).toFixed(1)),
      });
    }
    return arr;
  }, [routine.dailySecondsLog]);

  const maxDayMin = Math.max(15, ...last7Days.map((d) => d.minutes));

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    routine.addBlock({
      title: trimmed,
      moduleId: newModule,
      durationMinutes: Math.max(1, Math.min(60, newMinutes)),
      targetBpm: Math.max(40, Math.min(220, newBpm)),
      notes: newNotes.trim() || '保持放松手型与精准节拍控制',
    });
    setNewTitle('');
    setNewNotes('');
  };

  return (
    <div className="space-y-6">
      {/* 顶部仪表盘：当前倒计时核心 + 独立节拍器 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 当前日程计时中枢 */}
        <div className="studio-card rounded-2xl p-6 lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-widest text-[#D9A05B]">
                Guided Practice Session · 自定义练习日程
              </div>
              <h2 className="mt-1 text-2xl font-semibold text-[#F5F3EE]">
                {routine.activeBlock ? routine.activeBlock.title : '请添加练习项'}
              </h2>
              {routine.activeBlock && (
                <p className="mt-1 text-xs text-[#9BA3B4]">{routine.activeBlock.notes}</p>
              )}
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0F1117] px-3.5 py-2 text-right">
              <div className="text-[10px] text-[#8E96A8]">今日累计有效练琴</div>
              <div className="font-mono-num text-base font-bold text-[#D9A05B]">
                {(routine.todaySeconds / 60).toFixed(1)} 分钟
              </div>
            </div>
          </div>

          {/* 醒目倒计时与操作栏 */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-[#0D0F15] p-5">
            <div>
              <div className="font-mono-num text-5xl font-bold tracking-tight text-[#F5F3EE]">
                {formatClock(routine.secondsLeft)}
              </div>
              <div className="mt-1 text-xs text-[#8E96A8]">
                第 {routine.activeIndex + 1} / {routine.blocks.length} 项 · 总计划 {routine.totalPlannedMinutes} 分钟
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={routine.toggleTimer}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  routine.isRunning
                    ? 'bg-[#C9544D] text-white hover:bg-[#B2443E]'
                    : 'bg-[#D9A05B] text-[#0B0C0F] hover:bg-[#E5B06D]'
                }`}
              >
                {routine.isRunning ? (
                  <>
                    <Pause className="h-4 w-4" /> 暂停计时
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" /> 开始练琴
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={routine.resetCurrentBlock}
                title="重置本项倒计时"
                className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-[#C8CFDC] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              {routine.activeBlock && (
                <button
                  type="button"
                  onClick={() => onNavigateModule(routine.activeBlock!.moduleId)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9A05B]/45 bg-[#D9A05B]/12 px-4 py-2.5 text-xs font-semibold text-[#F6D39B] hover:bg-[#D9A05B]/22 cursor-pointer"
                >
                  前往「{MODULE_LABELS[routine.activeBlock.moduleId]}」实战
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 右侧独立录音室节拍器 + 7日打卡柱状图 */}
        <div className="studio-card rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5F3EE]">
                <CalendarClock className="h-4 w-4 text-[#D9A05B]" /> 录音室节拍器
              </span>
              <div className="flex items-center gap-1 text-xs">
                {([3, 4, 6] as const).map((beats) => (
                  <button
                    key={beats}
                    type="button"
                    onClick={() => routine.setMetroBeatsPerBar(beats)}
                    className={`font-mono-num rounded-md px-2 py-0.5 cursor-pointer ${
                      routine.metroBeatsPerBar === beats
                        ? 'bg-[#D9A05B] text-[#0B0C0F] font-bold'
                        : 'bg-white/[0.05] text-[#8E96A8]'
                    }`}
                  >
                    {beats === 6 ? '6/8' : `${beats}/4`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0D0F15] px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    routine.metroRunning ? routine.stopMetronome() : routine.startMetronome()
                  }
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    routine.metroRunning
                      ? 'bg-[#C9544D] text-white'
                      : 'bg-[#D9A05B] text-[#0B0C0F]'
                  }`}
                >
                  {routine.metroRunning ? '停止节拍' : '开启节拍'}
                </button>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: routine.metroBeatsPerBar }, (_, i) => {
                    const active = routine.metroRunning && routine.metroBeat === i + 1;
                    return (
                      <span
                        key={i}
                        className={`h-3 w-3 rounded-full transition ${
                          active
                            ? i === 0
                              ? 'bg-[#D9A05B] scale-125'
                              : 'bg-[#5B8EC9] scale-110'
                            : 'bg-white/10'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-[#F5F3EE]">
                {routine.metroBpm} <span className="text-xs font-normal text-[#8E96A8]">BPM</span>
              </div>
            </div>

            <input
              type="range"
              aria-label="节拍器速度"
              min={40}
              max={220}
              step={2}
              value={routine.metroBpm}
              onChange={(e) => routine.setMetroBpm(Number(e.target.value))}
              className="w-full accent-[#D9A05B] cursor-pointer"
            />
          </div>

          {/* 近 7 日练习记录微缩图 */}
          <div className="border-t border-white/[0.06] pt-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#8E96A8]">
              <span className="inline-flex items-center gap-1 text-[#C8CFDC]">
                <Flame className="h-3.5 w-3.5 text-[#D9A05B]" /> 近 7 日练琴记录（分钟）
              </span>
              <span>自动本地持久化</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-16 pt-1">
              {last7Days.map((d) => {
                const heightPct = Math.max(8, Math.round((d.minutes / maxDayMin) * 100));
                return (
                  <div key={d.iso} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      title={`${d.label}: ${d.minutes} 分钟`}
                      className={`w-full rounded-t-md transition-all ${
                        d.minutes > 0 ? 'bg-[#D9A05B]/75' : 'bg-white/[0.06]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="font-mono-num text-[10px] text-[#7D8596]">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 职业预设模板一键加载 */}
      <div className="studio-card rounded-2xl p-5 space-y-3.5">
        <div className="text-sm font-semibold text-[#F5F3EE]">精选职业练琴日程模板（一键导入）</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {ROUTINE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => routine.applyTemplate(tpl.id)}
              className="rounded-xl border border-white/[0.07] bg-[#0F1117] p-3.5 text-left transition hover:border-[#D9A05B]/60 cursor-pointer"
            >
              <div className="text-sm font-semibold text-[#F5F3EE]">{tpl.name}</div>
              <p className="mt-1 text-xs leading-relaxed text-[#8E96A8]">{tpl.subtitle}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 日程队列清单 + 自定义添加表单 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="studio-card rounded-2xl p-5 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F5F3EE]">
              今日练习清单（共 {routine.blocks.length} 项 · {routine.totalPlannedMinutes} 分钟）
            </h3>
            <span className="text-xs text-[#8E96A8]">点击项目切换当前倒计时项</span>
          </div>

          <div className="space-y-2.5">
            {routine.blocks.map((blk, idx) => {
              const isActive = idx === routine.activeIndex;
              const isDone = routine.completedIds.has(blk.id);
              return (
                <div
                  key={blk.id}
                  onClick={() => routine.selectBlock(idx)}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition cursor-pointer ${
                    isActive
                      ? 'border-[#D9A05B] bg-[#D9A05B]/12'
                      : 'border-white/[0.07] bg-[#0F1117] hover:border-white/20'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-[#D9A05B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-semibold text-[#F5F3EE]">{blk.title}</span>
                      <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#C5CDDA]">
                        {MODULE_LABELS[blk.moduleId]}
                      </span>
                      {isDone && <CheckCircle2 className="h-4 w-4 text-[#4E9A7E]" />}
                    </div>
                    <div className="text-xs text-[#8E96A8]">{blk.notes}</div>
                  </div>

                  <div
                    className="flex items-center gap-2 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="font-mono-num rounded-lg bg-white/[0.05] px-2.5 py-1 text-[#E5E9F0]">
                      {blk.durationMinutes}m · {blk.targetBpm} BPM
                    </span>
                    <button
                      type="button"
                      title="上移"
                      disabled={idx === 0}
                      onClick={() => routine.moveBlock(idx, -1)}
                      className="rounded-lg border border-white/10 p-1.5 text-[#8E96A8] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="下移"
                      disabled={idx === routine.blocks.length - 1}
                      onClick={() => routine.moveBlock(idx, 1)}
                      className="rounded-lg border border-white/10 p-1.5 text-[#8E96A8] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="前往对应模块"
                      onClick={() => {
                        if (idx !== routine.activeIndex) {
                          routine.selectBlock(idx);
                        }
                        onNavigateModule(blk.moduleId);
                      }}
                      className="rounded-lg border border-[#D9A05B]/45 bg-[#D9A05B]/12 px-2.5 py-1 text-[#F4CE97] hover:bg-[#D9A05B]/24 cursor-pointer"
                    >
                      前往
                    </button>
                    {routine.blocks.length > 1 && (
                      <button
                        type="button"
                        title="删除该练习项"
                        onClick={() => routine.removeBlock(blk.id)}
                        className="rounded-lg border border-white/10 p-1.5 text-[#8E96A8] hover:text-[#E56E66] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 添加自定义练习项表单 */}
        <form
          onSubmit={handleAddBlock}
          className="studio-card rounded-2xl p-5 lg:col-span-5 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EE]">
            <Plus className="h-4 w-4 text-[#D9A05B]" /> 添加自定义练习项
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1.5">
              <span className="text-[#9BA3B4]">练习内容标题</span>
              <input
                type="text"
                required
                placeholder="例如：David Gilmour Comfortably Numb 推弦精练"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0F1117] px-3.5 py-2.5 text-sm text-[#F5F3EE] outline-none focus:border-[#D9A05B]"
              />
            </label>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="block space-y-1.5">
                <span className="block text-[#9BA3B4]">关联模块</span>
                <StudioSelect
                  ariaLabel="选择关联模块"
                  value={newModule}
                  onChange={setNewModule}
                  size="md"
                  menuMinWidth={160}
                  className="w-full !bg-[#0F1117] !py-2.5"
                  options={(Object.keys(MODULE_LABELS) as LinkedModuleId[]).map((id) => ({
                    value: id,
                    label: MODULE_LABELS[id],
                  }))}
                />
              </div>

              <label className="block space-y-1.5">
                <span className="text-[#9BA3B4]">时长 (分钟)</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(Number(e.target.value))}
                  className="font-mono-num w-full rounded-xl border border-white/10 bg-[#0F1117] px-3 py-2.5 text-sm text-[#F5F3EE] outline-none focus:border-[#D9A05B]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[#9BA3B4]">目标 BPM</span>
                <input
                  type="number"
                  min={40}
                  max={220}
                  value={newBpm}
                  onChange={(e) => setNewBpm(Number(e.target.value))}
                  className="font-mono-num w-full rounded-xl border border-white/10 bg-[#0F1117] px-3 py-2.5 text-sm text-[#F5F3EE] outline-none focus:border-[#D9A05B]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[#9BA3B4]">动作要点与备注</span>
              <input
                type="text"
                placeholder="例如：推弦后保持 2 拍稳定颤音，关注手腕放松"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0F1117] px-3.5 py-2.5 text-sm text-[#F5F3EE] outline-none focus:border-[#D9A05B]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#D9A05B] py-2.5 text-sm font-semibold text-[#0B0C0F] transition hover:bg-[#E5B06D] cursor-pointer"
          >
            加入今日练习日程
          </button>
        </form>
      </div>
    </div>
  );
};
