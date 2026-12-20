/**
 * 全音阶库与动态把位算法引擎（CAGED 五大把位 / 3NPS 每弦三音 / B.B. Box / 单弦纵向）
 *
 * 设计说明：
 * 1. 收录 24 种吉他最核心且完整的音阶（五声/布鲁斯、教会七大调式、和声/旋律小调族、对称爵士、世界特色）。
 * 2. 所有指型均基于当前调弦、主音与音程公式实时推算，而非硬编码静态图，
 *    因此在切换降半音（Eb Standard）、Drop D 或任意 12 调时，品位依然 100% 精准。
 */

import {
  INTERVALS,
  type IntervalSpec,
  mod12,
  type RootOption,
  type SpelledNote,
  spellInterval,
} from './music-theory';
import { getFretMidi, type TuningPreset } from './tunings';

export type ScaleCategoryId =
  | 'pentatonic-blues'
  | 'church-modes'
  | 'minor-variants'
  | 'symmetrical-jazz'
  | 'world-exotic';

export interface ScaleCategory {
  id: ScaleCategoryId;
  name: string;
  englishName: string;
}

export const SCALE_CATEGORIES: readonly ScaleCategory[] = [
  { id: 'pentatonic-blues', name: '五声与布鲁斯', englishName: 'Pentatonic & Blues' },
  { id: 'church-modes', name: '自然与七大调式', englishName: 'Diatonic & Modes' },
  { id: 'minor-variants', name: '和声与旋律小调族', englishName: 'Harmonic & Melodic' },
  { id: 'symmetrical-jazz', name: '对称与爵士进阶', englishName: 'Symmetrical & Jazz' },
  { id: 'world-exotic', name: '世界特色音阶', englishName: 'World & Exotic' },
] as const;

export interface ScaleDefinition {
  id: string;
  name: string;
  englishName: string;
  category: ScaleCategoryId;
  /** 对应 INTERVALS 字典的键数组 */
  intervalKeys: readonly string[];
  /** 标志性特色音程（用于高亮提示该调式的灵魂色彩） */
  characteristicInterval?: string;
  /** 简明精准的音乐色彩与用法说明 */
  summary: string;
  /** 最适配的和弦类型 */
  compatibleChords: string;
  /** 相关大师/风格标签 */
  styleTags: readonly string[];
}

