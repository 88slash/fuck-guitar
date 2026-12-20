/**
 * 吉他把位系统核心算法引擎（CAGED 和弦-音阶融合 / 五声斜向串联桥 / 固定把位追和弦）
 *
 * 设计说明：
 * 1. 所有 CAGED 把位均由各主音在 6/5/4 弦的实际品位动态计算，并对每颗和弦骨架音进行模 12 音高校验，
 *    确保无论切换 12 调还是标准/降半音调弦，骨架与音阶把位始终严丝合缝。
 * 2. 五声斜向跨把位路径采用“6→1 弦 2-3-2-3-2-3 严格升序音高步进算法”，
 *    精准还原职业乐手串联 Box 5 → Box 1 → Box 2 → Box 3 的滑音桥。
 */

import { mod12, type RootOption } from './music-theory';
import {
  computeScaleFretboardPositions,
  type FretNotePosition,
  getScaleById,
  resolveScaleTones,
} from './scales';
import { getFretMidi, type TuningPreset } from './tunings';

export type CagedShapeId = 'C' | 'A' | 'G' | 'E' | 'D';
export type CagedQuality = 'major' | 'minor';

export interface CagedChordNode {
  stringNumber: 1 | 2 | 3 | 4 | 5 | 6;
  fret: number;
  midi: number;
  role: 'root' | 'third' | 'fifth';
  label: string;
}

export interface CagedShapeResult {
  shape: CagedShapeId;
  quality: CagedQuality;
  displayName: string;
  fretSpan: [number, number];
  rootAnchorDesc: string;
  ergonomicTip: string;
  chordSkeleton: CagedChordNode[];
  scalePositions: FretNotePosition[];
}

interface CagedTemplateSpec {
  shape: CagedShapeId;
  anchorString: 6 | 5 | 4;
  rootAnchorDesc: string;
  ergonomicTip: string;
  /** 相对主音品的偏移列表：[弦号, 品位偏移, 和弦音角色] */
  majorNodes: readonly [1 | 2 | 3 | 4 | 5 | 6, number, 'root' | 'third' | 'fifth'][];
  minorNodes: readonly [1 | 2 | 3 | 4 | 5 | 6, number, 'root' | 'third' | 'fifth'][];
  /** 音阶覆盖窗口相对主音品的起止偏移 */
  scaleWindowOffset: [number, number];
}

