/**
 * 吉他标准与常用特殊调弦定义
 *
 * NOTE: 数组顺序统一按“从高音1弦到低音6弦”（index 0 = 1弦高音E, index 5 = 6弦低音E）存储，
 * 以便与吉他六线谱（TAB）及指板从上至下的视觉排列严格一致，彻底杜绝弦序颠倒 Bug。
 */

import { midiToFrequency, midiToNoteName } from './music-theory';

export interface GuitarStringSpec {
  /** 吉他弦号：1 = 最细高音弦，6 = 最粗低音弦 */
  stringNumber: 1 | 2 | 3 | 4 | 5 | 6;
  /** 空弦精确 MIDI 音高 */
  openMidi: number;
  /** 空弦音名（带八度） */
  openNoteName: string;
  /** 空弦精确频率（Hz） */
  openFrequency: number;
  /** 视觉渲染弦粗细（px） */
  visualThickness: number;
  /** 是否为缠绕低音弦（影响金属纹理渲染） */
  wound: boolean;
}

export interface TuningPreset {
  id: string;
  name: string;
  englishName: string;
  shortLabel: string;
  description: string;
  preferFlats: boolean;
  /** 从 1弦(高) 到 6弦(低) 的空弦 MIDI 数组 */
  openMidisHighToLow: readonly [number, number, number, number, number, number];
}

export const TUNING_PRESETS: readonly TuningPreset[] = [
  {
    id: 'standard',
    name: '标准调弦',
    englishName: 'Standard E',
    shortLabel: 'E A D G B E',
    description: '现代吉他最通用基准调弦（B.B. King / Gary Moore 常用）',
    preferFlats: false,
    // 1弦 E4(64), 2弦 B3(59), 3弦 G3(55), 4弦 D3(50), 5弦 A2(45), 6弦 E2(40)
    openMidisHighToLow: [64, 59, 55, 50, 45, 40],
  },
  {
    id: 'eb-standard',
    name: '降半音调弦',
    englishName: 'E♭ Standard',
    shortLabel: 'E♭ A♭ D♭ G♭ B♭ E♭',
    description: '全弦降低半音，张力更柔和、推弦更具表现力（Slash / SRV 招牌调弦）',
    preferFlats: true,
    // 1弦 Eb4(63), 2弦 Bb3(58), 3弦 Gb3(54), 4弦 Db3(49), 5弦 Ab2(44), 6弦 Eb2(39)
    openMidisHighToLow: [63, 58, 54, 49, 44, 39],
  },
  {
    id: 'drop-d',
    name: '降 D 调弦',
    englishName: 'Drop D',
    shortLabel: 'D A D G B E',
    description: '仅将 6 弦降至 D2，低音浑厚，强力和弦一指成型',
    preferFlats: false,
    openMidisHighToLow: [64, 59, 55, 50, 45, 38],
  },
  {
    id: 'open-g',
    name: '开放 G 调弦',
    englishName: 'Open G',
    shortLabel: 'D G D G B D',
    description: '空弦即 G 大三和弦，蓝调滑棒与摇滚节奏经典调弦',
    preferFlats: false,
    // 1弦 D4(62), 2弦 B3(59), 3弦 G3(55), 4弦 D3(50), 5弦 G2(43), 6弦 D2(38)
    openMidisHighToLow: [62, 59, 55, 50, 43, 38],
  },
  {
    id: 'dadgad',
    name: 'DADGAD 调弦',
    englishName: 'DADGAD',
    shortLabel: 'D A D G A D',
    description: '空弦构成 Dsus4 和弦，指弹与凯尔特摇滚常用调弦',
    preferFlats: false,
    // 1弦 D4(62), 2弦 A3(57), 3弦 G3(55), 4弦 D3(50), 5弦 A2(45), 6弦 D2(38)
    openMidisHighToLow: [62, 57, 55, 50, 45, 38],
  },
] as const;

const STRING_THICKNESS: readonly number[] = [1.1, 1.4, 1.8, 2.3, 2.9, 3.5];

/**
 * 构建当前调弦下完整的 6 根弦物理与音高参数（1弦 -> 6弦）
 */
export function buildStringsForTuning(tuning: TuningPreset): GuitarStringSpec[] {
  return tuning.openMidisHighToLow.map((midi, idx) => ({
    stringNumber: (idx + 1) as 1 | 2 | 3 | 4 | 5 | 6,
    openMidi: midi,
    openNoteName: midiToNoteName(midi, tuning.preferFlats, true),
    openFrequency: midiToFrequency(midi),
    visualThickness: STRING_THICKNESS[idx],
    wound: idx >= 3,
  }));
}

/**
 * 计算指定弦（1=最细高音弦 .. 6=最粗低音弦）与品位对应的绝对 MIDI 音高
 */
export function getFretMidi(tuning: TuningPreset, stringNumber: number, fret: number): number {
  const stringIndex = stringNumber - 1;
  if (stringIndex < 0 || stringIndex > 5) {
    throw new Error(`Invalid string number: ${stringNumber}`);
  }
  return tuning.openMidisHighToLow[stringIndex] + fret;
}

/**
 * 根据 ID 查找调弦配置
 */
export function getTuningById(id: string): TuningPreset {
  return TUNING_PRESETS.find((t) => t.id === id) ?? TUNING_PRESETS[0];
}