export const SCALE_LIBRARY: readonly ScaleDefinition[] = [
  // 一、五声与布鲁斯
  {
    id: 'minor-pentatonic',
    name: '小调五声音阶',
    englishName: 'Minor Pentatonic',
    category: 'pentatonic-blues',
    intervalKeys: ['1', 'b3', '4', '5', 'b7'],
    characteristicInterval: 'b3',
    summary: '摇滚与布鲁斯的绝对基石，避开半音碰撞，在大小调布鲁斯与硬摇滚中极具张力。',
    compatibleChords: 'm7, 7, 5 (强力和弦)',
    styleTags: ['Slash', 'SRV', 'B.B. King', 'Gary Moore'],
  },
  {
    id: 'major-pentatonic',
    name: '大调五声音阶',
    englishName: 'Major Pentatonic',
    category: 'pentatonic-blues',
    intervalKeys: ['1', '2', '3', '5', '6'],
    characteristicInterval: '6',
    summary: '明亮、甜美且充满歌唱性，B.B. King 与乡村/南方摇滚经典大调主音灵魂。',
    compatibleChords: 'Maj7, 6, 7 (大调布鲁斯 I 级)',
    styleTags: ['B.B. King', 'SRV', '乡村摇滚'],
  },
  {
    id: 'minor-blues',
    name: '小调布鲁斯音阶',
    englishName: 'Minor Blues',
    category: 'pentatonic-blues',
    intervalKeys: ['1', 'b3', '4', 'b5', '5', 'b7'],
    characteristicInterval: 'b5',
    summary: '在小调五声基础上加入 ♭5 蓝音（Blue Note），赋予 SRV 与 Slash 强烈的泣诉与粗犷感。',
    compatibleChords: '7, m7, 9, #9',
    styleTags: ['SRV', 'Slash', 'Gary Moore'],
  },
  {
    id: 'major-blues',
    name: '大调布鲁斯音阶',
    englishName: 'Major Blues',
    category: 'pentatonic-blues',
    intervalKeys: ['1', '2', 'b3', '3', '5', '6'],
    characteristicInterval: 'b3',
    summary: '在大调五声中加入 ♭3 → 3 滑动过渡音，B.B. King 标志性甜美蓝调语汇核心。',
    compatibleChords: '7, 9, 13, Maj6',
    styleTags: ['B.B. King', 'SRV'],
  },
  {
    id: 'hybrid-blues',
    name: '大小调混合布鲁斯',
    englishName: 'Major/Minor Hybrid Blues',
    category: 'pentatonic-blues',
    intervalKeys: ['1', '2', 'b3', '3', '4', 'b5', '5', '6', 'b7'],
    characteristicInterval: '3',
    summary: '融合大调五声（2, 3, 6）与小调布鲁斯（♭3, 4, ♭5, ♭7），SRV 与 B.B. King 在属七和弦上自由穿梭的终极武器。',
    compatibleChords: '7, 9, 13 (12小节布鲁斯)',
    styleTags: ['B.B. King', 'SRV'],
  },

  // 二、自然与教会七大调式
  {
    id: 'ionian',
    name: '自然大调 (伊奥尼亚)',
    englishName: 'Major / Ionian',
    category: 'church-modes',
    intervalKeys: ['1', '2', '3', '4', '5', '6', '7'],
    characteristicInterval: '7',
    summary: '西方调性音乐的基准参照系，结构为全-全-半-全-全-全-半，明亮、稳定、和谐。',
    compatibleChords: 'Maj7, Maj9, 6/9',
    styleTags: ['通用乐理', '流行摇滚'],
  },
  {
    id: 'dorian',
    name: '多利亚调式',
    englishName: 'Dorian Mode',
    category: 'church-modes',
    intervalKeys: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    characteristicInterval: '6',
    summary: '带大六度（6）的小调调式，比自然小调更明朗且富有律动感，Gary Moore 与布鲁斯摇滚最爱。',
    compatibleChords: 'm7, m9, m13, i-IV 进行',
    styleTags: ['Gary Moore', 'SRV', 'Slash', 'Funk/Fusion'],
  },
  {
    id: 'phrygian',
    name: '弗里吉亚调式',
    englishName: 'Phrygian Mode',
    category: 'church-modes',
    intervalKeys: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
    characteristicInterval: 'b2',
    summary: '标志性小二度（♭2）带来浓厚的西班牙弗拉门戈与暗黑金属张力。',
    compatibleChords: 'm7, sus4(b9), i-bII 进行',
    styleTags: ['金属', '弗拉门戈'],
  },
  {
    id: 'lydian',
    name: '利底亚调式',
    englishName: 'Lydian Mode',
    category: 'church-modes',
    intervalKeys: ['1', '2', '3', '#4', '5', '6', '7'],
    characteristicInterval: '#4',
    summary: '大调体系中唯一的增四度（♯4），带来漂浮、科幻、开阔的电影配乐质感。',
    compatibleChords: 'Maj7(#11), I-II 进行',
    styleTags: ['现代摇滚', 'Fusion'],
  },
  {
    id: 'mixolydian',
    name: '混合利底亚调式',
    englishName: 'Mixolydian Mode',
    category: 'church-modes',
    intervalKeys: ['1', '2', '3', '4', '5', '6', 'b7'],
    characteristicInterval: 'b7',
    summary: '大三度配小七度（♭7），经典摇滚（如 Slash 大调旋律句）与属七布鲁斯核心调式。',
    compatibleChords: '7, 9, 13, I-bVII-IV 进行',
    styleTags: ['Slash', '经典摇滚', '布鲁斯'],
  },
  {
    id: 'aeolian',
    name: '自然小调 (爱奥利亚)',
    englishName: 'Natural Minor / Aeolian',
    category: 'church-modes',
    intervalKeys: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    characteristicInterval: 'b6',
    summary: '深情、史诗且具叙事悲剧感，Gary Moore（Still Got the Blues）与 Slash 抒情独奏灵魂。',
    compatibleChords: 'm, m7, m9, i-bVI-bVII 进行',
    styleTags: ['Gary Moore', 'Slash', '硬摇滚'],
  },
  {
    id: 'locrian',
    name: '洛克里亚调式',
    englishName: 'Locrian Mode',
    category: 'church-modes',
    intervalKeys: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'],
    characteristicInterval: 'b5',
    summary: '同时拥有 ♭2 与 ♭5 的不稳定调式，专为大调 viiø7 与小调 iiø7 半减七和弦服务。',
    compatibleChords: 'm7b5 (半减七)',
    styleTags: ['爵士', '小调 ii-V-i'],
  },

  // 三、和声与旋律小调族
  {
    id: 'harmonic-minor',
    name: '和声小调',
    englishName: 'Harmonic Minor',
    category: 'minor-variants',
    intervalKeys: ['1', '2', 'b3', '4', '5', 'b6', '7'],
    characteristicInterval: '7',
    summary: '还原大七度（7）与 ♭6 形成增二度戏剧张力，Slash 在 V7 解决回小调主和弦时的标志性色彩。',
    compatibleChords: 'm(maj7), 小调中 V7 → i 解决',
    styleTags: ['Slash', 'Gary Moore', '新古典'],
  },
  {
    id: 'melodic-minor',
    name: '爵士旋律小调',
    englishName: 'Jazz Melodic Minor',
    category: 'minor-variants',
    intervalKeys: ['1', '2', 'b3', '4', '5', '6', '7'],
    characteristicInterval: '7',
    summary: '仅在大调基础上降三音（♭3），兼具明朗与精致摩登色彩，爵士和声核心母音阶。',
    compatibleChords: 'm(maj7), m6, m6/9',
    styleTags: ['爵士', 'Fusion'],
  },
  {
    id: 'phrygian-dominant',
    name: '弗里吉亚属音阶',
    englishName: 'Phrygian Dominant (HM Mode 5)',
    category: 'minor-variants',
    intervalKeys: ['1', 'b2', '3', '4', '5', 'b6', 'b7'],
    characteristicInterval: 'b2',
    summary: '和声小调第 5 调式，在中东、西班牙摇滚及小调属七和弦（如 E7 → Am）上爆发力极强。',
    compatibleChords: '7(b9, b13), 弗拉门戈终止',
    styleTags: ['Slash', '新古典', '弗拉门戈'],
  },
  {
    id: 'lydian-dominant',
    name: '利底亚属音阶',
    englishName: 'Lydian Dominant (MM Mode 4)',
    category: 'minor-variants',
    intervalKeys: ['1', '2', '3', '#4', '5', '6', 'b7'],
    characteristicInterval: '#4',
    summary: '旋律小调第 4 调式，兼具 ♯4 与 ♭7，最适合三全音代理属和弦与非解决型属七和弦。',
    compatibleChords: '7(#11), 9(#11), 13(#11)',
    styleTags: ['爵士', 'Fusion'],
  },
  {
    id: 'altered',
    name: '变化音阶 (Super Locrian)',
    englishName: 'Altered Scale (MM Mode 7)',
    category: 'minor-variants',
    intervalKeys: ['1', 'b2', '#2', '3', 'b5', '#5', 'b7'],
    characteristicInterval: '#2',
    summary: '旋律小调第 7 调式，囊括全部属和弦变化延伸音（♭9, ♯9, ♯11, ♭13），制造极强解决引力。',
    compatibleChords: '7alt (7#9b13)',
    styleTags: ['爵士', 'Bebop'],
  },
  {
    id: 'harmonic-major',
    name: '和声大调',
    englishName: 'Harmonic Major',
    category: 'minor-variants',
    intervalKeys: ['1', '2', '3', '4', '5', 'b6', '7'],
    characteristicInterval: 'b6',
    summary: '在大调基础上降低六音（♭6），融合光明大三度与神秘增二度，浪漫电影配乐色彩。',
    compatibleChords: 'Maj7, Maj7(b13)',
    styleTags: ['现代爵士', '编曲'],
  },

  // 四、对称与爵士进阶
  {
    id: 'whole-tone',
    name: '全音音阶',
    englishName: 'Whole Tone Scale',
    category: 'symmetrical-jazz',
    intervalKeys: ['1', '2', '3', '#4', '#5', 'b7'],
    characteristicInterval: '#5',
    summary: '相邻全为大二度（全音），毫无主音引力，营造朦胧印象派与增三和弦悬疑色彩。',
    compatibleChords: '7(#5), Aug',
    styleTags: ['爵士', '印象派'],
  },
  {
    id: 'half-whole-diminished',
    name: '半全减音阶 (属减)',
    englishName: 'Half-Whole Diminished',
    category: 'symmetrical-jazz',
    intervalKeys: ['1', 'b2', '#2', '3', '#4', '5', '6', 'b7'],
    characteristicInterval: 'b2',
    summary: '半音-全音交替八声音阶，覆盖属七 ♭9 / ♯9 / ♯11 / 13，Robben Ford 等布鲁斯爵士大师最爱。',
    compatibleChords: '7(b9), 13(b9)',
    styleTags: ['布鲁斯爵士', 'Fusion'],
  },
  {
    id: 'whole-half-diminished',
    name: '全半减音阶',
    englishName: 'Whole-Half Diminished',
    category: 'symmetrical-jazz',
    intervalKeys: ['1', '2', 'b3', '4', 'b5', 'b6', '6', '7'],
    characteristicInterval: 'b5',
    summary: '全音-半音交替八声音阶，专为减七和弦（dim7）经过连接与对称模进设计。',
    compatibleChords: 'dim7',
    styleTags: ['爵士', '古典摇滚'],
  },

  // 五、世界特色
  {
    id: 'double-harmonic',
    name: '双重和声大调 (拜占庭)',
    englishName: 'Double Harmonic Major',
    category: 'world-exotic',
    intervalKeys: ['1', 'b2', '3', '4', '5', 'b6', '7'],
    characteristicInterval: 'b2',
    summary: '包含两组增二度（♭2-3 与 ♭6-7），浓烈中东、希腊与冲浪摇滚（Misirlou）标志声响。',
    compatibleChords: 'Maj7(b9), 5',
    styleTags: ['异域摇滚', '冲浪摇滚'],
  },
  {
    id: 'hirajoshi',
    name: '日本平调子',
    englishName: 'Hirajoshi',
    category: 'world-exotic',
    intervalKeys: ['1', '2', 'b3', '5', 'b6'],
    characteristicInterval: 'b6',
    summary: '典雅内敛的日本五声古琴音阶，在速弹琶音与小调氛围摇滚中极富东方意境。',
    compatibleChords: 'm, m(add9), sus2',
    styleTags: ['东方美学', '摇滚速弹'],
  },
  {
    id: 'in-sen',
    name: '日本阴旋法',
    englishName: 'In-Sen',
    category: 'world-exotic',
    intervalKeys: ['1', 'b2', '4', '5', 'b7'],
    characteristicInterval: 'b2',
    summary: '冷峻克制的尺八五声音阶，含 ♭2 与纯四度，适合弗里吉亚氛围与现代 Fusion 即兴。',
    compatibleChords: 'sus4(b9), m7(b9)',
    styleTags: ['东方美学', 'Fusion'],
  },
] as const;