const CAGED_SPECS: readonly CagedTemplateSpec[] = [
  {
    shape: 'C',
    anchorString: 5,
    rootAnchorDesc: '主音锚定在 5 弦与 2 弦（向左展开）',
    ergonomicTip: '无名指/小指锚定 5 弦主音，食指覆盖低音品大三度与五音，适合流行分解与大调旋律。',
    majorNodes: [
      [5, 0, 'root'],
      [4, -1, 'third'],
      [3, -3, 'fifth'],
      [2, -2, 'root'],
      [1, -3, 'third'],
    ],
    minorNodes: [
      [5, 0, 'root'],
      [4, -2, 'third'],
      [3, -3, 'fifth'],
      [2, -2, 'root'],
    ],
    scaleWindowOffset: [-3, 1],
  },
  {
    shape: 'A',
    anchorString: 5,
    rootAnchorDesc: '主音锚定在 5 弦与 3 弦（向右展开）',
    ergonomicTip: '食指锚定 5 弦主音，中/无名/小指掌控右侧三品，John Mayer 与 R&B 装饰双音圣地。',
    majorNodes: [
      [5, 0, 'root'],
      [4, 2, 'fifth'],
      [3, 2, 'root'],
      [2, 2, 'third'],
      [1, 0, 'fifth'],
    ],
    minorNodes: [
      [5, 0, 'root'],
      [4, 2, 'fifth'],
      [3, 2, 'root'],
      [2, 1, 'third'],
      [1, 0, 'fifth'],
    ],
    scaleWindowOffset: [-1, 3],
  },
  {
    shape: 'G',
    anchorString: 6,
    rootAnchorDesc: '主音锚定在 6 弦、3 弦与 1 弦（向左展开）',
    ergonomicTip: '小指/无名指锚定 6 弦主音，食指占据低 3 品形成开放宽阔感，对应大调五声最顺手把位。',
    majorNodes: [
      [6, 0, 'root'],
      [5, -1, 'third'],
      [4, -3, 'fifth'],
      [3, -3, 'root'],
      [2, -3, 'third'],
      [1, 0, 'root'],
    ],
    minorNodes: [
      [6, 0, 'root'],
      [5, -2, 'third'],
      [4, -3, 'fifth'],
      [3, -3, 'root'],
      [1, 0, 'root'],
    ],
    scaleWindowOffset: [-3, 1],
  },
  {
    shape: 'E',
    anchorString: 6,
    rootAnchorDesc: '主音锚定在 6 弦、4 弦与 1 弦（向右展开）',
    ergonomicTip: '全吉他最重要锚点！小调 E 型与小调五声 Box 1 完全重合，Hendrix/SRV/Slash 必争之地。',
    majorNodes: [
      [6, 0, 'root'],
      [5, 2, 'fifth'],
      [4, 2, 'root'],
      [3, 1, 'third'],
      [2, 0, 'fifth'],
      [1, 0, 'root'],
    ],
    minorNodes: [
      [6, 0, 'root'],
      [5, 2, 'fifth'],
      [4, 2, 'root'],
      [3, 0, 'third'],
      [2, 0, 'fifth'],
      [1, 0, 'root'],
    ],
    scaleWindowOffset: [-1, 3],
  },
  {
    shape: 'D',
    anchorString: 4,
    rootAnchorDesc: '主音锚定在 4 弦与 2 弦（向右展开）',
    ergonomicTip: '食指落 4 弦主音，2 弦高 3 品是八度主音（恰为 B.B. Box 锚点！），非常适合高音区即兴。',
    majorNodes: [
      [4, 0, 'root'],
      [3, 2, 'fifth'],
      [2, 3, 'root'],
      [1, 2, 'third'],
    ],
    minorNodes: [
      [4, 0, 'root'],
      [3, 2, 'fifth'],
      [2, 3, 'root'],
      [1, 1, 'third'],
    ],
    scaleWindowOffset: [0, 4],
  },
] as const;

export const CAGED_ORDER: readonly CagedShapeId[] = ['C', 'A', 'G', 'E', 'D'] as const;

/**
 * 为指定主音、大小调与 CAGED 形状生成经校验的和弦骨架 + 叠加音阶把位
 */
export function buildCagedShapeData(
  tuning: TuningPreset,
  root: RootOption,
  shape: CagedShapeId,
  quality: CagedQuality,
  scaleDensity: 'pentatonic' | 'diatonic' = 'pentatonic',
): CagedShapeResult {
  const spec = CAGED_SPECS.find((s) => s.shape === shape) ?? CAGED_SPECS[3];
  const openAnchorPc = mod12(getFretMidi(tuning, spec.anchorString, 0));
  let anchorFret = mod12(root.pitchClass - openAnchorPc);

  const rawNodes = quality === 'major' ? spec.majorNodes : spec.minorNodes;
  const minNodeOffset = Math.min(...rawNodes.map((n) => n[1]));
  if (anchorFret + minNodeOffset < 0) {
    anchorFret += 12;
  }

  const thirdSemi = quality === 'major' ? 4 : 3;
  const expectedPcByRole: Record<'root' | 'third' | 'fifth', number> = {
    root: root.pitchClass,
    third: mod12(root.pitchClass + thirdSemi),
    fifth: mod12(root.pitchClass + 7),
  };

  const scaleId =
    scaleDensity === 'pentatonic'
      ? quality === 'major'
        ? 'major-pentatonic'
        : 'minor-pentatonic'
      : quality === 'major'
        ? 'ionian'
        : 'aeolian';
  const scaleDef = getScaleById(scaleId);
  const tones = resolveScaleTones(root, scaleDef);
  const toneByPc = new Map(tones.map((t) => [t.spelled.pitchClass, t]));

  const chordSkeleton: CagedChordNode[] = [];
  for (const [s, offset, role] of rawNodes) {
    const fret = anchorFret + offset;
    if (fret < 0 || fret > 22) continue;
    const midi = getFretMidi(tuning, s, fret);
    // 严格音高校验，确保在非常规调弦下也不会画出错误和弦点
    if (mod12(midi) === expectedPcByRole[role]) {
      const tone = toneByPc.get(mod12(midi));
      chordSkeleton.push({
        stringNumber: s,
        fret,
        midi,
        role,
        label: tone?.spelled.displayName ?? (role === 'root' ? 'R' : role === 'third' ? '3' : '5'),
      });
    }
  }

  const rawMin = anchorFret + spec.scaleWindowOffset[0];
  const winMin = Math.max(0, rawMin);
  // 若左侧触及 0 品琴枕，则向右自动补足标准 5 品把位宽度（如开放 E/A 大调覆盖 0–4 品）
  const winMax = Math.min(22, Math.max(anchorFret + spec.scaleWindowOffset[1], winMin + 4));

  const fullScale = computeScaleFretboardPositions(tuning, root, scaleDef, 'full', 22);
  const scalePositions = fullScale.filter((p) => p.fret >= winMin && p.fret <= winMax);

  return {
    shape,
    quality,
    displayName: `${shape} 型${quality === 'major' ? '大调' : '小调'}把位`,
    fretSpan: [winMin, winMax],
    rootAnchorDesc: spec.rootAnchorDesc,
    ergonomicTip: spec.ergonomicTip,
    chordSkeleton,
    scalePositions,
  };
}

