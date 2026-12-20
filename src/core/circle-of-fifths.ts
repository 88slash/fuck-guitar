/**
 * 五度圈（Circle of Fifths）精准音乐理论数据模型
 *
 * 设计说明：
 * 1. 严格按照顺时针纯五度（升号方向：C→G→D→A→E→B→F♯）与逆时针纯四度（降号方向：C→F→B♭→E♭→A♭→D♭→G♭）排布。
 * 2. 内置高音谱表调号升/降记号的标准五线谱垂直位置（stepFromBottomLine：底线 E4 = 0，每向上半格/间加 1），
 *    确保五线谱 SVG 渲染符合经典乐理出版规范：
 *    - 升号顺序：F5(8), C5(5), G5(9), D5(6), A4(3), E5(7), B4(4)
 *    - 降号顺序：B4(4), E5(7), A4(3), D5(6), G4(2), C5(5), F4(1)
 */

export interface CircleOfFifthsEntry {
  /** 钟面位置索引 0 (12点方向 C) .. 11 (11点方向 F) */
  index: number;
  /** 大调主音 ID（映射至 EXTENDED_ROOT_MAP） */
  majorRootId: string;
  majorDisplay: string;
  /** 同音异名补充显示（例如 F♯ / G♭） */
  enharmonicMajor?: string;
  /** 关系小调主音 ID */
  minorRootId: string;
  minorDisplay: string;
  enharmonicMinor?: string;
  /** 调号记号数量：正数表示升号，负数表示降号 */
  signatureCount: number;
  /** 调号说明文案 */
  signatureLabel: string;
  /** 该调所有升降音名（严格按标准调号顺序） */
  accidentals: readonly string[];
  /** 七级减三和弦精确拼写 */
  diminishedSymbol: string;
  /** 吉他演奏实用提示 */
  guitarTip: string;
}