export interface ResolvedScaleTone {
  spelled: SpelledNote;
  interval: IntervalSpec;
  degreeIndex: number;
  isCharacteristic: boolean;
}

/**
 * 为指定主音与音阶推算完整的精准拼写音符列表
 */
export function resolveScaleTones(root: RootOption, scale: ScaleDefinition): ResolvedScaleTone[] {
  return scale.intervalKeys.map((key, idx) => {
    const interval = INTERVALS[key];
    return {
      spelled: spellInterval(root, interval),
      interval,
      degreeIndex: idx,
      isCharacteristic: scale.characteristicInterval === key,
    };
  });
}

export type FretboardPositionMode =
  | 'full'
  | 'box-1'
  | 'box-2'
  | 'box-3'
  | 'box-4'
  | 'box-5'
  | '3nps-1'
  | '3nps-2'
  | '3nps-3'
  | '3nps-4'
  | '3nps-5'
  | '3nps-6'
  | '3nps-7'
  | 'bb-box'
  | 'single-1'
  | 'single-2'
  | 'single-3'
  | 'single-4'
  | 'single-5'
  | 'single-6';

export interface FretNotePosition {
  stringNumber: 1 | 2 | 3 | 4 | 5 | 6;
  fret: number;
  midi: number;
  tone: ResolvedScaleTone;
}

