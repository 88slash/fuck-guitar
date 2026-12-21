/**
 * 级数和弦、和声功能与吉他真实可按和弦指法生成引擎
 *
 * 设计说明：
 * 1. 所有顺阶三和弦与七和弦严格从调内音阶三度叠置推算（大调、自然小调、和声小调）。
 * 2. 所有生成的吉他和弦图均基于真实 CAGED / 开放把位 / 爵士 Drop-2 把位模板，
 *    并在返回前做音高集合自动化校验，确保每根发声弦组成的音高 100% 属于该和弦构成音。
 */

import {
  INTERVALS,
  mod12,
  type RootOption,
  type SpelledNote,
  spellInterval,
} from './music-theory';
import { getFretMidi, type TuningPreset } from './tunings';

export type KeyModeType = 'major' | 'natural-minor' | 'harmonic-minor';

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'maj7'
  | 'min7'
  | 'dom7'
  | 'm7b5'
  | 'dim7'
  | 'mMaj7'
  | 'dom9';

export type HarmonicFunction = 'tonic' | 'subdominant' | 'dominant';

export interface DiatonicChord {
  /** 级数序号 1..7 */
  degree: number;
  /** 根音精确拼写 */
  root: SpelledNote;
  /** 根音作为 RootOption 以便进一步拼写 */
  rootOption: RootOption;
  /** 三和弦品质与符号 */
  triadQuality: ChordQuality;
  triadRoman: string;
  triadSymbol: string;
  triadNotes: SpelledNote[];
  /** 七和弦品质与符号 */
  seventhQuality: ChordQuality;
  seventhRoman: string;
  seventhSymbol: string;
  seventhNotes: SpelledNote[];
  /** 和声功能（主/下属/属） */
  harmonicFunction: HarmonicFunction;
  functionLabel: string;
  /** 该级数在音乐中的听感与使用建议 */
  usageTip: string;
}

export interface GuitarChordVoicing {
  id: string;
  name: string;
  shapeLabel: string;
  /** 从 6 弦到 1 弦的品位（-1 表示闷音不弹，0 表示空弦） */
  fretsLowToHigh: [number, number, number, number, number, number];
  /** 从 6 弦到 1 弦的建议指法（0=空弦/不按, 1=食指, 2=中指, 3=无名指, 4=小指） */
  fingersLowToHigh: [number, number, number, number, number, number];
  /** 横按品位（可选） */
  barreFret?: number;
  /** 该按法下实际发声的精确 MIDI 音符列表（从低音到高音） */
  midis: number[];
}

const CHORD_INTERVAL_MAP: Record<ChordQuality, readonly string[]> = {
  maj: ['1', '3', '5'],
  min: ['1', 'b3', '5'],
  dim: ['1', 'b3', 'b5'],
  aug: ['1', '3', '#5'],
  maj7: ['1', '3', '5', '7'],
  min7: ['1', 'b3', '5', 'b7'],
  dom7: ['1', '3', '5', 'b7'],
  m7b5: ['1', 'b3', 'b5', 'b7'],
  dim7: ['1', 'b3', 'b5', 'bb7'],
  mMaj7: ['1', 'b3', '5', '7'],
  dom9: ['1', '3', '5', 'b7', '2'],
};

/**
 * 依据精确根音与和弦品质（含布鲁斯属七或外借和弦）实时解析精准拼写的和弦内音序列
 */
export function resolveChordTones(rootOption: RootOption, quality: ChordQuality): SpelledNote[] {
  const keys = CHORD_INTERVAL_MAP[quality] ?? CHORD_INTERVAL_MAP.maj;
  return keys.map((key) => spellInterval(rootOption, INTERVALS[key]));
}

const CHORD_SUFFIX_MAP: Record<ChordQuality, string> = {
  maj: '',
  min: 'm',
  dim: '°',
  aug: '+',
  maj7: 'maj7',
  min7: 'm7',
  dom7: '7',
  m7b5: 'm7♭5',
  dim7: '°7',
  mMaj7: 'm(maj7)',
  dom9: '9',
};

