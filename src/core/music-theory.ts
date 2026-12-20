/**
 * 精准乐理核心引擎
 *
 * 设计说明：
 * 1. 所有音高均以十二平均律（A4 = 440.00 Hz, MIDI 69）精确计算，杜绝近似值。
 * 2. 所有音名拼写遵循严格自然音阶字母步进规则（Diatonic Letter-Step Spelling），
 *    确保 F 大调拼写为 Bb 而非 A#、Eb 小调五声拼写为 Eb Gb Ab Bb Db、F# 大调包含 E#，
 *    完全符合标准音乐理论教材规范。
 */

export type LetterName = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export interface SpelledNote {
  /** 音名字母（C-B） */
  letter: LetterName;
  /** 变音记号偏移量：-2=bb, -1=b, 0=自然, +1=#, +2=x */
  accidental: number;
  /** 半音音高类（0=C .. 11=B） */
  pitchClass: number;
  /** 规范显示文本，例如 "F#", "Bb", "E#" */
  name: string;
  /** Unicode 精美变音符文本，例如 "F♯", "B♭" */
  displayName: string;
}

export interface IntervalSpec {
  /** 半音数（0-11） */
  semitones: number;
  /** 字母跨度（0=一度, 1=二度 ... 6=七度），用于精确等音拼写 */
  degreeStep: number;
  /** 标准音程简写，例如 "1", "b3", "#4", "b7" */
  label: string;
  /** 完整中文音程名称 */
  chineseName: string;
  /** 在大/小调中的简谱唱名表示 */
  solfege: string;
  /** 语义色组，用于指板视觉区分 */
  role: 'root' | 'third' | 'fifth' | 'seventh' | 'blue' | 'tension';
}

export interface RootOption {
  id: string;
  letter: LetterName;
  accidental: number;
  pitchClass: number;
  name: string;
  displayName: string;
  preferFlats: boolean;
}