/**
 * 判断某音阶是否为 5 音五声或 6 音布鲁斯（优先使用经典 5-Box 算法）
 */
export function isPentatonicFamily(scale: ScaleDefinition): boolean {
  return (
    scale.id === 'minor-pentatonic' ||
    scale.id === 'major-pentatonic' ||
    scale.id === 'minor-blues' ||
    scale.id === 'major-blues'
  );
}

/**
 * 动态计算全指板或指定把位（5-Box / CAGED / 3NPS / B.B. Box / 单弦）上的精确音阶落点
 */
export function computeScaleFretboardPositions(
  tuning: TuningPreset,
  root: RootOption,
  scale: ScaleDefinition,
  mode: FretboardPositionMode,
  maxFret = 22,
): FretNotePosition[] {
  const tones = resolveScaleTones(root, scale);
  const toneByPc = new Map<number, ResolvedScaleTone>();
  for (const t of tones) {
    // 同一 pitchClass 保留首个音程定义
    if (!toneByPc.has(t.spelled.pitchClass)) {
      toneByPc.set(t.spelled.pitchClass, t);
    }
  }

  // 生成全指板所有符合音阶的格点
  const allPositions: FretNotePosition[] = [];
  for (let s = 1 as 1 | 2 | 3 | 4 | 5 | 6; s <= 6; s = (s + 1) as 1 | 2 | 3 | 4 | 5 | 6) {
    for (let f = 0; f <= maxFret; f++) {
      const midi = getFretMidi(tuning, s, f);
      const tone = toneByPc.get(mod12(midi));
      if (tone) {
        allPositions.push({ stringNumber: s, fret: f, midi, tone });
      }
    }
  }

  if (mode === 'full') {
    return allPositions;
  }

  // 单弦纵向练习模式
  if (mode.startsWith('single-')) {
    const targetString = Number.parseInt(mode.replace('single-', ''), 10);
    return allPositions.filter((p) => p.stringNumber === targetString);
  }

  // B.B. King 经典 B.B. Box 模式（锚定 2 弦主音，覆盖 G/B/高E 三根主音弦黄金把位）
  if (mode === 'bb-box') {
    const bStringOpenPc = mod12(getFretMidi(tuning, 2, 0));
    let rootFretOnB = mod12(root.pitchClass - bStringOpenPc);
    // B.B. Box 需要主音左侧至少留出 1 品（G弦大五度在 rootFret-1），若落在 0-2 品则移高八度至 12-14 品
    if (rootFretOnB < 3) {
      rootFretOnB += 12;
    }
    const minF = Math.max(0, rootFretOnB - 1);
    const maxF = Math.min(maxFret, rootFretOnB + 3);
    return allPositions.filter(
      (p) => p.stringNumber <= 3 && p.fret >= minF && p.fret <= maxF,
    );
  }

  // 3NPS 每弦三音模式（适用于 7 声音阶）
  if (mode.startsWith('3nps-')) {
    const degreeOffset = Number.parseInt(mode.replace('3nps-', ''), 10) - 1;
    if (tones.length < 7) {
      return allPositions;
    }

    const startTone = tones[degreeOffset % tones.length];
    const string6OpenPc = mod12(getFretMidi(tuning, 6, 0));
    let startFret6 = mod12(startTone.spelled.pitchClass - string6OpenPc);
    if (startFret6 > 12) startFret6 -= 12;

    const result: FretNotePosition[] = [];
    let currentDegIdx = degreeOffset % tones.length;
    let prevLowestFret = startFret6;

    // 从 6 弦向 1 弦依次挑选连续 3 个音阶音
    for (let s = 6; s >= 1; s--) {
      const openMidi = getFretMidi(tuning, s, 0);
      const firstTargetPc = tones[currentDegIdx % tones.length].spelled.pitchClass;

      // 寻找靠近上一根弦起始把位的合法品位，避免非人手跨度
      let candidateFret = mod12(firstTargetPc - mod12(openMidi));
      if (s < 6) {
        while (candidateFret < prevLowestFret - 2) {
          candidateFret += 12;
        }
        while (candidateFret > prevLowestFret + 4 && candidateFret >= 12) {
          candidateFret -= 12;
        }
      } else {
        candidateFret = startFret6;
      }

      prevLowestFret = candidateFret;
      let cursorFret = candidateFret;

      for (let n = 0; n < 3; n++) {
        const tone = tones[(currentDegIdx + n) % tones.length];
        if (n > 0) {
          // 沿同弦向右寻找下一个精确音阶音
          while (mod12(openMidi + cursorFret) !== tone.spelled.pitchClass) {
            cursorFret++;
          }
        }
        if (cursorFret <= maxFret) {
          result.push({
            stringNumber: s as 1 | 2 | 3 | 4 | 5 | 6,
            fret: cursorFret,
            midi: openMidi + cursorFret,
            tone,
          });
        }
      }

      currentDegIdx = (currentDegIdx + 3) % tones.length;
    }

    return result;
  }

  // 五大把位模式（box-1 .. box-5）
  if (mode.startsWith('box-')) {
    const boxIndex = Number.parseInt(mode.replace('box-', ''), 10) - 1;

    // 1）五声 / 布鲁斯家族：精准 5-Box 每弦两音（+蓝音经过音）
    if (isPentatonicFamily(scale)) {
      // 提取 5 个核心五声音（排除经过性的蓝音 b5 或大调布鲁斯中的 b3 经过音）
      const coreTones = tones.filter((t) => {
        if (scale.id === 'minor-blues') return t.interval.label !== 'b5';
        if (scale.id === 'major-blues') return t.interval.label !== 'b3';
        return true;
      });
      const anchorTone = coreTones[boxIndex % coreTones.length];
      const open6Pc = mod12(getFretMidi(tuning, 6, 0));
      let anchorFret = mod12(anchorTone.spelled.pitchClass - open6Pc);

      // 防止部分弦落到负品位：Box 2/3/5 左移 1 品时若 anchorFret === 0 则移高八度至 12 品
      const needsLeftMargin = boxIndex === 1 || boxIndex === 2 || boxIndex === 4;
      if (needsLeftMargin && anchorFret === 0) {
        anchorFret = 12;
      }

      const minWindow = Math.max(0, anchorFret - (needsLeftMargin ? 1 : 0));
      const maxWindow = Math.min(maxFret, anchorFret + 3);
      // 某些把位（如 Box 3 在 2 弦）高音会落在 anchorFret + 3，检查每弦是否完整包含 2 个核心五声音
      const result: FretNotePosition[] = [];
      const corePcSet = new Set(coreTones.map((t) => t.spelled.pitchClass));

      for (let s = 6; s >= 1; s--) {
        const stringCandidates = allPositions.filter((p) => p.stringNumber === s);
        const coreOnString = stringCandidates.filter((p) => corePcSet.has(p.tone.spelled.pitchClass));

        // 找到窗口内或最贴近窗口的两个相邻核心五声音
        let bestPair: FretNotePosition[] = [];
        let bestScore = Infinity;
        for (let i = 0; i < coreOnString.length - 1; i++) {
          const a = coreOnString[i];
          const b = coreOnString[i + 1];
          const center = (a.fret + b.fret) / 2;
          const targetCenter = (minWindow + maxWindow) / 2;
          // 优先保证 6 弦首音严格等于 anchorFret
          if (s === 6 && a.fret !== anchorFret) continue;
          const overflowPenalty =
            (a.fret < minWindow ? (minWindow - a.fret) * 3 : 0) +
            (b.fret > maxWindow ? (b.fret - maxWindow) * 3 : 0);
          const score = Math.abs(center - targetCenter) + overflowPenalty;
          if (score < bestScore) {
            bestScore = score;
            bestPair = [a, b];
          }
        }

        if (bestPair.length === 2) {
          const lowF = bestPair[0].fret;
          const highF = bestPair[1].fret;
          // 包含该两音及夹在两者之间（或紧贴 1 品内）的布鲁斯经过音
          const withBlue = stringCandidates.filter((p) => {
            if (p.fret === lowF || p.fret === highF) return true;
            if (!corePcSet.has(p.tone.spelled.pitchClass)) {
              return p.fret >= lowF - 1 && p.fret <= highF + 1 && p.fret >= minWindow && p.fret <= maxWindow + 1;
            }
            return false;
          });
          result.push(...withBlue);
        }
      }
      return result;
    }

    // 2）七声音阶及其他音阶：精准 CAGED 5 把位窗口（C, A, G, E, D 依次对应 5 弦/6 弦/4 弦主音把位）
    const r5 = mod12(root.pitchClass - mod12(getFretMidi(tuning, 5, 0)));
    const r6 = mod12(root.pitchClass - mod12(getFretMidi(tuning, 6, 0)));
    const r4 = mod12(root.pitchClass - mod12(getFretMidi(tuning, 4, 0)));

    const cagedWindows: [number, number][] = [
      // C Shape (5弦主音向左)
      r5 >= 3 ? [r5 - 3, r5 + 1] : [r5 + 9, r5 + 13],
      // A Shape (5弦主音向右)
      r5 >= 1 ? [r5 - 1, r5 + 3] : [r5, r5 + 4],
      // G Shape (6弦主音向左)
      r6 >= 3 ? [r6 - 3, r6 + 1] : [r6 + 9, r6 + 13],
      // E Shape (6弦主音向右)
      r6 >= 1 ? [r6 - 1, r6 + 3] : [r6, r6 + 4],
      // D Shape (4弦主音向右)
      [r4, r4 + 4],
    ];

    const [winStart, winEnd] = cagedWindows[boxIndex % 5];
    return allPositions.filter((p) => p.fret >= winStart && p.fret <= Math.min(maxFret, winEnd));
  }

  return allPositions;
}