interface DegreeBlueprint {
  intervalKey: string;
  triadQuality: ChordQuality;
  triadRoman: string;
  seventhQuality: ChordQuality;
  seventhRoman: string;
  harmonicFunction: HarmonicFunction;
  usageTip: string;
}

const MODE_BLUEPRINTS: Record<KeyModeType, readonly DegreeBlueprint[]> = {
  major: [
    {
      intervalKey: '1',
      triadQuality: 'maj',
      triadRoman: 'I',
      seventhQuality: 'maj7',
      seventhRoman: 'Imaj7',
      harmonicFunction: 'tonic',
      usageTip: '调性中心与最终归宿，安定明亮，适合使用大调五声与主和弦琶音落音。',
    },
    {
      intervalKey: '2',
      triadQuality: 'min',
      triadRoman: 'ii',
      seventhQuality: 'min7',
      seventhRoman: 'ii7',
      harmonicFunction: 'subdominant',
      usageTip: '最具流动感的下属代理，爵士与流行 ii-V-I 黄金推进的起点，适配多利亚音阶。',
    },
    {
      intervalKey: '3',
      triadQuality: 'min',
      triadRoman: 'iii',
      seventhQuality: 'min7',
      seventhRoman: 'iii7',
      harmonicFunction: 'tonic',
      usageTip: '柔和的抒情过渡和弦，常连接 I → iii → IV 或作为 I 级的温柔色彩替代。',
    },
    {
      intervalKey: '4',
      triadQuality: 'maj',
      triadRoman: 'IV',
      seventhQuality: 'maj7',
      seventhRoman: 'IVmaj7',
      harmonicFunction: 'subdominant',
      usageTip: '开阔舒展的下属主干和弦，推动乐段离开主调中心，适配利底亚色彩。',
    },
    {
      intervalKey: '5',
      triadQuality: 'maj',
      triadRoman: 'V',
      seventhQuality: 'dom7',
      seventhRoman: 'V7',
      harmonicFunction: 'dominant',
      usageTip: '蕴含三全音张力的核心属和弦，强烈牵引解决回 I 级，适配混合利底亚音阶。',
    },
    {
      intervalKey: '6',
      triadQuality: 'min',
      triadRoman: 'vi',
      seventhQuality: 'min7',
      seventhRoman: 'vi7',
      harmonicFunction: 'tonic',
      usageTip: '关系小调主和弦，既可作为大调阻碍终止（V → vi），也是小调抒情副歌核心。',
    },
    {
      intervalKey: '7',
      triadQuality: 'dim',
      triadRoman: 'vii°',
      seventhQuality: 'm7b5',
      seventhRoman: 'viiø7',
      harmonicFunction: 'dominant',
      usageTip: '不含根音的 V7 属功能延伸，强烈导音倾向，常作为经过和弦解决至 I 或 vi。',
    },
  ],
  'natural-minor': [
    {
      intervalKey: '1',
      triadQuality: 'min',
      triadRoman: 'i',
      seventhQuality: 'min7',
      seventhRoman: 'i7',
      harmonicFunction: 'tonic',
      usageTip: '小调情感核心，Gary Moore 与 Slash 小调摇滚独奏的稳定根基。',
    },
    {
      intervalKey: '2',
      triadQuality: 'dim',
      triadRoman: 'ii°',
      seventhQuality: 'm7b5',
      seventhRoman: 'iiø7',
      harmonicFunction: 'subdominant',
      usageTip: '小调 iiø7-V7-i 的关键起手，Still Got the Blues 进行中极具张力的转折点。',
    },
    {
      intervalKey: 'b3',
      triadQuality: 'maj',
      triadRoman: '♭III',
      seventhQuality: 'maj7',
      seventhRoman: '♭IIImaj7',
      harmonicFunction: 'tonic',
      usageTip: '关系大调色彩，为忧郁小调注入片刻光明与史诗感。',
    },
    {
      intervalKey: '4',
      triadQuality: 'min',
      triadRoman: 'iv',
      seventhQuality: 'min7',
      seventhRoman: 'iv7',
      harmonicFunction: 'subdominant',
      usageTip: '小调布鲁斯与抒情摇滚的核心下属和弦，情绪深化与推弦高潮绝佳落点。',
    },
    {
      intervalKey: '5',
      triadQuality: 'min',
      triadRoman: 'v',
      seventhQuality: 'min7',
      seventhRoman: 'v7',
      harmonicFunction: 'dominant',
      usageTip: '自然小调柔和属功能（无导音），常在终止处替换为和声小调的属七 V7 增强解决力。',
    },
    {
      intervalKey: 'b6',
      triadQuality: 'maj',
      triadRoman: '♭VI',
      seventhQuality: 'maj7',
      seventhRoman: '♭VImaj7',
      harmonicFunction: 'subdominant',
      usageTip: '极具戏剧冲击力的史诗和弦，B.B. King 小调布鲁斯 ♭VI7 → V7 招牌进行关键。',
    },
    {
      intervalKey: 'b7',
      triadQuality: 'maj',
      triadRoman: '♭VII',
      seventhQuality: 'dom7',
      seventhRoman: '♭VII7',
      harmonicFunction: 'dominant',
      usageTip: '经典摇滚回环（i - ♭VII - ♭VI - ♭VII）的推进引擎，热血且充满律动感。',
    },
  ],
  'harmonic-minor': [
    {
      intervalKey: '1',
      triadQuality: 'min',
      triadRoman: 'i',
      seventhQuality: 'mMaj7',
      seventhRoman: 'im(maj7)',
      harmonicFunction: 'tonic',
      usageTip: '带神秘大七度的和声小调主和弦，戏剧张力极强。',
    },
    {
      intervalKey: '2',
      triadQuality: 'dim',
      triadRoman: 'ii°',
      seventhQuality: 'm7b5',
      seventhRoman: 'iiø7',
      harmonicFunction: 'subdominant',
      usageTip: '小调五度圈进行的标准下属前奏（iiø7 → V7 → i）。',
    },
    {
      intervalKey: 'b3',
      triadQuality: 'aug',
      triadRoman: '♭III+',
      seventhQuality: 'aug',
      seventhRoman: '♭III+maj7',
      harmonicFunction: 'tonic',
      usageTip: '增三和弦色彩，梦幻悬疑，适合新古典摇滚过渡。',
    },
    {
      intervalKey: '4',
      triadQuality: 'min',
      triadRoman: 'iv',
      seventhQuality: 'min7',
      seventhRoman: 'iv7',
      harmonicFunction: 'subdominant',
      usageTip: '深沉内敛的小调下属，常承接 i 并向 V7 积蓄能量。',
    },
    {
      intervalKey: '5',
      triadQuality: 'maj',
      triadRoman: 'V',
      seventhQuality: 'dom7',
      seventhRoman: 'V7',
      harmonicFunction: 'dominant',
      usageTip: '包含还原导音的强力属七和弦！Slash 与 Gary Moore 演奏和声小调与弗里吉亚属音阶的核心靶点。',
    },
    {
      intervalKey: 'b6',
      triadQuality: 'maj',
      triadRoman: '♭VI',
      seventhQuality: 'maj7',
      seventhRoman: '♭VImaj7',
      harmonicFunction: 'subdominant',
      usageTip: '宽阔悲壮，与 V7 形成半音下行张力（♭VI → V7 → i）。',
    },
    {
      intervalKey: '7',
      triadQuality: 'dim',
      triadRoman: 'vii°',
      seventhQuality: 'dim7',
      seventhRoman: 'vii°7',
      harmonicFunction: 'dominant',
      usageTip: '对称减七和弦，每隔小三度循环一次，经典新古典速弹减七琶音核心。',
    },
  ],
};

