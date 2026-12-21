/**
 * 自定义练习日程、持久化打卡统计与跨页面后台计时器 Hook
 *
 * 设计说明：
 * 1. 所有自定义日程块与每日练习时长记录持久化至 localStorage，刷新页面不丢失。
 * 2. 计时器提升至应用顶层，允许用户在启动日程后一键跳入「把位」「大师」「指板」等任意模块实战跟练，
 *    右下角悬浮条持续计时并在单项完成时播放柔和提示音并自动记录有效练琴分钟数。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { guitarAudio } from '../core/audio-engine';

export type LinkedModuleId = 'scales' | 'positions' | 'styles' | 'fretboard' | 'degrees' | 'circle';

export interface PracticeBlock {
  id: string;
  title: string;
  moduleId: LinkedModuleId;
  durationMinutes: number;
  targetBpm: number;
  notes: string;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  subtitle: string;
  blocks: readonly Omit<PracticeBlock, 'id'>[];
}

export const ROUTINE_TEMPLATES: readonly RoutineTemplate[] = [
  {
    id: 'blues-rock-master',
    name: '蓝调摇滚大师 30 分钟精练',
    subtitle: '把位热身 → SRV / B.B. King / Clapton 乐句 → 12 小节即兴',
    blocks: [
      { title: 'A 小调五声斜向跨把位热身', moduleId: 'positions', durationMinutes: 6, targetBpm: 88, notes: '注意 5/3/1 弦无名指滑音换把连贯性' },
      { title: 'B.B. Box 推弦音准与蝴蝶颤音', moduleId: 'styles', durationMinutes: 8, targetBpm: 84, notes: '先以 75% 慢速核对大三度与大六度推弦音准' },
      { title: 'SRV 德州 Shuffle 扫击与空弦拉弦', moduleId: 'styles', durationMinutes: 8, targetBpm: 112, notes: '突出 2:1 三连音摇摆感与右手 Rake 爆发力' },
      { title: '12 小节布鲁斯伴奏追和弦即兴', moduleId: 'degrees', durationMinutes: 8, targetBpm: 92, notes: 'I7 切大调五声，IV7 切小调蓝调色彩' },
    ],
  },
  {
    id: 'caged-fretboard-unlock',
    name: '全指板与把位打通 25 分钟',
    subtitle: '打破 5 品牢笼：指板识音 → CAGED 叠加 → 固定把位换和弦',
    blocks: [
      { title: '0–12 品指板识音速答热身', moduleId: 'fretboard', durationMinutes: 5, targetBpm: 72, notes: '重点攻克 3 弦与 2 弦薄弱音位' },
      { title: 'CAGED 五大和弦-音阶把位轮巡', moduleId: 'positions', durationMinutes: 8, targetBpm: 80, notes: '按 C→A→G→E→D 顺序依次找准主音锚点' },
      { title: '固定 5–9 品窗口追 I-IV-V 和弦内音', moduleId: 'positions', durationMinutes: 7, targetBpm: 84, notes: '手不离把位，仅靠就近三音/五音连接和弦' },
      { title: 'CAGED 把位几何盲测验收', moduleId: 'positions', durationMinutes: 5, targetBpm: 80, notes: '目标连续 10 题 100% 识别准确' },
    ],
  },
  {
    id: 'lyrical-bends-sustain',
    name: '抒情推弦与史诗主音 35 分钟',
    subtitle: 'Gary Moore · David Gilmour · John Mayer · Slash 专场',
    blocks: [
      { title: '自然小调与和声小调 3NPS 流畅爬格', moduleId: 'scales', durationMinutes: 7, targetBpm: 96, notes: '体会还原 7 音导音张力与均匀交替拨弦' },
      { title: 'David Gilmour 1.5 音推弦与预推弦释放', moduleId: 'styles', durationMinutes: 10, targetBpm: 64, notes: '慢速严控 3 半音推弦音准，杜绝偏低' },
      { title: 'Gary Moore 小调五度下行泣诉长音', moduleId: 'styles', durationMinutes: 10, targetBpm: 72, notes: '紧咬 Dm7 小三度 F 与 Cmaj7 大三度 E' },
      { title: 'John Mayer 大调五声 R&B 呼吸感乐句', moduleId: 'styles', durationMinutes: 8, targetBpm: 68, notes: '练琴颈清音触弦轻重动态与精准留白' },
    ],
  },
  {
    id: 'theory-ear-20',
    name: '五度圈与相对音感 20 分钟',
    subtitle: '音乐人核心内功：调号速记 → 顺阶七和弦 → 级数盲听',
    blocks: [
      { title: '五度圈调号与三全音代理速答', moduleId: 'circle', durationMinutes: 5, targetBpm: 80, notes: '熟记顺时针纯五度与逆时针 ii-V-I 路径' },
      { title: '任意随机调顺阶七和弦把位扫弦', moduleId: 'degrees', durationMinutes: 7, targetBpm: 86, notes: '熟记 6 弦/5 弦根音 Maj7、m7、7、m7♭5 把位' },
      { title: '和弦与单音级数耳力听辨特训', moduleId: 'degrees', durationMinutes: 8, targetBpm: 80, notes: '记住 IV 级开阔、V 级牵引、vi 级忧郁听感' },
    ],
  },
] as const;

const STORAGE_BLOCKS_KEY = 'fretstudio_custom_routine_v1';
const STORAGE_LOG_KEY = 'fretstudio_practice_log_v1';

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createId(): string {
  return `blk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialBlocks(): PracticeBlock[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BLOCKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PracticeBlock[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // 读取失败时安全回退默认模板
  }
  return ROUTINE_TEMPLATES[0].blocks.map((b) => ({ ...b, id: createId() }));
}

function loadInitialLog(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_LOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, number>;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // 安全忽略
  }
  return {};
}

export function usePracticeRoutine() {
  const [blocks, setBlocks] = useState<PracticeBlock[]>(loadInitialBlocks);
  const [dailySecondsLog, setDailySecondsLog] = useState<Record<string, number>>(loadInitialLog);

  // 实时计时器状态
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => (blocks[0]?.durationMinutes ?? 5) * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  // 独立节拍器状态
  const [metroBpm, setMetroBpm] = useState<number>(92);
  const [metroBeatsPerBar, setMetroBeatsPerBar] = useState<3 | 4 | 6>(4);
  const [metroRunning, setMetroRunning] = useState<boolean>(false);
  const [metroBeat, setMetroBeat] = useState<number>(0);

  const metroTimerRef = useRef<number | null>(null);
  const metroBeatRef = useRef<number>(0);
  const blocksRef = useRef<PracticeBlock[]>(blocks);
  const activeIndexRef = useRef<number>(activeIndex);

  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // 持久化日程与打卡记录
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BLOCKS_KEY, JSON.stringify(blocks));
    } catch {
      // 隐私模式静默忽略
    }
  }, [blocks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LOG_KEY, JSON.stringify(dailySecondsLog));
    } catch {
      // 隐私模式静默忽略
    }
  }, [dailySecondsLog]);

  // 倒计时每秒步进 + 累计今日有效练习秒数（纯函数更新，避免 StrictMode 渲染期副作用重复发声）
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      const today = getTodayIso();
      setDailySecondsLog((prev) => ({ ...prev, [today]: (prev[today] ?? 0) + 1 }));
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning]);

  // 单项倒计时归零后的完成提示音与自动切换下一项
  useEffect(() => {
    if (!isRunning || secondsLeft > 0) return;
    guitarAudio.strumChord([52, 59, 64, 68], { duration: 1.5, velocity: 0.55, tone: 'clean' });
    const curBlocks = blocksRef.current;
    const curIdx = activeIndexRef.current;
    const finishedBlock = curBlocks[curIdx];
    if (finishedBlock) {
      setCompletedIds((s) => new Set(s).add(finishedBlock.id));
    }
    if (curIdx + 1 < curBlocks.length) {
      const nextIdx = curIdx + 1;
      setActiveIndex(nextIdx);
      setSecondsLeft(curBlocks[nextIdx].durationMinutes * 60);
    } else {
      setIsRunning(false);
    }
  }, [isRunning, secondsLeft]);

  // 节拍器引擎
  const stopMetronome = useCallback(() => {
    if (metroTimerRef.current !== null) {
      window.clearInterval(metroTimerRef.current);
      metroTimerRef.current = null;
    }
    setMetroRunning(false);
    setMetroBeat(0);
  }, []);

  const startMetronome = useCallback(
    (overrideBpm?: number) => {
      if (metroTimerRef.current !== null) {
        window.clearInterval(metroTimerRef.current);
        metroTimerRef.current = null;
      }
      const targetBpm = overrideBpm ?? metroBpm;
      if (overrideBpm !== undefined) setMetroBpm(overrideBpm);
      guitarAudio.ensureContext();
      setMetroRunning(true);
      metroBeatRef.current = 0;

      const intervalMs = (60 / targetBpm) * 1000;
      const tick = () => {
        const beatInBar = metroBeatRef.current % metroBeatsPerBar;
        guitarAudio.playMetronomeClick(beatInBar === 0);
        setMetroBeat(beatInBar + 1);
        metroBeatRef.current += 1;
      };
      tick();
      metroTimerRef.current = window.setInterval(tick, intervalMs);
    },
    [metroBpm, metroBeatsPerBar],
  );

  // BPM 或拍号变化时平滑调整节拍器周期（拖动滑块时不再同步额外爆响）
  useEffect(() => {
    if (!metroRunning) return;
    if (metroTimerRef.current !== null) {
      window.clearInterval(metroTimerRef.current);
    }
    const intervalMs = (60 / metroBpm) * 1000;
    metroTimerRef.current = window.setInterval(() => {
      const beatInBar = metroBeatRef.current % metroBeatsPerBar;
      guitarAudio.playMetronomeClick(beatInBar === 0);
      setMetroBeat(beatInBar + 1);
      metroBeatRef.current += 1;
    }, intervalMs);
    return () => {
      if (metroTimerRef.current !== null) {
        window.clearInterval(metroTimerRef.current);
        metroTimerRef.current = null;
      }
    };
  }, [metroRunning, metroBpm, metroBeatsPerBar]);

  useEffect(() => {
    return () => {
      if (metroTimerRef.current !== null) window.clearInterval(metroTimerRef.current);
    };
  }, []);

  const selectBlock = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(blocks.length - 1, index));
      setActiveIndex(clamped);
      setSecondsLeft((blocks[clamped]?.durationMinutes ?? 5) * 60);
      if (blocks[clamped]) {
        setMetroBpm(blocks[clamped].targetBpm);
      }
    },
    [blocks],
  );

  const toggleTimer = useCallback(() => {
    if (blocks.length === 0) return;
    if (!isRunning && secondsLeft <= 0) {
      setSecondsLeft(blocks[activeIndex].durationMinutes * 60);
    }
    guitarAudio.ensureContext();
    setIsRunning((v) => !v);
  }, [blocks, isRunning, secondsLeft, activeIndex]);

  const resetCurrentBlock = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft((blocks[activeIndex]?.durationMinutes ?? 5) * 60);
  }, [blocks, activeIndex]);

  const applyTemplate = useCallback((templateId: string) => {
    const tpl = ROUTINE_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const nextBlocks = tpl.blocks.map((b) => ({ ...b, id: createId() }));
    setIsRunning(false);
    setBlocks(nextBlocks);
    setActiveIndex(0);
    setCompletedIds(new Set());
    setSecondsLeft(nextBlocks[0].durationMinutes * 60);
    setMetroBpm(nextBlocks[0].targetBpm);
  }, []);

  const addBlock = useCallback((input: Omit<PracticeBlock, 'id'>) => {
    const next: PracticeBlock = { ...input, id: createId() };
    setBlocks((prev) => [...prev, next]);
  }, []);

  const removeBlock = useCallback(
    (id: string) => {
      const curBlocks = blocksRef.current;
      const removeIdx = curBlocks.findIndex((b) => b.id === id);
      if (removeIdx === -1 || curBlocks.length <= 1) return;
      const filtered = curBlocks.filter((b) => b.id !== id);
      setBlocks(filtered);
      if (removeIdx < activeIndex) {
        setActiveIndex(activeIndex - 1);
      } else if (removeIdx === activeIndex) {
        const nextIdx = Math.min(activeIndex, filtered.length - 1);
        setIsRunning(false);
        setActiveIndex(nextIdx);
        setSecondsLeft(filtered[nextIdx].durationMinutes * 60);
      }
    },
    [activeIndex],
  );

  const moveBlock = useCallback(
    (index: number, delta: -1 | 1) => {
      const curBlocks = blocksRef.current;
      const target = index + delta;
      if (target < 0 || target >= curBlocks.length) return;
      const copy = [...curBlocks];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      setBlocks(copy);
      // 保持当前激活项索引随原项目移动，不张冠李戴
      if (activeIndex === index) {
        setActiveIndex(target);
      } else if (activeIndex === target) {
        setActiveIndex(index);
      }
    },
    [activeIndex],
  );

  const todaySeconds = dailySecondsLog[getTodayIso()] ?? 0;
  const totalPlannedMinutes = blocks.reduce((sum, b) => sum + b.durationMinutes, 0);

  return {
    blocks,
    activeIndex,
    activeBlock: blocks[activeIndex] ?? null,
    secondsLeft,
    isRunning,
    completedIds,
    todaySeconds,
    dailySecondsLog,
    totalPlannedMinutes,
    metroBpm,
    metroBeatsPerBar,
    metroRunning,
    metroBeat,
    setMetroBpm,
    setMetroBeatsPerBar,
    startMetronome,
    stopMetronome,
    selectBlock,
    toggleTimer,
    resetCurrentBlock,
    applyTemplate,
    addBlock,
    removeBlock,
    moveBlock,
  };
}
