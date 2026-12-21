/**
 * 经典公版名曲 1:1 完整真实吉他全谱库（Public Domain Classics）
 *
 * 设计说明：
 * 1. 收录 5 首无版权限制的世界吉他经典公版名曲（《爱的罗曼史》《卡农 D 大调》《日出之屋》《绿袖子》《巴赫 E 小调布列舞曲》），
 *    逐小节严格按原版旋律、低音对位与分解织体记谱，支持 3/4、6/8、4/4 真实拍号与同拍多音实时高亮。
 * 2. 独奏古典/指弹曲目默认采用 `backingStyle: 'solo-guitar'`，播放纯正吉他独奏声部而不强行叠加摇滚鼓组；
 *    卡农与日出之屋则支持乐队/轻贝斯伴奏及自由切音色跟练。
 */

import type { MasterFullSongStudy } from './master-songs';
import type { LickNote } from './master-styles';

/**
 * 辅助生成《爱的罗曼史》单小节 3/4 三连音经典古典分解（p+a - m - i）
 */
function buildRomanceBar(
  barIndex0: number,
  bassString: 5 | 6,
  bassFret: number,
  midString2Fret: number,
  midString3Fret: number,
  melodyFrets: readonly [number, number, number],
  firstNoteAnnotation?: string,
): LickNote[] {
  const baseBeat = barIndex0 * 3;
  const notes: LickNote[] = [];

  for (let beatIdx = 0; beatIdx < 3; beatIdx++) {
    const b = baseBeat + beatIdx;
    // 每小节首拍同步拨响低音根音 (p) + 1 弦旋律 (a)
    if (beatIdx === 0) {
      notes.push({
        beat: b,
        durationBeats: 2.8,
        stringNumber: bassString,
        fret: bassFret,
      });
    }
    notes.push({
      beat: b,
      durationBeats: 0.95,
      stringNumber: 1,
      fret: melodyFrets[beatIdx],
      annotation: beatIdx === 0 ? firstNoteAnnotation : undefined,
    });
    notes.push({
      beat: Number((b + 0.33).toFixed(2)),
      durationBeats: 0.32,
      stringNumber: 2,
      fret: midString2Fret,
    });
    notes.push({
      beat: Number((b + 0.67).toFixed(2)),
      durationBeats: 0.32,
      stringNumber: 3,
      fret: midString3Fret,
    });
  }
  return notes;
}

/**
 * 辅助生成《日出之屋》单小节 6/8 经典上下分解织体（6 个八分拍）
 */
function buildRisingSunBar(
  barIndex0: number,
  pattern: readonly { s: 1 | 2 | 3 | 4 | 5 | 6; f: number }[],
  annotation?: string,
): LickNote[] {
  const baseBeat = barIndex0 * 6;
  return pattern.map((step, idx) => ({
    beat: baseBeat + idx,
    durationBeats: idx === 0 ? 2.5 : 1.15,
    stringNumber: step.s,
    fret: step.f,
    annotation: idx === 0 ? annotation : undefined,
  }));
}

const RISING_AM = [
  { s: 5 as const, f: 0 },
  { s: 4 as const, f: 2 },
  { s: 3 as const, f: 2 },
  { s: 2 as const, f: 1 },
  { s: 1 as const, f: 0 },
  { s: 2 as const, f: 1 },
];
const RISING_C = [
  { s: 5 as const, f: 3 },
  { s: 4 as const, f: 2 },
  { s: 3 as const, f: 0 },
  { s: 2 as const, f: 1 },
  { s: 1 as const, f: 0 },
  { s: 2 as const, f: 1 },
];
const RISING_D = [
  { s: 4 as const, f: 0 },
  { s: 3 as const, f: 2 },
  { s: 2 as const, f: 3 },
  { s: 1 as const, f: 2 },
  { s: 2 as const, f: 3 },
  { s: 3 as const, f: 2 },
];
const RISING_F = [
  { s: 4 as const, f: 3 },
  { s: 3 as const, f: 2 },
  { s: 2 as const, f: 1 },
  { s: 1 as const, f: 1 },
  { s: 2 as const, f: 1 },
  { s: 3 as const, f: 2 },
];
const RISING_E7 = [
  { s: 6 as const, f: 0 },
  { s: 4 as const, f: 2 },
  { s: 3 as const, f: 1 },
  { s: 2 as const, f: 0 },
  { s: 1 as const, f: 0 },
  { s: 2 as const, f: 0 },
];