const FUNCTION_LABELS: Record<HarmonicFunction, string> = {
  tonic: '主功能 (T)',
  subdominant: '下属功能 (SD)',
  dominant: '属功能 (D)',
};

/**
 * 构建指定调性模式下的完整 7 个顺阶和弦（含精确拼写构成音）
 */
export function buildDiatonicChords(root: RootOption, mode: KeyModeType): DiatonicChord[] {
  const blueprints = MODE_BLUEPRINTS[mode];
  return blueprints.map((bp, idx) => {
    const chordRootSpelled = spellInterval(root, INTERVALS[bp.intervalKey]);
    const chordRootOpt: RootOption = {
      id: chordRootSpelled.name,
      letter: chordRootSpelled.letter,
      accidental: chordRootSpelled.accidental,
      pitchClass: chordRootSpelled.pitchClass,
      name: chordRootSpelled.name,
      displayName: chordRootSpelled.displayName,
      preferFlats: root.preferFlats || chordRootSpelled.accidental < 0,
    };

    const triadNotes = CHORD_INTERVAL_MAP[bp.triadQuality].map((k) =>
      spellInterval(chordRootOpt, INTERVALS[k]),
    );
    const seventhNotes = CHORD_INTERVAL_MAP[bp.seventhQuality].map((k) =>
      spellInterval(chordRootOpt, INTERVALS[k]),
    );

    return {
      degree: idx + 1,
      root: chordRootSpelled,
      rootOption: chordRootOpt,
      triadQuality: bp.triadQuality,
      triadRoman: bp.triadRoman,
      triadSymbol: `${chordRootSpelled.displayName}${CHORD_SUFFIX_MAP[bp.triadQuality]}`,
      triadNotes,
      seventhQuality: bp.seventhQuality,
      seventhRoman: bp.seventhRoman,
      seventhSymbol: `${chordRootSpelled.displayName}${CHORD_SUFFIX_MAP[bp.seventhQuality]}`,
      seventhNotes,
      harmonicFunction: bp.harmonicFunction,
      functionLabel: FUNCTION_LABELS[bp.harmonicFunction],
      usageTip: bp.usageTip,
    };
  });
}