export const CIRCLE_OF_FIFTHS: readonly CircleOfFifthsEntry[] = [
  {
    index: 0,
    majorRootId: 'C',
    majorDisplay: 'C',
    minorRootId: 'A',
    minorDisplay: 'Am',
    signatureCount: 0,
    signatureLabel: '无升降号',
    accidentals: [],
    diminishedSymbol: 'B°',
    guitarTip: '全自然音基准调；吉他开放把位最友好，A 小调五声 5 品 Box 1 是全指板学习第一站。',
  },
  {
    index: 1,
    majorRootId: 'G',
    majorDisplay: 'G',
    minorRootId: 'E',
    minorDisplay: 'Em',
    signatureCount: 1,
    signatureLabel: '1 个升号 (F♯)',
    accidentals: ['F♯'],
    diminishedSymbol: 'F♯°',
    guitarTip: '民谣与摇滚吉他之王！空弦 E/A/D/G/B 全部落入调内，E 小调五声空弦把位极其顺手。',
  },
  {
    index: 2,
    majorRootId: 'D',
    majorDisplay: 'D',
    minorRootId: 'B',
    minorDisplay: 'Bm',
    signatureCount: 2,
    signatureLabel: '2 个升号 (F♯, C♯)',
    accidentals: ['F♯', 'C♯'],
    diminishedSymbol: 'C♯°',
    guitarTip: '经典摇滚大调（Sweet Child O\' Mine 原指法把位为 D 大调/降半音 Db），关系小调 Bm 是 B.B. King 招牌小调布鲁斯调。',
  },
  {
    index: 3,
    majorRootId: 'A',
    majorDisplay: 'A',
    minorRootId: 'F#',
    minorDisplay: 'F♯m',
    signatureCount: 3,
    signatureLabel: '3 个升号 (F♯, C♯, G♯)',
    accidentals: ['F♯', 'C♯', 'G♯'],
    diminishedSymbol: 'G♯°',
    guitarTip: '蓝调摇滚黄金大调！A7/D7/E7 充分利用三根低音空弦，B 弦 10 品即是 B.B. Box 圣地。',
  },
  {
    index: 4,
    majorRootId: 'E',
    majorDisplay: 'E',
    minorRootId: 'C#',
    minorDisplay: 'C♯m',
    signatureCount: 4,
    signatureLabel: '4 个升号 (F♯, C♯, G♯, D♯)',
    accidentals: ['F♯', 'C♯', 'G♯', 'D♯'],
    diminishedSymbol: 'D♯°',
    guitarTip: 'SRV 德州布鲁斯灵魂把位（降半音调弦下实际响起 E♭），1/6 弦空弦共鸣极具爆发力。',
  },
  {
    index: 5,
    majorRootId: 'B',
    majorDisplay: 'B',
    minorRootId: 'G#',
    minorDisplay: 'G♯m',
    signatureCount: 5,
    signatureLabel: '5 个升号',
    accidentals: ['F♯', 'C♯', 'G♯', 'D♯', 'A♯'],
    diminishedSymbol: 'A♯°',
    guitarTip: 'B.B. King 最偏爱的经典布鲁斯大调之一（B7 温暖厚重），适合练习封闭把位横按与推弦控制。',
  },
  {
    index: 6,
    majorRootId: 'F#',
    majorDisplay: 'F♯',
    enharmonicMajor: 'G♭',
    minorRootId: 'D#',
    minorDisplay: 'D♯m',
    enharmonicMinor: 'E♭m',
    signatureCount: 6,
    signatureLabel: '6 个升号 / 6 个降号',
    accidentals: ['F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'E♯'],
    diminishedSymbol: 'E♯°',
    guitarTip: '五度圈正南端等音转换枢纽（F♯ = G♭），三全音正对 C 大调，现代爵士与转调必经节点。',
  },
  {
    index: 7,
    majorRootId: 'Db',
    majorDisplay: 'D♭',
    enharmonicMajor: 'C♯',
    minorRootId: 'Bb',
    minorDisplay: 'B♭m',
    signatureCount: -5,
    signatureLabel: '5 个降号',
    accidentals: ['B♭', 'E♭', 'A♭', 'D♭', 'G♭'],
    diminishedSymbol: 'C°',
    guitarTip: '标准调弦弹奏 D 大调指法配降半音调弦时的实际音高！甜美深沉，R&B 与 Neo-Soul 常用调。',
  },
  {
    index: 8,
    majorRootId: 'Ab',
    majorDisplay: 'A♭',
    minorRootId: 'F',
    minorDisplay: 'Fm',
    signatureCount: -4,
    signatureLabel: '4 个降号',
    accidentals: ['B♭', 'E♭', 'A♭', 'D♭'],
    diminishedSymbol: 'G°',
    guitarTip: '爵士与蓝调管乐最常使用的舒适调性，吉他手可通过 4 品 E 型把位轻松驾驭。',
  },
  {
    index: 9,
    majorRootId: 'Eb',
    majorDisplay: 'E♭',
    minorRootId: 'C',
    minorDisplay: 'Cm',
    signatureCount: -3,
    signatureLabel: '3 个降号 (B♭, E♭, A♭)',
    accidentals: ['B♭', 'E♭', 'A♭'],
    diminishedSymbol: 'D°',
    guitarTip: 'Slash 与 SRV 降半音调弦后的 E 把位实响调性；关系小调 Cm 也是爵士小调布鲁斯核心调。',
  },
  {
    index: 10,
    majorRootId: 'Bb',
    majorDisplay: 'B♭',
    minorRootId: 'G',
    minorDisplay: 'Gm',
    signatureCount: -2,
    signatureLabel: '2 个降号 (B♭, E♭)',
    accidentals: ['B♭', 'E♭'],
    diminishedSymbol: 'A°',
    guitarTip: '爵士大乐队与 B.B. King 管乐编曲黄金调！关系小调 Gm 在 3 品与 15 品推弦极其舒展。',
  },
  {
    index: 11,
    majorRootId: 'F',
    majorDisplay: 'F',
    minorRootId: 'D',
    minorDisplay: 'Dm',
    signatureCount: -1,
    signatureLabel: '1 个降号 (B♭)',
    accidentals: ['B♭'],
    diminishedSymbol: 'E°',
    guitarTip: '唯一单降号大调（切记四级音是 B♭ 而非 A♯）；关系小调 Dm 极具史诗悲壮质感。',
  },
] as const;

/**
 * 标准高音谱表调号垂直位置（0 = 底线 E4，每向上一步 +1，顶线 F5 = 8）
 */
export const TREBLE_SHARP_STAFF_STEPS: readonly number[] = [8, 5, 9, 6, 3, 7, 4] as const;
export const TREBLE_FLAT_STAFF_STEPS: readonly number[] = [4, 7, 3, 6, 2, 5, 1] as const;

/**
 * 获取五度圈指定索引的关联和声邻居（左=IV/ii，中=I/vi，右=V/iii，对面=三全音代理）
 */
export function getCircleNeighbors(index: number) {
  const wrap = (i: number) => ((i % 12) + 12) % 12;
  return {
    subdominantIndex: wrap(index - 1),
    tonicIndex: wrap(index),
    dominantIndex: wrap(index + 1),
    tritoneIndex: wrap(index + 6),
    /** 经典 ii → V → I 逆时针路径中的二级与五级索引 */
    supertonicMinorIndex: wrap(index - 1),
  };
}