export interface DiagonalRouteNode extends FretNotePosition {
  /** 是否为跨把位滑音过渡点（如 5/3/1 弦的第 3 个音） */
  isSlideBridge: boolean;
  /** 所属逻辑五声把位编号说明 */
  boxTag: string;
}

/**
 * 构建横跨 2.5 个八度的职业五声音阶斜向串联路径（Box 5 → Box 1 → Box 2 → Box 3）
 *
 * NOTE: 按 6→1 弦采用经典 2-3-2-3-2-3 音符分布，每到 5 弦、3 弦、1 弦第 3 音自动向上滑移进入下一把位，
 * 彻底打破“只会在一个纵向盒子里上下爬”的瓶颈。
 */
export function buildDiagonalPentatonicRoute(
  tuning: TuningPreset,
  root: RootOption,
  quality: CagedQuality,
  maxFret = 22,
): DiagonalRouteNode[] {
  const scaleDef = getScaleById(quality === 'major' ? 'major-pentatonic' : 'minor-pentatonic');
  const tones = resolveScaleTones(root, scaleDef);
  const toneByPc = new Map(tones.map((t) => [t.spelled.pitchClass, t]));

  // 找到 6 弦上最适合起跑的 Box 5 起点（主音左侧低 1 个音阶音；若 < 0 则从主音起跑）
  const open6Midi = getFretMidi(tuning, 6, 0);
  let rootFret6 = mod12(root.pitchClass - mod12(open6Midi));
  if (rootFret6 > 8) {
    rootFret6 = Math.max(0, rootFret6 - 12);
  }
  const startMidi6 = open6Midi + Math.max(0, rootFret6 - 2);

  // 2-3-2-3-2-3 模式（从 6 弦到 1 弦）
  const notesPerString: Record<number, number> = { 6: 2, 5: 3, 4: 2, 3: 3, 2: 2, 1: 3 };
  const boxTagsByString: Record<number, string> = {
    6: 'Box 5→1',
    5: 'Box 1→2 滑音桥',
    4: 'Box 2',
    3: 'Box 2→3 滑音桥',
    2: 'Box 3',
    1: 'Box 3→4 高潮区',
  };

  const route: DiagonalRouteNode[] = [];
  let minAllowedMidi = startMidi6;

  for (let s = 6; s >= 1; s--) {
    const openMidi = getFretMidi(tuning, s, 0);
    const countNeeded = notesPerString[s];
    let picked = 0;

    for (let f = 0; f <= maxFret && picked < countNeeded; f++) {
      const midi = openMidi + f;
      if (midi < minAllowedMidi) continue;
      const tone = toneByPc.get(mod12(midi));
      if (!tone) continue;

      route.push({
        stringNumber: s as 1 | 2 | 3 | 4 | 5 | 6,
        fret: f,
        midi,
        tone,
        isSlideBridge: countNeeded === 3 && picked === 2,
        boxTag: boxTagsByString[s],
      });
      minAllowedMidi = midi + 1;
      picked++;
    }
  }

  return route;
}