export const LETTERS: readonly LetterName[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export const LETTER_PITCH_CLASSES: Record<LetterName, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** 12个常用主音选项（遵循音乐实践中大/小调最标准的等音选择，并支持按需切换） */
export const ROOT_OPTIONS: readonly RootOption[] = [
  { id: 'C', letter: 'C', accidental: 0, pitchClass: 0, name: 'C', displayName: 'C', preferFlats: false },
  { id: 'Db', letter: 'D', accidental: -1, pitchClass: 1, name: 'Db', displayName: 'D♭', preferFlats: true },
  { id: 'D', letter: 'D', accidental: 0, pitchClass: 2, name: 'D', displayName: 'D', preferFlats: false },
  { id: 'Eb', letter: 'E', accidental: -1, pitchClass: 3, name: 'Eb', displayName: 'E♭', preferFlats: true },
  { id: 'E', letter: 'E', accidental: 0, pitchClass: 4, name: 'E', displayName: 'E', preferFlats: false },
  { id: 'F', letter: 'F', accidental: 0, pitchClass: 5, name: 'F', displayName: 'F', preferFlats: true },
  { id: 'F#', letter: 'F', accidental: 1, pitchClass: 6, name: 'F#', displayName: 'F♯', preferFlats: false },
  { id: 'G', letter: 'G', accidental: 0, pitchClass: 7, name: 'G', displayName: 'G', preferFlats: false },
  { id: 'Ab', letter: 'A', accidental: -1, pitchClass: 8, name: 'Ab', displayName: 'A♭', preferFlats: true },
  { id: 'A', letter: 'A', accidental: 0, pitchClass: 9, name: 'A', displayName: 'A', preferFlats: false },
  { id: 'Bb', letter: 'B', accidental: -1, pitchClass: 10, name: 'Bb', displayName: 'B♭', preferFlats: true },
  { id: 'B', letter: 'B', accidental: 0, pitchClass: 11, name: 'B', displayName: 'B', preferFlats: false },
] as const;

/** 扩展等音主音（用于五度圈与和声小调如 C#m, G#m, Gb 大调等严谨场景） */
export const EXTENDED_ROOT_MAP: Record<string, RootOption> = {
  ...Object.fromEntries(ROOT_OPTIONS.map((r) => [r.id, r])),
  'C#': { id: 'C#', letter: 'C', accidental: 1, pitchClass: 1, name: 'C#', displayName: 'C♯', preferFlats: false },
  'D#': { id: 'D#', letter: 'D', accidental: 1, pitchClass: 3, name: 'D#', displayName: 'D♯', preferFlats: false },
  'Gb': { id: 'Gb', letter: 'G', accidental: -1, pitchClass: 6, name: 'Gb', displayName: 'G♭', preferFlats: true },
  'G#': { id: 'G#', letter: 'G', accidental: 1, pitchClass: 8, name: 'G#', displayName: 'G♯', preferFlats: false },
  'A#': { id: 'A#', letter: 'A', accidental: 1, pitchClass: 10, name: 'A#', displayName: 'A♯', preferFlats: false },
  'Cb': { id: 'Cb', letter: 'C', accidental: -1, pitchClass: 11, name: 'Cb', displayName: 'C♭', preferFlats: true },
};

export const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
export const SHARP_DISPLAY_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
export const FLAT_DISPLAY_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

/** 标准音程字典：覆盖大小调、教会调式、和声/旋律小调、布鲁斯及对称音阶 */
export const INTERVALS: Record<string, IntervalSpec> = {
  '1': { semitones: 0, degreeStep: 0, label: 'R', chineseName: '主音 (纯一度)', solfege: '1', role: 'root' },
  'b2': { semitones: 1, degreeStep: 1, label: 'b2', chineseName: '小二度', solfege: '♭2', role: 'tension' },
  '2': { semitones: 2, degreeStep: 1, label: '2', chineseName: '大二度', solfege: '2', role: 'tension' },
  '#2': { semitones: 3, degreeStep: 1, label: '#2', chineseName: '增二度', solfege: '♯2', role: 'tension' },
  'b3': { semitones: 3, degreeStep: 2, label: 'b3', chineseName: '小三度', solfege: '♭3', role: 'third' },
  '3': { semitones: 4, degreeStep: 2, label: '3', chineseName: '大三度', solfege: '3', role: 'third' },
  '4': { semitones: 5, degreeStep: 3, label: '4', chineseName: '纯四度', solfege: '4', role: 'tension' },
  '#4': { semitones: 6, degreeStep: 3, label: '#4', chineseName: '增四度', solfege: '♯4', role: 'blue' },
  'b5': { semitones: 6, degreeStep: 4, label: 'b5', chineseName: '减五度 (蓝音)', solfege: '♭5', role: 'blue' },
  '5': { semitones: 7, degreeStep: 4, label: '5', chineseName: '纯五度', solfege: '5', role: 'fifth' },
  '#5': { semitones: 8, degreeStep: 4, label: '#5', chineseName: '增五度', solfege: '♯5', role: 'tension' },
  'b6': { semitones: 8, degreeStep: 5, label: 'b6', chineseName: '小六度', solfege: '♭6', role: 'tension' },
  '6': { semitones: 9, degreeStep: 5, label: '6', chineseName: '大六度', solfege: '6', role: 'tension' },
  'bb7': { semitones: 9, degreeStep: 6, label: 'bb7', chineseName: '减七度', solfege: '𝄫7', role: 'seventh' },
  'b7': { semitones: 10, degreeStep: 6, label: 'b7', chineseName: '小七度', solfege: '♭7', role: 'seventh' },
  '7': { semitones: 11, degreeStep: 6, label: '7', chineseName: '大七度', solfege: '7', role: 'seventh' },
};

/**
 * 规范化模 12 运算，确保结果始终落在 [0, 11]
 */
export function mod12(value: number): number {
  return ((value % 12) + 12) % 12;
}

/**
 * 将半音差转换为有符号最短偏移量 [-5, +6]
 */
function signedAccidentalDelta(targetPc: number, naturalPc: number): number {
  let diff = mod12(targetPc - naturalPc);
  if (diff > 6) {
    diff -= 12;
  }
  return diff;
}

/**
 * 格式化变音记号（ASCII 与 Unicode 两种格式）
 */
export function formatAccidental(accidental: number, unicode = false): string {
  if (accidental === 0) return '';
  if (accidental === 1) return unicode ? '♯' : '#';
  if (accidental === -1) return unicode ? '♭' : 'b';
  if (accidental === 2) return unicode ? '𝄪' : 'x';
  if (accidental === -2) return unicode ? '𝄫' : 'bb';
  return accidental > 0 ? '#'.repeat(accidental) : 'b'.repeat(-accidental);
}

/**
 * 根据字母与变音记号构建 SpelledNote
 */
export function createSpelledNote(letter: LetterName, accidental: number): SpelledNote {
  const pitchClass = mod12(LETTER_PITCH_CLASSES[letter] + accidental);
  return {
    letter,
    accidental,
    pitchClass,
    name: `${letter}${formatAccidental(accidental, false)}`,
    displayName: `${letter}${formatAccidental(accidental, true)}`,
  };
}

/**
 * 根据精确音程推算拼写后的目标音名
 *
 * NOTE: 当极少数非常用主音遇上双重变音导致 |accidental| > 2 时，
 * 自动回退至同音高类最简等音，保证界面与乐理均可读。
 */
export function spellInterval(root: RootOption, interval: IntervalSpec): SpelledNote {
  const rootLetterIndex = LETTERS.indexOf(root.letter);
  const targetLetterIndex = (rootLetterIndex + interval.degreeStep) % 7;
  const targetLetter = LETTERS[targetLetterIndex];
  const targetPc = mod12(root.pitchClass + interval.semitones);
  const accidental = signedAccidentalDelta(targetPc, LETTER_PITCH_CLASSES[targetLetter]);

  if (Math.abs(accidental) <= 2) {
    return createSpelledNote(targetLetter, accidental);
  }

  // 极端边界保护：回退到最简升降号拼写
  const fallbackName = root.preferFlats ? FLAT_NAMES[targetPc] : SHARP_NAMES[targetPc];
  const fallbackLetter = fallbackName[0] as LetterName;
  const fallbackAcc = fallbackName.length > 1 ? (fallbackName[1] === '#' ? 1 : -1) : 0;
  return createSpelledNote(fallbackLetter, fallbackAcc);
}

/**
 * 将 MIDI 音符号转换为精确频率（Hz），基准 A4 = MIDI 69 = 440.00 Hz
 */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * 将 MIDI 音符号转换为带八度号的标准音名（例如 MIDI 40 -> "E2", MIDI 69 -> "A4"）
 */
export function midiToNoteName(midi: number, preferFlats = false, unicode = false): string {
  const pc = mod12(midi);
  const octave = Math.floor(midi / 12) - 1;
  const names = preferFlats
    ? (unicode ? FLAT_DISPLAY_NAMES : FLAT_NAMES)
    : (unicode ? SHARP_DISPLAY_NAMES : SHARP_NAMES);
  return `${names[pc]}${octave}`;
}

/**
 * 根据音名与八度计算精确 MIDI 编号（例如 ("E", 2) -> 40, ("A", 4) -> 69）
 */
export function noteToMidi(noteName: string): number {
  const match = /^([A-Ga-g])(#|b|♯|♭)?(-?\d+)$/.exec(noteName.trim());
  if (!match) {
    throw new Error(`Invalid scientific pitch notation: ${noteName}`);
  }
  const letter = match[1].toUpperCase() as LetterName;
  const accSymbol = match[2] ?? '';
  const octave = Number.parseInt(match[3], 10);
  let acc = 0;
  if (accSymbol === '#' || accSymbol === '♯') acc = 1;
  if (accSymbol === 'b' || accSymbol === '♭') acc = -1;
  return (octave + 1) * 12 + LETTER_PITCH_CLASSES[letter] + acc;
}

/**
 * 获取两点间的精确音程中文名称（0-12 半音）
 */
export const SEMITONE_INTERVAL_NAMES: readonly {
  semitones: number;
  short: string;
  name: string;
}[] = [
  { semitones: 0, short: 'P1', name: '纯一度 (同度)' },
  { semitones: 1, short: 'm2', name: '小二度' },
  { semitones: 2, short: 'M2', name: '大二度' },
  { semitones: 3, short: 'm3', name: '小三度' },
  { semitones: 4, short: 'M3', name: '大三度' },
  { semitones: 5, short: 'P4', name: '纯四度' },
  { semitones: 6, short: 'TT', name: '三全音 (增四/减五)' },
  { semitones: 7, short: 'P5', name: '纯五度' },
  { semitones: 8, short: 'm6', name: '小六度' },
  { semitones: 9, short: 'M6', name: '大六度' },
  { semitones: 10, short: 'm7', name: '小七度' },
  { semitones: 11, short: 'M7', name: '大七度' },
  { semitones: 12, short: 'P8', name: '纯八度' },
] as const;

/**
 * 格式化展示频率字符串
 */
export function formatFrequency(midi: number): string {
  return `${midiToFrequency(midi).toFixed(2)} Hz`;
}

/**
 * 根据音高类获取主音配置，支持强制指定升/降号偏好
 */
export function getRootById(id: string): RootOption {
  return EXTENDED_ROOT_MAP[id] ?? ROOT_OPTIONS[0];
}