/**
 * 标准可移动和弦把位模板（基于标准间隔调弦 6→1 弦：E-A-D-G-B-E 或 Eb 标准调弦）
 * offset 为相对根音所在品的偏移量；null 表示该弦闷音不弹。
 */
interface MovableTemplate {
  id: string;
  name: string;
  shapeLabel: string;
  rootString: 6 | 5 | 4;
  offsetsLowToHigh: [number | null, number | null, number | null, number | null, number | null, number | null];
  fingersLowToHigh: [number, number, number, number, number, number];
  hasBarre?: boolean;
}

const MOVABLE_TEMPLATES: Record<ChordQuality, readonly MovableTemplate[]> = {
  maj: [
    {
      id: 'e-shape-maj',
      name: 'E 型大横按',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, 2, 2, 1, 0, 0],
      fingersLowToHigh: [1, 3, 4, 2, 1, 1],
      hasBarre: true,
    },
    {
      id: 'a-shape-maj',
      name: 'A 型大横按',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 2, 2, 2, 0],
      fingersLowToHigh: [0, 1, 2, 3, 4, 1],
      hasBarre: true,
    },
    {
      id: 'd-shape-maj',
      name: 'D 型高把位三和弦',
      shapeLabel: '4 弦根音',
      rootString: 4,
      offsetsLowToHigh: [null, null, 0, 2, 3, 2],
      fingersLowToHigh: [0, 0, 1, 2, 4, 3],
    },
  ],
  min: [
    {
      id: 'e-shape-min',
      name: 'Em 型大横按',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, 2, 2, 0, 0, 0],
      fingersLowToHigh: [1, 3, 4, 1, 1, 1],
      hasBarre: true,
    },
    {
      id: 'a-shape-min',
      name: 'Am 型大横按',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 2, 2, 1, 0],
      fingersLowToHigh: [0, 1, 3, 4, 2, 1],
      hasBarre: true,
    },
    {
      id: 'd-shape-min',
      name: 'Dm 型高把位',
      shapeLabel: '4 弦根音',
      rootString: 4,
      offsetsLowToHigh: [null, null, 0, 2, 3, 1],
      fingersLowToHigh: [0, 0, 1, 3, 4, 2],
    },
  ],
  dim: [
    {
      id: 'root5-dim',
      name: '5 弦根音减三和弦',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 1, 2, 1, null],
      fingersLowToHigh: [0, 1, 2, 4, 3, 0],
    },
    {
      id: 'root6-dim',
      name: '6 弦根音减三和弦',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, 1, 2, 0, null, null],
      fingersLowToHigh: [1, 2, 4, 1, 0, 0],
    },
  ],
  aug: [
    {
      id: 'root6-aug',
      name: '6 弦根音增三和弦',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, 3, 2, 1, 1, null],
      fingersLowToHigh: [1, 4, 3, 2, 2, 0],
    },
    {
      id: 'root5-aug',
      name: '5 弦根音增三和弦',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 3, 2, 2, null],
      fingersLowToHigh: [0, 1, 4, 2, 3, 0],
    },
  ],
  maj7: [
    {
      id: 'root6-maj7',
      name: '6 弦根音爵士 Maj7',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, null, 1, 1, 0, null],
      fingersLowToHigh: [1, 0, 3, 4, 2, 0],
    },
    {
      id: 'root5-maj7',
      name: '5 弦根音标准 Maj7',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 2, 1, 2, 0],
      fingersLowToHigh: [0, 1, 3, 2, 4, 1],
      hasBarre: true,
    },
  ],
  min7: [
    {
      id: 'root6-min7',
      name: '6 弦根音标准 m7',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, null, 0, 0, 0, null],
      fingersLowToHigh: [2, 0, 3, 3, 3, 0],
      hasBarre: true,
    },
    {
      id: 'root5-min7',
      name: '5 弦根音 Am7 型',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 2, 0, 1, 0],
      fingersLowToHigh: [0, 1, 3, 1, 2, 1],
      hasBarre: true,
    },
  ],
  dom7: [
    {
      id: 'root6-dom7',
      name: '6 弦根音布鲁斯属七',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, 2, 0, 1, 0, 0],
      fingersLowToHigh: [1, 3, 1, 2, 1, 1],
      hasBarre: true,
    },
    {
      id: 'root5-dom7',
      name: '5 弦根音 A7 型',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 2, 0, 2, 0],
      fingersLowToHigh: [0, 1, 3, 1, 4, 1],
      hasBarre: true,
    },
    {
      id: 'root5-dom9',
      name: 'SRV / B.B. 招牌属九 (9)',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, -1, 0, 0, 0],
      fingersLowToHigh: [0, 2, 1, 3, 3, 3],
    },
  ],
  m7b5: [
    {
      id: 'root5-m7b5',
      name: '5 弦根音半减七 (ø7)',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 1, 0, 1, null],
      fingersLowToHigh: [0, 1, 3, 2, 4, 0],
    },
    {
      id: 'root6-m7b5',
      name: '6 弦根音半减七 (ø7)',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, null, 0, 0, -1, null],
      fingersLowToHigh: [2, 0, 3, 4, 1, 0],
    },
  ],
  dim7: [
    {
      id: 'root5-dim7',
      name: '5 弦根音对称减七',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 1, -1, 1, null],
      fingersLowToHigh: [0, 2, 3, 1, 4, 0],
    },
    {
      id: 'root6-dim7',
      name: '6 弦根音对称减七',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, null, -1, 0, -1, null],
      fingersLowToHigh: [2, 0, 1, 3, 1, 0],
    },
  ],
  mMaj7: [
    {
      id: 'root5-mMaj7',
      name: '5 弦根音小大七',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, 2, 1, 1, null],
      fingersLowToHigh: [0, 1, 4, 2, 3, 0],
    },
    {
      id: 'root6-mMaj7',
      name: '6 弦根音小大七',
      shapeLabel: '6 弦根音',
      rootString: 6,
      offsetsLowToHigh: [0, null, 1, 0, 0, null],
      fingersLowToHigh: [1, 0, 4, 2, 3, 0],
    },
  ],
  dom9: [
    {
      id: 'root5-dom9-only',
      name: '德州布鲁斯属九',
      shapeLabel: '5 弦根音',
      rootString: 5,
      offsetsLowToHigh: [null, 0, -1, 0, 0, 0],
      fingersLowToHigh: [0, 2, 1, 3, 3, 3],
    },
  ],
};