export const PUBLIC_DOMAIN_FULL_SONGS: readonly MasterFullSongStudy[] = [
  // 1. 爱的罗曼史 (Spanish Romance / Romance Anónimo) — 1:1 完整 E 小调 A 段 16 小节
  {
    id: 'classic-spanish-romance',
    masterId: 'public-domain',
    isPublicDomainClassic: true,
    composer: '西班牙传统古典名曲 (Public Domain)',
    title: '爱的罗曼史（1:1 完整 E 小调 A 段 16 小节）',
    englishTitle: 'Romance Anónimo (Spanish Romance) — Complete Part A',
    inspiredBy: '公版古典吉他 1:1 标准原谱 · 3/4 三连音分解 (p+a - m - i)',
    shapeRootId: 'E',
    scaleId: 'harmonic-minor',
    bpm: 84,
    beatsPerBar: 3,
    meterLabel: '3/4 古典三连音',
    totalBars: 16,
    totalBeats: 48,
    feel: 'straight',
    difficulty: '进阶',
    recommendedToneId: 'nylon-classical',
    backingStyle: 'solo-guitar',
    overview:
      '古典吉他入门到进阶最经典的 1:1 原版独奏曲：全曲由右手无名指（a）在 1 弦突出歌唱主旋律，中指（m）与食指（i）轻柔弹奏 2/3 弦伴奏分解，拇指（p）在每小节首拍同步拨响低音根音。重点攻克第 7–8 小节 5 品横按 Am 与第 9–10 小节 7 品大横按 B7。',
    iconicTracks: [
      {
        songTitle: 'Romance Anónimo (Jeux Interdits / 禁忌的游戏)',
        year: '19 世纪传统',
        originalKey: 'E 小调（Part A）→ E 大调（Part B）',
        tuning: 'Standard E（古典尼龙弦）',
        bpmAndMeter: '84 BPM · 3/4 三连音分解',
        coreProgression: 'Em(6) - Am(2) - B7(2) - Em(2) - B7(2) - Em(2)',
        leadTheoryNote: '无名指（a 指）靠弦奏法突出 1 弦高音旋律线，同时保持 2/3 弦内声部轻盈如水。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · Em 经典开篇旋律', startBar: 1, endBar: 4, focusTip: '左手保持放松，1 弦 7→5→3→2→0 品连贯滑行，突出无名指歌唱性。' },
      { id: 'B', label: '5–8 小节 · 12 品高音与 5 品横按 Am', startBar: 5, endBar: 8, focusTip: '第 5 小节直上 12 品，第 7 小节提前准备食指 5 品小横按（1/2/3 弦）。' },
      { id: 'C', label: '9–12 小节 · 7 品大横按 B7 张力', startBar: 9, endBar: 12, focusTip: '第 9–10 小节食指 7 品大横按 + 中指按 3 弦 8 品，小指准确伸展至 1 弦 11 品 D♯5！' },
      { id: 'D', label: '13–16 小节 · B7 回归 Em 终止', startBar: 13, endBar: 16, focusTip: '第 13–14 小节转开放把位 B7，第 16 小节六弦共鸣轻柔收束。' },
    ],
    backingChords: [
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 3 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 3 },
    ],
    notes: [
      ...buildRomanceBar(0, 6, 0, 0, 0, [7, 7, 7], 'Em 经典起手'),
      ...buildRomanceBar(1, 6, 0, 0, 0, [7, 5, 3]),
      ...buildRomanceBar(2, 6, 0, 0, 0, [3, 2, 0]),
      ...buildRomanceBar(3, 6, 0, 0, 0, [0, 3, 7], '琶音爬升'),
      ...buildRomanceBar(4, 6, 0, 0, 0, [12, 12, 12], '12品高音主题'),
      ...buildRomanceBar(5, 6, 0, 0, 0, [12, 10, 8]),
      ...buildRomanceBar(6, 5, 0, 5, 5, [8, 7, 5], '5品横按 Am'),
      ...buildRomanceBar(7, 5, 0, 5, 5, [5, 7, 8]),
      ...buildRomanceBar(8, 6, 7, 7, 8, [7, 8, 7], '7品大横按 B7'),
      ...buildRomanceBar(9, 6, 7, 7, 8, [11, 8, 7], '小指11品 D♯5!'),
      ...buildRomanceBar(10, 6, 0, 0, 0, [7, 5, 3], '回归开放 Em'),
      ...buildRomanceBar(11, 6, 0, 0, 0, [3, 2, 0]),
      ...buildRomanceBar(12, 5, 2, 0, 2, [2, 2, 2], '开放把位 B7'),
      ...buildRomanceBar(13, 5, 2, 0, 2, [2, 3, 2]),
      ...buildRomanceBar(14, 6, 0, 0, 0, [0, 0, 0]),
      // Bar 16 完满柱式终止
      { beat: 45.0, durationBeats: 3.0, stringNumber: 6, fret: 0, annotation: 'Em 完满终止' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 4, fret: 2 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 3, fret: 0 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 2, fret: 0 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 1, fret: 0 },
    ],
  },

  // 2. 卡农 D 大调 (Pachelbel's Canon in D) — 完整 16 小节 4 大变奏全谱
  {
    id: 'classic-canon-in-d',
    masterId: 'public-domain',
    isPublicDomainClassic: true,
    composer: 'Johann Pachelbel (1680 · Public Domain)',
    title: '卡农 D 大调（1:1 四大经典变奏完整 16 小节）',
    englishTitle: 'Canon in D — 4 Complete Variations (Classic & Rock Lead)',
    inspiredBy: '帕赫贝尔原版 8 和弦固定低音进行 · 适配摇滚电吉他与原声吉他',
    shapeRootId: 'D',
    scaleId: 'ionian',
    bpm: 88,
    beatsPerBar: 4,
    meterLabel: '4/4 四段变奏',
    totalBars: 16,
    totalBeats: 64,
    feel: 'straight',
    difficulty: '高阶',
    recommendedToneId: 'rock-lead',
    backingStyle: 'band',
    overview:
      '完整呈现帕赫贝尔《D 大调卡农》最具代表性的四轮和声变奏（每轮严格遵循 D-A-Bm-F♯m-G-D-G-A，每和弦 2 拍）：A 段原版经典二分咏叹旋律 → B 段三和弦八分流动琶音 → C 段风靡世界的十六分华彩音阶爆发（摇滚卡农核心乐段）→ D 段高把位抒情推弦凯旋收束。',
    iconicTracks: [
      {
        songTitle: 'Canon in D Major (PWC 37)',
        year: 'c. 1680',
        originalKey: 'D 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '80–96 BPM · 4/4（每小节两和弦）',
        coreProgression: 'D - A - Bm - F♯m - G - D - G - A（永恒八和弦循环）',
        leadTheoryNote: '前 4 小节建立经典下行主旋律，C 段可切换「英伦摇滚」音色以 75% 慢速攻克 16 分音符连复段！',
      },
    ],
    sections: [
      { id: 'A', label: 'A 段 · 经典咏叹主题 (1–4)', startBar: 1, endBar: 4, focusTip: 'F♯-E-D-C♯-B-A-B-C♯ 永恒旋律，每音 2 拍配精准和弦低音根音。' },
      { id: 'B', label: 'B 段 · 原版流动分解琶音 (5–8)', startBar: 5, endBar: 8, focusTip: '每两拍清晰交代当前三和弦内音（D/A/Bm/F♯m/G/D/G/A），颗粒均匀。' },
      { id: 'C', label: 'C 段 · 经典卡农高潮跑句 (9–12)', startBar: 9, endBar: 12, focusTip: '摇滚卡农最燃乐段！建议先切 75% 速度练稳 D 大调交替拨弦音阶冲刺。' },
      { id: 'D', label: 'D 段 · 高把位推弦凯旋 (13–16)', startBar: 13, endBar: 16, focusTip: '10–15 品全音推弦升华卡农主旋律，第 16 小节饱满主音 D5 落幕。' },
    ],
    backingChords: [
      // Round 1 (Bars 1-4)
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      { rootPcStandard: 11, quality: 'min', roman: 'vi', beats: 2 },
      { rootPcStandard: 6, quality: 'min', roman: 'iii', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      // Round 2 (Bars 5-8)
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      { rootPcStandard: 11, quality: 'min', roman: 'vi', beats: 2 },
      { rootPcStandard: 6, quality: 'min', roman: 'iii', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      // Round 3 (Bars 9-12)
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      { rootPcStandard: 11, quality: 'min', roman: 'vi', beats: 2 },
      { rootPcStandard: 6, quality: 'min', roman: 'iii', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      // Round 4 (Bars 13-16)
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
      { rootPcStandard: 11, quality: 'min', roman: 'vi', beats: 2 },
      { rootPcStandard: 6, quality: 'min', roman: 'iii', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
      { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
    ],
    notes: [
      // A 段 (Bars 1–4): 原版永恒主题 F#4 - E4 | D4 - C#4 | B3 - A3 | B3 - C#4 + 低音同步
      { beat: 0.0, durationBeats: 2.0, stringNumber: 4, fret: 0 },
      { beat: 0.0, durationBeats: 2.0, stringNumber: 1, fret: 2, vibrato: 'wide', annotation: '主题 F♯4' },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 5, fret: 0 },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 1, fret: 0, vibrato: 'wide', annotation: 'E4' },

      { beat: 4.0, durationBeats: 2.0, stringNumber: 5, fret: 2 },
      { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 3, vibrato: 'wide', annotation: 'D4' },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 6, fret: 2 },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 2, vibrato: 'wide', annotation: 'C♯4' },

      { beat: 8.0, durationBeats: 2.0, stringNumber: 6, fret: 3 },
      { beat: 8.0, durationBeats: 2.0, stringNumber: 2, fret: 0, vibrato: 'wide', annotation: 'B3' },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 4, fret: 0 },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 3, fret: 2, vibrato: 'wide', annotation: 'A3' },

      { beat: 12.0, durationBeats: 2.0, stringNumber: 6, fret: 3 },
      { beat: 12.0, durationBeats: 2.0, stringNumber: 2, fret: 0, vibrato: 'wide', annotation: 'B3' },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 5, fret: 0 },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 2, fret: 2, vibrato: 'wide', annotation: 'C♯4 牵引' },

      // B 段 (Bars 5–8): 经典流动八分音符三和弦琶音变奏
      // Bar 5: D | A
      { beat: 16.0, durationBeats: 0.5, stringNumber: 1, fret: 10, annotation: 'D 琶音变奏' },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 2, fret: 7 },
      { beat: 17.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 17.5, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 18.0, durationBeats: 0.5, stringNumber: 1, fret: 9, annotation: 'A 琶音' },
      { beat: 18.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 19.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 19.5, durationBeats: 0.5, stringNumber: 1, fret: 9 },
      // Bar 6: Bm | F#m
      { beat: 20.0, durationBeats: 0.5, stringNumber: 1, fret: 7, annotation: 'Bm 琶音' },
      { beat: 20.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 21.0, durationBeats: 0.5, stringNumber: 2, fret: 7 },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 1, fret: 7 },
      { beat: 22.0, durationBeats: 0.5, stringNumber: 1, fret: 5, annotation: 'F♯m 琶音' },
      { beat: 22.5, durationBeats: 0.5, stringNumber: 3, fret: 6 },
      { beat: 23.0, durationBeats: 0.5, stringNumber: 2, fret: 7 },
      { beat: 23.5, durationBeats: 0.5, stringNumber: 1, fret: 5 },
      // Bar 7: G | D
      { beat: 24.0, durationBeats: 0.5, stringNumber: 1, fret: 3, annotation: 'G 琶音' },
      { beat: 24.5, durationBeats: 0.5, stringNumber: 3, fret: 4 },
      { beat: 25.0, durationBeats: 0.5, stringNumber: 2, fret: 3 },
      { beat: 25.5, durationBeats: 0.5, stringNumber: 1, fret: 3 },
      { beat: 26.0, durationBeats: 0.5, stringNumber: 1, fret: 2, annotation: 'D 琶音' },
      { beat: 26.5, durationBeats: 0.5, stringNumber: 3, fret: 2 },
      { beat: 27.0, durationBeats: 0.5, stringNumber: 2, fret: 3 },
      { beat: 27.5, durationBeats: 0.5, stringNumber: 1, fret: 5 },
      // Bar 8: G | A
      { beat: 28.0, durationBeats: 0.5, stringNumber: 1, fret: 3 },
      { beat: 28.5, durationBeats: 0.5, stringNumber: 2, fret: 3 },
      { beat: 29.0, durationBeats: 0.5, stringNumber: 1, fret: 7 },
      { beat: 29.5, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 30.0, durationBeats: 0.5, stringNumber: 1, fret: 9 },
      { beat: 30.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'hammer' },
      { beat: 31.0, durationBeats: 1.0, stringNumber: 1, fret: 12, vibrato: 'rock', annotation: '推向高潮!' },

      // C 段 (Bars 9–12): 经典卡农华彩音阶跑句（摇滚卡农高燃乐段）
      // Bar 9: D | A
      { beat: 32.0, durationBeats: 0.5, stringNumber: 1, fret: 14, annotation: '卡农高潮动机!' },
      { beat: 32.5, durationBeats: 0.25, stringNumber: 1, fret: 10 },
      { beat: 32.75, durationBeats: 0.25, stringNumber: 1, fret: 12 },
      { beat: 33.0, durationBeats: 0.5, stringNumber: 1, fret: 14 },
      { beat: 33.5, durationBeats: 0.25, stringNumber: 1, fret: 10 },
      { beat: 33.75, durationBeats: 0.25, stringNumber: 1, fret: 12 },
      { beat: 34.0, durationBeats: 0.25, stringNumber: 3, fret: 9, annotation: '音阶冲刺' },
      { beat: 34.25, durationBeats: 0.25, stringNumber: 3, fret: 11 },
      { beat: 34.5, durationBeats: 0.25, stringNumber: 3, fret: 12 },
      { beat: 34.75, durationBeats: 0.25, stringNumber: 2, fret: 10 },
      { beat: 35.0, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 35.25, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 35.5, durationBeats: 0.25, stringNumber: 2, fret: 15 },
      { beat: 35.75, durationBeats: 0.25, stringNumber: 1, fret: 12 },
      // Bar 10: Bm | F#m
      { beat: 36.0, durationBeats: 0.5, stringNumber: 2, fret: 15, annotation: 'Bm 回应' },
      { beat: 36.5, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 36.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 37.0, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 37.5, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 37.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 38.0, durationBeats: 0.25, stringNumber: 4, fret: 12 },
      { beat: 38.25, durationBeats: 0.25, stringNumber: 3, fret: 9 },
      { beat: 38.5, durationBeats: 0.25, stringNumber: 3, fret: 11 },
      { beat: 38.75, durationBeats: 0.25, stringNumber: 3, fret: 12 },
      { beat: 39.0, durationBeats: 0.25, stringNumber: 2, fret: 10 },
      { beat: 39.25, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 39.5, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 39.75, durationBeats: 0.25, stringNumber: 2, fret: 10 },
      // Bar 11: G | D
      { beat: 40.0, durationBeats: 0.5, stringNumber: 2, fret: 12, annotation: 'G→D 织体' },
      { beat: 40.5, durationBeats: 0.25, stringNumber: 2, fret: 15 },
      { beat: 40.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 41.0, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 41.5, durationBeats: 0.25, stringNumber: 2, fret: 10 },
      { beat: 41.75, durationBeats: 0.25, stringNumber: 3, fret: 12 },
      { beat: 42.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 42.5, durationBeats: 0.25, stringNumber: 3, fret: 12 },
      { beat: 42.75, durationBeats: 0.25, stringNumber: 3, fret: 11 },
      { beat: 43.0, durationBeats: 0.25, stringNumber: 3, fret: 12 },
      { beat: 43.25, durationBeats: 0.25, stringNumber: 2, fret: 10 },
      { beat: 43.5, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 43.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      // Bar 12: G | A
      { beat: 44.0, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 44.5, durationBeats: 0.25, stringNumber: 2, fret: 15 },
      { beat: 44.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 45.0, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 45.5, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 45.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 46.0, durationBeats: 0.25, stringNumber: 2, fret: 15 },
      { beat: 46.25, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 46.5, durationBeats: 0.25, stringNumber: 2, fret: 12 },
      { beat: 46.75, durationBeats: 0.25, stringNumber: 2, fret: 14 },
      { beat: 47.0, durationBeats: 0.25, stringNumber: 1, fret: 10 },
      { beat: 47.25, durationBeats: 0.25, stringNumber: 1, fret: 12 },
      { beat: 47.5, durationBeats: 0.5, stringNumber: 1, fret: 14, vibrato: 'rock' },

      // D 段 (Bars 13–16): 高把位抒情升华与凯旋终止
      { beat: 48.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: '高音再现 F♯5' },
      { beat: 50.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide' },
      { beat: 52.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide' },
      { beat: 54.0, durationBeats: 2.0, stringNumber: 1, fret: 9, vibrato: 'wide' },
      { beat: 56.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide' },
      { beat: 58.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'wide' },
      { beat: 60.0, durationBeats: 2.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→C♯5 导音!' },
      { beat: 62.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: '凯旋归于 D5!' },
      { beat: 62.0, durationBeats: 2.0, stringNumber: 2, fret: 10 },
    ],
  },

  // 3. 日出之屋 (The House of the Rising Sun) — 1:1 完整 16 小节 6/8 分解全谱
  {
    id: 'classic-house-rising-sun',
    masterId: 'public-domain',
    isPublicDomainClassic: true,
    composer: '美国传统民谣 (Public Domain)',
    title: '日出之屋（1:1 完整 16 小节 6/8 分解和弦全谱）',
    englishTitle: 'The House of the Rising Sun — Complete 16-Bar 6/8 Arpeggio',
    inspiredBy: '公版传统民谣经典 A 小调进行 · 6/8 标志性摇曳分解织体',
    shapeRootId: 'A',
    scaleId: 'harmonic-minor',
    bpm: 138,
    beatsPerBar: 6,
    meterLabel: '6/8 摇曳分解',
    totalBars: 16,
    totalBeats: 96,
    feel: 'straight',
    difficulty: '入门',
    recommendedToneId: 'acoustic-steel',
    backingStyle: 'acoustic-bass',
    overview:
      '吉他史上最具代表性的 6/8 分解和弦练习与演出金曲：完整 16 小节严格按照 Am-C-D-F | Am-C-E7-E7 | Am-C-D-F | Am-E7-Am-Am 进行，左手训练开放和弦流畅转换（含 D 大调借用四级大三度 F♯ 与 E7 导音 G♯），右手训练 6/8 强-弱-弱-次强-弱-弱摇曳拨弦动态。',
    iconicTracks: [
      {
        songTitle: 'The House of the Rising Sun',
        year: '19 世纪传统民谣',
        originalKey: 'A 小调（Standard E）',
        tuning: 'Standard E（钢弦原声 / 温暖清音电吉他）',
        bpmAndMeter: '6/8 拍（每小节 6 个八分拍）',
        coreProgression: 'Am - C - D - F | Am - C - E7 - E7 | Am - C - D - F | Am - E7 - Am',
        leadTheoryNote: '同时融合自然小调、多利亚 IV 级大三和弦（D）与和声小调 V7（E7），是理解调式借用的完美教材。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · Am-C-D-F 经典起手', startBar: 1, endBar: 4, focusTip: '第 1 拍低音根音略加重，第 4 拍高音 2/1 弦次强，弹出 6/8 波浪感。' },
      { id: 'B', label: '5–8 小节 · Am-C-E7 属七悬留', startBar: 5, endBar: 8, focusTip: '第 7–8 小节 E7 清晰拨响 3 弦 1 品导音 G♯，拉满回转张力。' },
      { id: 'C', label: '9–12 小节 · 主歌高潮推进', startBar: 9, endBar: 12, focusTip: 'D→F 换把提前用食指准备 1/2 弦 1 品小横按，杜绝断音。' },
      { id: 'D', label: '13–16 小节 · Am-E7-Am 完满落幕', startBar: 13, endBar: 16, focusTip: '最后两小节逐步放缓触弦力度，在 Am 全弦扫拨余韵中自然结束。' },
    ],
    backingChords: [
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 6 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭III', beats: 6 },
      { rootPcStandard: 2, quality: 'maj', roman: 'IV', beats: 6 },
      { rootPcStandard: 5, quality: 'maj', roman: '♭VI', beats: 6 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 6 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭III', beats: 6 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 6 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 6 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 6 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭III', beats: 6 },
      { rootPcStandard: 2, quality: 'maj', roman: 'IV', beats: 6 },
      { rootPcStandard: 5, quality: 'maj', roman: '♭VI', beats: 6 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 6 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 6 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 6 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 6 },
    ],
    notes: [
      ...buildRisingSunBar(0, RISING_AM, 'Am 6/8 分解'),
      ...buildRisingSunBar(1, RISING_C, 'C'),
      ...buildRisingSunBar(2, RISING_D, 'D (多利亚IV)'),
      ...buildRisingSunBar(3, RISING_F, 'F'),
      ...buildRisingSunBar(4, RISING_AM, 'Am'),
      ...buildRisingSunBar(5, RISING_C, 'C'),
      ...buildRisingSunBar(6, RISING_E7, 'E7 属七'),
      ...buildRisingSunBar(7, RISING_E7),
      ...buildRisingSunBar(8, RISING_AM, '主歌再现'),
      ...buildRisingSunBar(9, RISING_C),
      ...buildRisingSunBar(10, RISING_D),
      ...buildRisingSunBar(11, RISING_F),
      ...buildRisingSunBar(12, RISING_AM, '收束进行'),
      ...buildRisingSunBar(13, RISING_E7, 'E7 解决'),
      ...buildRisingSunBar(14, RISING_AM),
      // Bar 16 完满和弦扫拨落幕
      { beat: 90.0, durationBeats: 6.0, stringNumber: 5, fret: 0, annotation: 'Am 完满共鸣' },
      { beat: 90.0, durationBeats: 6.0, stringNumber: 4, fret: 2 },
      { beat: 90.0, durationBeats: 6.0, stringNumber: 3, fret: 2 },
      { beat: 90.0, durationBeats: 6.0, stringNumber: 2, fret: 1 },
      { beat: 90.0, durationBeats: 6.0, stringNumber: 1, fret: 0 },
    ],
  },

  // 4. 绿袖子 (Greensleeves) — 1:1 完整 A+B 16 小节古典独奏全谱
  {
    id: 'classic-greensleeves',
    masterId: 'public-domain',
    isPublicDomainClassic: true,
    composer: '16 世纪英格兰传统民谣 (Public Domain)',
    title: '绿袖子（1:1 完整 A+B 段 16 小节独奏全谱）',
    englishTitle: 'Greensleeves — Complete 16-Bar Solo Guitar Arrangement',
    inspiredBy: '公版文艺复兴经典旋律 · A 小调自然/多利亚/和声小调融合典范',
    shapeRootId: 'A',
    scaleId: 'harmonic-minor',
    bpm: 92,
    beatsPerBar: 3,
    meterLabel: '3/4 文艺复兴抒情',
    totalBars: 16,
    totalBeats: 48,
    feel: 'straight',
    difficulty: '进阶',
    recommendedToneId: 'nylon-classical',
    backingStyle: 'solo-guitar',
    overview:
      '传唱超过四百年的英格兰名曲完整 16 小节独奏谱（完整涵盖主歌 A 段 + 副歌高潮 B 段）：右手以拇指稳托 3 拍低音根音，高音声部完整演绎附点摇曳旋律，体会多利亚大六度（F♯）与和声小调导音（G♯）交织出的古典优雅感。',
    iconicTracks: [
      {
        songTitle: 'Greensleeves',
        year: 'c. 1580',
        originalKey: 'A 小调（Standard E）',
        tuning: 'Standard E（古典尼龙 / 钢弦指弹）',
        bpmAndMeter: '92 BPM · 3/4',
        coreProgression: 'A 段 Am-G-Em-Am-E7；B 段 C-G-Am-E7-Am',
        leadTheoryNote: '同时使用 F 还原（自然小调）、F♯（多利亚）与 G♯（和声小调），堪称小调色彩教科书。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · 主歌起句 (Am→G→Em)', startBar: 1, endBar: 4, focusTip: '每小节第 1 拍低音延音保持 3 拍不断，高音附点节奏唱出轻盈摇摆。' },
      { id: 'B', label: '5–8 小节 · 和声小调导音半终止', startBar: 5, endBar: 8, focusTip: '第 6–7 小节清晰拨出 3 弦 1 品导音 G♯，营造悠远半终止悬念。' },
      { id: 'C', label: '9–12 小节 · 副歌高潮 (C→G)', startBar: 9, endBar: 12, focusTip: '第 9 小节 1 弦 3 品高音 G4 明亮绽放，第 10 小节经过 F♯4 柔和下行。' },
      { id: 'D', label: '13–16 小节 · 温柔回归与完满终止', startBar: 13, endBar: 16, focusTip: '第 14 小节 4 弦 4 品 F♯3 配 3 弦 1 品 G♯3 勾勒纯正巴洛克终止式。' },
    ],
    backingChords: [
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 3 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 3 },
      { rootPcStandard: 4, quality: 'min', roman: 'v', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭III', beats: 3 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭III', beats: 3 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 3 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 3 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 3 },
    ],
    notes: [
      // Bar 1 Am: C4(2) D4(1) + A2
      { beat: 0.0, durationBeats: 2.8, stringNumber: 5, fret: 0 },
      { beat: 0.0, durationBeats: 2.0, stringNumber: 2, fret: 1, annotation: '主歌 C4' },
      { beat: 1.0, durationBeats: 1.0, stringNumber: 3, fret: 2 },
      { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 3 },
      // Bar 2 G: E4(1.5) F4(0.5) E4(1) + G2
      { beat: 3.0, durationBeats: 2.8, stringNumber: 6, fret: 3 },
      { beat: 3.0, durationBeats: 1.5, stringNumber: 1, fret: 0, annotation: '附点 E4' },
      { beat: 4.5, durationBeats: 0.5, stringNumber: 1, fret: 1 },
      { beat: 5.0, durationBeats: 1.0, stringNumber: 1, fret: 0 },
      // Bar 3 G: D4(2) B3(1) + G2
      { beat: 6.0, durationBeats: 2.8, stringNumber: 6, fret: 3 },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 3 },
      { beat: 7.0, durationBeats: 1.0, stringNumber: 3, fret: 0 },
      { beat: 8.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },
      // Bar 4 Em: G3(1.5) A3(0.5) B3(1) + E2
      { beat: 9.0, durationBeats: 2.8, stringNumber: 6, fret: 0 },
      { beat: 9.0, durationBeats: 1.5, stringNumber: 3, fret: 0 },
      { beat: 10.5, durationBeats: 0.5, stringNumber: 3, fret: 2 },
      { beat: 11.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },

      // Bar 5 Am: C4(2) A3(1) + A2
      { beat: 12.0, durationBeats: 2.8, stringNumber: 5, fret: 0 },
      { beat: 12.0, durationBeats: 2.0, stringNumber: 2, fret: 1 },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 4, fret: 2 },
      { beat: 14.0, durationBeats: 1.0, stringNumber: 3, fret: 2 },
      // Bar 6 Am: A3(1.5) G#3(0.5) A3(1) + A2
      { beat: 15.0, durationBeats: 2.8, stringNumber: 5, fret: 0 },
      { beat: 15.0, durationBeats: 1.5, stringNumber: 3, fret: 2 },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 3, fret: 1, annotation: '导音 G♯3' },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 3, fret: 2 },
      // Bar 7 E7: B3(2) G#3(1) + E2
      { beat: 18.0, durationBeats: 2.8, stringNumber: 6, fret: 0 },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 2, fret: 0 },
      { beat: 20.0, durationBeats: 1.0, stringNumber: 3, fret: 1 },
      // Bar 8 E7: E3(3) + E2
      { beat: 21.0, durationBeats: 2.8, stringNumber: 6, fret: 0 },
      { beat: 21.0, durationBeats: 2.0, stringNumber: 4, fret: 2, annotation: '半终止呼吸' },
      { beat: 22.0, durationBeats: 1.0, stringNumber: 3, fret: 1 },
      { beat: 23.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },

      // B 段副歌高潮 (Bars 9–16)
      // Bar 9 C: G4(3) + C3 + 分解
      { beat: 24.0, durationBeats: 2.8, stringNumber: 5, fret: 3 },
      { beat: 24.0, durationBeats: 2.8, stringNumber: 1, fret: 3, annotation: '副歌高潮 G4!' },
      { beat: 25.0, durationBeats: 1.0, stringNumber: 4, fret: 2 },
      { beat: 26.0, durationBeats: 1.0, stringNumber: 3, fret: 0 },
      // Bar 10 C: G4(1.5) F#4(0.5) E4(1) + C3
      { beat: 27.0, durationBeats: 2.8, stringNumber: 5, fret: 3 },
      { beat: 27.0, durationBeats: 1.5, stringNumber: 1, fret: 3 },
      { beat: 28.5, durationBeats: 0.5, stringNumber: 1, fret: 2, annotation: '多利亚 F♯4' },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 1, fret: 0 },
      // Bar 11 G: D4(2) B3(1) + G2
      { beat: 30.0, durationBeats: 2.8, stringNumber: 6, fret: 3 },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 2, fret: 3 },
      { beat: 31.0, durationBeats: 1.0, stringNumber: 3, fret: 0 },
      { beat: 32.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },
      // Bar 12 G: G3(1.5) A3(0.5) B3(1) + G2
      { beat: 33.0, durationBeats: 2.8, stringNumber: 6, fret: 3 },
      { beat: 33.0, durationBeats: 1.5, stringNumber: 3, fret: 0 },
      { beat: 34.5, durationBeats: 0.5, stringNumber: 3, fret: 2 },
      { beat: 35.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },

      // Bar 13 Am: C4(1.5) B3(0.5) A3(1) + A2
      { beat: 36.0, durationBeats: 2.8, stringNumber: 5, fret: 0 },
      { beat: 36.0, durationBeats: 1.5, stringNumber: 2, fret: 1 },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 2, fret: 0 },
      { beat: 38.0, durationBeats: 1.0, stringNumber: 3, fret: 2 },
      // Bar 14 E7: G#3(1.5) F#3(0.5) G#3(1) + E2
      { beat: 39.0, durationBeats: 2.8, stringNumber: 6, fret: 0 },
      { beat: 39.0, durationBeats: 1.5, stringNumber: 3, fret: 1, annotation: '巴洛克终止导音' },
      { beat: 40.5, durationBeats: 0.5, stringNumber: 4, fret: 4 },
      { beat: 41.0, durationBeats: 1.0, stringNumber: 3, fret: 1 },
      // Bar 15 Am: A3(3) + A2 + 分解
      { beat: 42.0, durationBeats: 2.8, stringNumber: 5, fret: 0 },
      { beat: 42.0, durationBeats: 2.8, stringNumber: 3, fret: 2, annotation: '温柔回归 A3' },
      { beat: 43.0, durationBeats: 1.0, stringNumber: 4, fret: 2 },
      { beat: 44.0, durationBeats: 1.0, stringNumber: 2, fret: 1 },
      // Bar 16 Am 完满终止
      { beat: 45.0, durationBeats: 3.0, stringNumber: 5, fret: 0, annotation: 'Am 完满终止' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 4, fret: 2 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 3, fret: 2 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 2, fret: 1 },
    ],
  },

  // 5. 巴赫 E 小调布列舞曲 (Bourrée in E Minor, BWV 996) — 完整 12 小节双声部复调全谱
  {
    id: 'classic-bach-bourree',
    masterId: 'public-domain',
    isPublicDomainClassic: true,
    composer: 'J.S. Bach (BWV 996 · Public Domain)',
    title: '巴赫 E 小调布列舞曲（完整双声部复调 12 小节）',
    englishTitle: 'Bourrée in E Minor (BWV 996) — Two-Voice Counterpoint Study',
    inspiredBy: '古典吉他与摇滚电吉他共同奉为圣经的巴洛克双声部对位名曲',
    shapeRootId: 'E',
    scaleId: 'harmonic-minor',
    bpm: 112,
    beatsPerBar: 4,
    meterLabel: '4/4 巴洛克复调',
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    difficulty: '高阶',
    recommendedToneId: 'nylon-classical',
    backingStyle: 'solo-guitar',
    overview:
      '巴赫琉特琴组曲 BWV 996 中最著名的布列舞曲：高音与低音两条独立旋律同时反向奔跑，每小节清晰展现 E 小调 → 关系大调 G 大调 → 回归 E 小调的严密巴洛克对位逻辑。既可用古典尼龙弦弹奏，也可在顶栏切换「英伦摇滚」体验经典摇滚改编味！',
    iconicTracks: [
      {
        songTitle: 'Bourrée in E Minor (Suite in E Minor, BWV 996)',
        year: 'c. 1712',
        originalKey: 'E 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '112 BPM · 2/2 (4/4)',
        coreProgression: 'Em - B7 - G - Em - G - C - D - G → Em - Am - B7 - Em',
        leadTheoryNote: '同时练习独立低音线条与高音连贯旋律，是提升吉他复调视野与跨弦控制力的终极神曲。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · 弱起引入与主题上行', startBar: 1, endBar: 4, focusTip: '第 1 小节尾拍 E4→F♯4 轻巧弱起，切入第 2 小节高/低双声部同步对位。' },
      { id: 'B', label: '5–8 小节 · 关系大调 G 过渡终止', startBar: 5, endBar: 8, focusTip: '注意第 3–4 拍低音阶梯下行，平稳推入第 5 小节 G 大调明朗落点。' },
      { id: 'C', label: '9–12 小节 · E 小调复调再现与完满收束', startBar: 9, endBar: 12, focusTip: '第 11 小节清晰交代 4 弦 1 品 D♯3 与 5 弦 2 品 B2 导音张力，第 12 小节稳归 Em。' },
    ],
    backingChords: [
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 2 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 2 },
      { rootPcStandard: 2, quality: 'maj', roman: '♭VII', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
      { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 2 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
      { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 2 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 2 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 2 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1: Em 饱满引子 + 经典尾拍弱起 E4-F#4
      { beat: 0.0, durationBeats: 2.5, stringNumber: 6, fret: 0, annotation: '巴洛克起奏' },
      { beat: 0.0, durationBeats: 2.5, stringNumber: 4, fret: 2 },
      { beat: 0.0, durationBeats: 2.5, stringNumber: 3, fret: 0 },
      { beat: 3.0, durationBeats: 0.5, stringNumber: 1, fret: 0, annotation: '经典弱起 E-F♯' },
      { beat: 3.5, durationBeats: 0.5, stringNumber: 1, fret: 2 },

      // Bar 2 (BWV 996 m.1): G4 F#4 E4 | D#4 E4 F#4 vs E2 D3 B2 A2
      { beat: 4.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      { beat: 4.0, durationBeats: 1.0, stringNumber: 1, fret: 3, annotation: 'BWV 996 主题!' },
      { beat: 5.0, durationBeats: 1.0, stringNumber: 4, fret: 0 },
      { beat: 5.0, durationBeats: 0.5, stringNumber: 1, fret: 2 },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 0 },
      { beat: 6.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 6.0, durationBeats: 1.0, stringNumber: 2, fret: 4, annotation: '导音 D♯4 对 B2' },
      { beat: 7.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 7.0, durationBeats: 0.5, stringNumber: 1, fret: 0 },
      { beat: 7.5, durationBeats: 0.5, stringNumber: 1, fret: 2 },

      // Bar 3 (BWV 996 m.2): B3 C#4 D#4 | E4 D4 C4 vs G2 F#2 E2 D3
      { beat: 8.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 8.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },
      { beat: 9.0, durationBeats: 1.0, stringNumber: 6, fret: 2 },
      { beat: 9.0, durationBeats: 0.5, stringNumber: 2, fret: 2 },
      { beat: 9.5, durationBeats: 0.5, stringNumber: 2, fret: 4 },
      { beat: 10.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      { beat: 10.0, durationBeats: 1.0, stringNumber: 1, fret: 0, annotation: '双八度 E' },
      { beat: 11.0, durationBeats: 1.0, stringNumber: 4, fret: 0 },
      { beat: 11.0, durationBeats: 0.5, stringNumber: 2, fret: 3 },
      { beat: 11.5, durationBeats: 0.5, stringNumber: 2, fret: 1 },

      // Bar 4 (BWV 996 m.3): B3 A3 G3 | F#3 G3 A3 vs G2 C3 D3 D3
      { beat: 12.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 12.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 5, fret: 3 },
      { beat: 13.0, durationBeats: 0.5, stringNumber: 3, fret: 2 },
      { beat: 13.5, durationBeats: 0.5, stringNumber: 3, fret: 0 },
      { beat: 14.0, durationBeats: 1.0, stringNumber: 5, fret: 5 },
      { beat: 14.0, durationBeats: 1.0, stringNumber: 4, fret: 4, annotation: 'D 和弦属张力' },
      { beat: 15.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 15.0, durationBeats: 0.5, stringNumber: 3, fret: 0 },
      { beat: 15.5, durationBeats: 0.5, stringNumber: 3, fret: 2 },

      // Bar 5 (BWV 996 m.4): B3 A3 G3 (关系大调 G 落点) + 尾拍弱起 B3 C4
      { beat: 16.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 16.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 4, fret: 0 },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 3, fret: 2 },
      { beat: 18.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 18.0, durationBeats: 1.0, stringNumber: 3, fret: 0, annotation: '关系大调 G 落点' },
      { beat: 19.0, durationBeats: 0.5, stringNumber: 2, fret: 0 },
      { beat: 19.5, durationBeats: 0.5, stringNumber: 2, fret: 1 },

      // Bar 6 (发展): D4 C4 B3 | A3 B3 C4 vs B2 E2 A2 G2
      { beat: 20.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 20.0, durationBeats: 1.0, stringNumber: 2, fret: 3 },
      { beat: 21.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      { beat: 21.0, durationBeats: 0.5, stringNumber: 2, fret: 1 },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 2, fret: 0 },
      { beat: 22.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 22.0, durationBeats: 1.0, stringNumber: 3, fret: 2, annotation: 'Am 复调呼应' },
      { beat: 23.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 23.0, durationBeats: 0.5, stringNumber: 2, fret: 0 },
      { beat: 23.5, durationBeats: 0.5, stringNumber: 2, fret: 1 },

      // Bar 7: B3 A3 G3 | F#3 G3 A3 vs G2 C3 B2 B2
      { beat: 24.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 24.0, durationBeats: 1.0, stringNumber: 2, fret: 0 },
      { beat: 25.0, durationBeats: 1.0, stringNumber: 5, fret: 3 },
      { beat: 25.0, durationBeats: 0.5, stringNumber: 3, fret: 2 },
      { beat: 25.5, durationBeats: 0.5, stringNumber: 3, fret: 0 },
      { beat: 26.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 26.0, durationBeats: 1.0, stringNumber: 4, fret: 4 },
      { beat: 27.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 27.0, durationBeats: 0.5, stringNumber: 3, fret: 0 },
      { beat: 27.5, durationBeats: 0.5, stringNumber: 3, fret: 2 },

      // Bar 8: G3 F#3 E3 过渡再现 + 尾拍弱起 E4 F#4
      { beat: 28.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      { beat: 28.0, durationBeats: 1.0, stringNumber: 3, fret: 0 },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 6, fret: 2 },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 4, fret: 4 },
      { beat: 30.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      { beat: 30.0, durationBeats: 1.0, stringNumber: 4, fret: 2, annotation: '回归 Em 准备再现' },
      { beat: 31.0, durationBeats: 0.5, stringNumber: 1, fret: 0 },
      { beat: 31.5, durationBeats: 0.5, stringNumber: 1, fret: 2 },

      // Bar 9 (主题高区再现): G4 F#4 E4 | D#4 E4 F#4
      { beat: 32.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      { beat: 32.0, durationBeats: 1.0, stringNumber: 1, fret: 3, annotation: '主题复调再现' },
      { beat: 33.0, durationBeats: 1.0, stringNumber: 4, fret: 0 },
      { beat: 33.0, durationBeats: 0.5, stringNumber: 1, fret: 2 },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 1, fret: 0 },
      { beat: 34.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 34.0, durationBeats: 1.0, stringNumber: 2, fret: 4 },
      { beat: 35.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 35.0, durationBeats: 0.5, stringNumber: 1, fret: 0 },
      { beat: 35.5, durationBeats: 0.5, stringNumber: 1, fret: 2 },

      // Bar 10: C5 B4 A4 | B4 A4 G4 vs A2 G2
      { beat: 36.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 36.0, durationBeats: 1.0, stringNumber: 1, fret: 8, annotation: '高音 C5 高潮' },
      { beat: 37.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 37.0, durationBeats: 0.5, stringNumber: 1, fret: 7 },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 1, fret: 5 },
      { beat: 38.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 38.0, durationBeats: 1.0, stringNumber: 1, fret: 7 },
      { beat: 39.0, durationBeats: 1.0, stringNumber: 6, fret: 3 },
      { beat: 39.0, durationBeats: 0.5, stringNumber: 1, fret: 5 },
      { beat: 39.5, durationBeats: 0.5, stringNumber: 1, fret: 3 },

      // Bar 11: F#4 E4 D#4 | E4 F#4 B3 vs C3 B2 B2 (巴洛克终止式!)
      { beat: 40.0, durationBeats: 1.0, stringNumber: 5, fret: 3 },
      { beat: 40.0, durationBeats: 1.0, stringNumber: 1, fret: 2 },
      { beat: 41.0, durationBeats: 1.0, stringNumber: 5, fret: 0 },
      { beat: 41.0, durationBeats: 0.5, stringNumber: 1, fret: 0 },
      { beat: 41.5, durationBeats: 0.5, stringNumber: 2, fret: 4 },
      { beat: 42.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 42.0, durationBeats: 1.0, stringNumber: 4, fret: 1, annotation: '导音 D♯3 终止!' },
      { beat: 43.0, durationBeats: 1.0, stringNumber: 5, fret: 2 },
      { beat: 43.0, durationBeats: 0.5, stringNumber: 4, fret: 2 },
      { beat: 43.5, durationBeats: 0.5, stringNumber: 4, fret: 4 },

      // Bar 12: Em 完满复调终止
      { beat: 44.0, durationBeats: 4.0, stringNumber: 6, fret: 0, annotation: 'Em 巴洛克完满终止' },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 4, fret: 2 },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 3, fret: 0 },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 2, fret: 0 },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 1, fret: 0 },
    ],
  },
];