/**
 * 按演奏序列组织音阶音符（上行、下行、往返、三度模进、四音分组模进）
 */
export type ScaleSequencePattern = 'ascending' | 'descending' | 'up-down' | 'thirds' | 'fours';

export function buildScalePlaySequence(
  positions: FretNotePosition[],
  pattern: ScaleSequencePattern,
): FretNotePosition[] {
  if (positions.length === 0) return [];

  // 去重相同 MIDI 音高（保留把位上最自然的一处）并按音高升序排列
  const uniqueByMidi = new Map<number, FretNotePosition>();
  const sortedRaw = [...positions].sort((a, b) => a.midi - b.midi || b.stringNumber - a.stringNumber);
  for (const pos of sortedRaw) {
    if (!uniqueByMidi.has(pos.midi)) {
      uniqueByMidi.set(pos.midi, pos);
    }
  }
  const asc = Array.from(uniqueByMidi.values());
  // 全指板模式下只截取中间最实用的两个八度避免播放太久
  const trimmed = asc.length > 16 ? asc.slice(0, 15) : asc;

  if (pattern === 'ascending') {
    return trimmed;
  }
  if (pattern === 'descending') {
    return [...trimmed].reverse();
  }
  if (pattern === 'up-down') {
    return [...trimmed, ...[...trimmed].reverse().slice(1)];
  }
  if (pattern === 'thirds') {
    // 经典三度模进：1-3, 2-4, 3-5 ...
    const seq: FretNotePosition[] = [];
    for (let i = 0; i < trimmed.length - 2; i++) {
      seq.push(trimmed[i], trimmed[i + 2]);
    }
    seq.push(trimmed[trimmed.length - 1]);
    return seq;
  }
  // 四音分组模进：1-2-3-4, 2-3-4-5 ...（摇滚速弹核心基本功）
  const seq: FretNotePosition[] = [];
  for (let i = 0; i <= trimmed.length - 4; i++) {
    seq.push(trimmed[i], trimmed[i + 1], trimmed[i + 2], trimmed[i + 3]);
  }
  return seq.length > 0 ? seq : trimmed;
}

export function getScaleById(id: string): ScaleDefinition {
  return SCALE_LIBRARY.find((s) => s.id === id) ?? SCALE_LIBRARY[0];
}