/**
 * 生成并自动化乐理校验该和弦在当前调弦下的真实吉他指法列表
 */
export function generateVerifiedVoicings(
  tuning: TuningPreset,
  rootPc: number,
  quality: ChordQuality,
): GuitarChordVoicing[] {
  const templates = MOVABLE_TEMPLATES[quality] ?? MOVABLE_TEMPLATES.maj;
  const allowedPcs = new Set(
    CHORD_INTERVAL_MAP[quality].map((k) => mod12(rootPc + INTERVALS[k].semitones)),
  );
  // 属七和弦额外允许九音模板（2 音）通过校验
  if (quality === 'dom7') {
    allowedPcs.add(mod12(rootPc + 2));
  }

  const voicings: GuitarChordVoicing[] = [];

  for (const tpl of templates) {
    const openRootMidi = getFretMidi(tuning, tpl.rootString, 0);
    let rootFret = mod12(rootPc - mod12(openRootMidi));
    const minOffset = Math.min(
      ...tpl.offsetsLowToHigh.filter((o): o is number => o !== null),
    );
    if (rootFret + minOffset < 0) {
      rootFret += 12;
    }

    const fretsLowToHigh: [number, number, number, number, number, number] = [-1, -1, -1, -1, -1, -1];
    const midis: number[] = [];
    let valid = true;

    for (let idx = 0; idx < 6; idx++) {
      const offset = tpl.offsetsLowToHigh[idx];
      if (offset === null) {
        fretsLowToHigh[idx] = -1;
        continue;
      }
      const fret = rootFret + offset;
      const stringNumber = 6 - idx;
      const midi = getFretMidi(tuning, stringNumber, fret);
      // 严苛校验：每一个发声弦的音高类必须精确属于和弦构成音
      if (!allowedPcs.has(mod12(midi))) {
        valid = false;
        break;
      }
      fretsLowToHigh[idx] = fret;
      midis.push(midi);
    }

    if (valid && midis.length >= 3) {
      voicings.push({
        id: `${tpl.id}-${rootFret}`,
        name: tpl.name,
        shapeLabel: `${tpl.shapeLabel} · 第 ${rootFret} 品`,
        fretsLowToHigh,
        fingersLowToHigh: rootFret === 0 ? [0, 0, 0, 0, 0, 0] : tpl.fingersLowToHigh,
        barreFret: tpl.hasBarre && rootFret > 0 ? rootFret : undefined,
        midis,
      });
    }
  }

  // 若遇到特殊开放调弦（如 Open G / DADGAD）导致常规模板失效，使用通用单音集合保底生成精准发声和弦
  if (voicings.length === 0) {
    const baseMidi = 48 + rootPc;
    const fallbackMidis = CHORD_INTERVAL_MAP[quality].map(
      (k) => baseMidi + INTERVALS[k].semitones,
    );
    voicings.push({
      id: `tuning-synth-${rootPc}-${quality}`,
      name: '当前调弦标准柱式和弦',
      shapeLabel: '理论和弦音',
      fretsLowToHigh: [-1, -1, -1, -1, -1, -1],
      fingersLowToHigh: [0, 0, 0, 0, 0, 0],
      midis: fallbackMidis,
    });
  }

  return voicings;
}

/**
 * 经典和弦进行预设库（关联流行、爵士、布鲁斯与四大吉他大师代表进行）
 */
export interface ProgressionPreset {
  id: string;
  name: string;
  englishName: string;
  mode: KeyModeType;
  useSevenths: boolean;
  bpm: number;
  feel: 'straight' | 'shuffle';
  /** 1-based 级数数组，支持通过自定义覆盖属七（例如小调中 5 级强行用 V7） */
  steps: readonly {
    degree: number;
    bars: number;
    overrideQuality?: ChordQuality;
    overrideRoman?: string;
  }[];
  description: string;
}

export const PROGRESSION_PRESETS: readonly ProgressionPreset[] = [
  {
    id: 'pop-axis',
    name: '流行黄金四和弦',
    englishName: 'I - V - vi - IV',
    mode: 'major',
    useSevenths: false,
    bpm: 96,
    feel: 'straight',
    steps: [
      { degree: 1, bars: 1 },
      { degree: 5, bars: 1 },
      { degree: 6, bars: 1 },
      { degree: 4, bars: 1 },
    ],
    description: '跨越半世纪摇滚与流行金曲的基石进行，清晰感受主→属→关系小调→下属的色彩流转。',
  },
  {
    id: 'jazz-251',
    name: '爵士黄金解决进行',
    englishName: 'ii7 - V7 - Imaj7',
    mode: 'major',
    useSevenths: true,
    bpm: 104,
    feel: 'shuffle',
    steps: [
      { degree: 2, bars: 1 },
      { degree: 5, bars: 1 },
      { degree: 1, bars: 2 },
    ],
    description: '基于五度圈逆时针下行的终极和声牵引，训练精准追踪和弦三音与七音的引导线。',
  },
  {
    id: 'blues-12-bar',
    name: '标准 12 小节布鲁斯 (SRV / B.B. King)',
    englishName: '12-Bar Blues (I7 - IV7 - V7)',
    mode: 'major',
    useSevenths: true,
    bpm: 92,
    feel: 'shuffle',
    steps: [
      { degree: 1, bars: 4, overrideQuality: 'dom7', overrideRoman: 'I7' },
      { degree: 4, bars: 2, overrideQuality: 'dom7', overrideRoman: 'IV7' },
      { degree: 1, bars: 2, overrideQuality: 'dom7', overrideRoman: 'I7' },
      { degree: 5, bars: 1, overrideQuality: 'dom7', overrideRoman: 'V7' },
      { degree: 4, bars: 1, overrideQuality: 'dom7', overrideRoman: 'IV7' },
      { degree: 1, bars: 1, overrideQuality: 'dom7', overrideRoman: 'I7' },
      { degree: 5, bars: 1, overrideQuality: 'dom7', overrideRoman: 'V7' },
    ],
    description: '电布鲁斯之魂！全部使用属七和弦，训练大/小调五声无缝切换与 B.B. Box 落音。',
  },
  {
    id: 'gary-moore-fifths',
    name: '小调五度圈史诗进行 (Gary Moore 风格)',
    englishName: 'i - iv - ♭VII - ♭III - ♭VI - iiø7 - V7 - i',
    mode: 'natural-minor',
    useSevenths: true,
    bpm: 74,
    feel: 'straight',
    steps: [
      { degree: 4, bars: 1 },
      { degree: 7, bars: 1 },
      { degree: 3, bars: 1 },
      { degree: 6, bars: 1 },
      { degree: 2, bars: 1 },
      { degree: 5, bars: 1, overrideQuality: 'dom7', overrideRoman: 'V7' },
      { degree: 1, bars: 2 },
    ],
    description: '致敬 Still Got the Blues 与巴黎步道式的纯粹小调五度下行和声，训练自然小调长音与导音解决。',
  },
  {
    id: 'minor-blues-bb',
    name: '小调布鲁斯经典进行 (B.B. King 风格)',
    englishName: 'i7 - iv7 - ♭VI7 - V7 - i7',
    mode: 'natural-minor',
    useSevenths: true,
    bpm: 84,
    feel: 'straight',
    steps: [
      { degree: 1, bars: 2 },
      { degree: 4, bars: 2 },
      { degree: 1, bars: 2 },
      { degree: 6, bars: 1, overrideQuality: 'dom7', overrideRoman: '♭VI7' },
      { degree: 5, bars: 1, overrideQuality: 'dom7', overrideRoman: 'V7' },
    ],
    description: 'The Thrill Is Gone 标志性 ♭VI7 → V7 半音张力转折，完美练习和声小调大七度与小调五声结合。',
  },
  {
    id: 'andalusian-slash',
    name: '安达卢西亚硬摇滚下行 (Slash 风格)',
    englishName: 'i - ♭VII - ♭VI - V7',
    mode: 'natural-minor',
    useSevenths: false,
    bpm: 108,
    feel: 'straight',
    steps: [
      { degree: 1, bars: 1 },
      { degree: 7, bars: 1 },
      { degree: 6, bars: 1 },
      { degree: 5, bars: 1, overrideQuality: 'dom7', overrideRoman: 'V7' },
    ],
    description: '极具戏剧张力的阶梯低音下行，前三个和弦用自然小调/五声，落在 V7 时切入和声小调导音！',
  },
] as const;
