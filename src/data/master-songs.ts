/**
 * 八大传奇吉他大师：完整多段落实战曲谱（12–16 小节全谱）与真实代表名曲精准乐理档案
 *
 * 设计说明：
 * 1. 每位大师均配备：
 *    - 「真实代表名曲乐理档案」：严格考证原曲调性、调弦、BPM、拍号、核心和弦进行与主音音阶策略。
 *    - 「完整 12–16 小节实战独奏全谱」：按 4 小节一行分 3–4 个完整音乐段落（主题引入 → 发展 → 高潮 → 收束），
 *      每一拍、每颗弦品、每次推弦幅度与颤音均经过数学验算，可直接整首演奏或按段落 A-B 循环跟练。
 */

import type { GuitarToneId } from '../core/audio-engine';
import type { BackingBarChord, LickNote, MasterId } from './master-styles';
import { MASTER_SECONDARY_SONGS } from './master-songs-extra';

export interface IconicTrackReference {
  songTitle: string;
  year: string;
  originalKey: string;
  tuning: string;
  bpmAndMeter: string;
  coreProgression: string;
  leadTheoryNote: string;
}

export interface SongSectionMeta {
  id: string;
  label: string;
  /** 1-based 起止小节号（含首尾） */
  startBar: number;
  endBar: number;
  focusTip: string;
}

export interface MasterFullSongStudy {
  id: string;
  masterId: MasterId | 'public-domain';
  title: string;
  englishTitle: string;
  inspiredBy: string;
  /** 公版名曲标识与作曲家（用于 1:1 真实完整吉他谱库） */
  isPublicDomainClassic?: boolean;
  composer?: string;
  shapeRootId: string;
  scaleId: string;
  bpm: number;
  /** 每小节拍数（默认 4；3/4 华尔兹用 3，6/8 复合拍用 6 或 3） */
  beatsPerBar?: number;
  /** 拍号与律动展示标签（如 "4/4 直拍" / "3/4 古典分解" / "12/8 摇摆"） */
  meterLabel?: string;
  totalBars: number;
  totalBeats: number;
  feel: 'straight' | 'shuffle';
  difficulty: '入门' | '进阶' | '高阶' | '大师级';
  /** 可选推荐音色（如原声钢弦、尼龙古典吉他、电吉他摇滚主音） */
  recommendedToneId?: GuitarToneId;
  /** 伴奏模式：完整乐队（鼓+贝斯+和弦） / 轻原声 / 纯独奏吉他（古典/指弹独奏不加架子鼓） */
  backingStyle?: 'band' | 'acoustic-bass' | 'solo-guitar';
  overview: string;
  /** 真实代表名曲精准乐理档案 */
  iconicTracks: readonly IconicTrackReference[];
  /** 分段导航（支持一键 A-B 循环任意段落） */
  sections: readonly SongSectionMeta[];
  /** 逐小节伴奏和弦（beats 总和严格等于 totalBeats） */
  backingChords: readonly BackingBarChord[];
  /** 完整多小节逐音六线谱事件 */
  notes: readonly LickNote[];
}

export const MASTER_FULL_SONGS: Record<MasterId, MasterFullSongStudy> = {
  slash: {
    id: 'song-slash-sunset',
    masterId: 'slash',
    title: '日落大道史诗独奏（16 小节完整全谱）',
    englishTitle: 'Sunset Strip Anthem — Full 16-Bar Solo Study',
    inspiredBy: '致敬 Sweet Child O\' Mine / November Rain 经典叙事结构',
    shapeRootId: 'E',
    scaleId: 'minor-blues',
    bpm: 96,
    totalBars: 16,
    totalBeats: 64,
    feel: 'straight',
    difficulty: '高阶',
    overview:
      '完整演绎 Slash 最具代表性的四段式摇滚独奏架构：12 品 Box 1 泣诉推弦开篇 → 斜向滑音贯穿中把位 → V7 和弦瞬间切入和声小调导音（D♯）制造戏剧张力 → 15–17 品高把位连发全音推弦推向高潮。',
    iconicTracks: [
      {
        songTitle: 'Sweet Child O\' Mine',
        year: '1987',
        originalKey: 'D♭ 大调 → E♭ 小调（降半音下 D / Em 指型）',
        tuning: 'E♭ Standard (全弦降半音)',
        bpmAndMeter: '125 BPM · 4/4',
        coreProgression: '前奏/主歌 D - C - G - D；后段主音独奏 Em - C - B7 - Em',
        leadTheoryNote: '前半段用 D Mixolydian 歌唱旋律，后半段切入 E 小调五声并在 B7 瞬间点亮和声小调大七度 D♯ 导音。',
      },
      {
        songTitle: 'November Rain (终曲独奏)',
        year: '1991',
        originalKey: 'B 大调 / D 小调（部分段落标准/降半音）',
        tuning: 'E♭ Standard',
        bpmAndMeter: '79 BPM · 4/4',
        coreProgression: '主歌 F - Dm - C；终曲史诗循环 Dm - C - B♭ - C',
        leadTheoryNote: '极度克制的歌唱性全音推弦，长音落点紧扣和弦三音与五音，配合 Les Paul 琴颈拾音器温暖延音。',
      },
    ],
    sections: [
      { id: 'A', label: 'A 段 · 12 品泣诉主题', startBar: 1, endBar: 4, focusTip: '稳住 3 弦 14 品全音推弦音准，推满后立刻接入均匀摇滚颤音。' },
      { id: 'B', label: 'B 段 · 斜向跨把位旋律', startBar: 5, endBar: 8, focusTip: '利用无名指滑音流畅跨越 Box 1 → Box 2 → Box 3。' },
      { id: 'C', label: 'C 段 · 和声小调导音张力', startBar: 9, endBar: 12, focusTip: '第 11 小节进入 B7 时精准点亮 1 弦 11 品与 4 弦 13 品导音 D♯！' },
      { id: 'D', label: 'D 段 · 15–17 品高潮收束', startBar: 13, endBar: 16, focusTip: '高把位两连发全音推弦直冲高音主音 E5/G5，最后经蓝音回落收尾。' },
    ],
    backingChords: [
      // A 段 (1-4): Em - C - D - Em
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      // B 段 (5-8): Em - C - G - D
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: '♭VII', beats: 4 },
      // C 段 (9-12): Em - C - B7 - Em
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      // D 段 (13-16): C - D - B7 - Em
      { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) Em
      { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 12 },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 2.0, stringNumber: 3, fret: 14, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '主题泣诉推弦' },
      { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 3.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      // Bar 2 (4..8) C
      { beat: 4.0, durationBeats: 1.5, stringNumber: 2, fret: 13, vibrato: 'rock', annotation: '落 C 根音' },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 6.0, durationBeats: 0.5, stringNumber: 3, fret: 14 },
      { beat: 6.5, durationBeats: 1.5, stringNumber: 3, fret: 12, vibrato: 'rock' },
      // Bar 3 (8..12) D
      { beat: 8.0, durationBeats: 0.5, stringNumber: 3, fret: 14 },
      { beat: 8.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 9.0, durationBeats: 1.5, stringNumber: 2, fret: 15, vibrato: 'wide', annotation: 'D 根音长唱' },
      { beat: 10.5, durationBeats: 0.5, stringNumber: 1, fret: 14, annotation: 'D 大三度 F♯' },
      { beat: 11.0, durationBeats: 1.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2 },
      // Bar 4 (12..16) Em
      { beat: 12.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 12.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 13.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 13.5, durationBeats: 0.5, stringNumber: 3, fret: 15, annotation: '♭5 蓝音' },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 4, fret: 14, vibrato: 'rock', annotation: '回归主音 E' },

      // Bar 5 (16..20) Em — 斜向起步
      { beat: 16.0, durationBeats: 0.5, stringNumber: 5, fret: 7 },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 5, fret: 10, articulation: 'hammer' },
      { beat: 17.0, durationBeats: 0.5, stringNumber: 4, fret: 7 },
      { beat: 17.5, durationBeats: 0.5, stringNumber: 4, fret: 9, articulation: 'hammer' },
      { beat: 18.0, durationBeats: 0.5, stringNumber: 4, fret: 12, articulation: 'slide-in', slideFromSemitones: -3, annotation: '滑入中区' },
      { beat: 18.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 19.0, durationBeats: 1.0, stringNumber: 3, fret: 12, articulation: 'slide-in', slideFromSemitones: -3 },
      // Bar 6 (20..24) C
      { beat: 20.0, durationBeats: 1.0, stringNumber: 2, fret: 13, vibrato: 'rock' },
      { beat: 21.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 2, fret: 15, articulation: 'hammer' },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: 'C 的大三度 E5' },
      // Bar 7 (24..28) G
      { beat: 24.0, durationBeats: 0.5, stringNumber: 1, fret: 15 },
      { beat: 24.5, durationBeats: 0.5, stringNumber: 1, fret: 14, articulation: 'pull' },
      { beat: 25.0, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 25.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: 'G 大三度 B4' },
      // Bar 8 (28..32) D
      { beat: 28.0, durationBeats: 0.5, stringNumber: 3, fret: 11 },
      { beat: 28.5, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'hammer' },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 2, fret: 15, vibrato: 'rock' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 1, fret: 14, articulation: 'bend', bendSemitones: 1, vibrato: 'rock', annotation: '半音推→G5' },

      // Bar 9 (32..36) Em — C 段和声小调铺垫
      { beat: 32.0, durationBeats: 1.0, stringNumber: 1, fret: 12, vibrato: 'rock' },
      { beat: 33.0, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 2, fret: 13 },
      { beat: 34.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 34.5, durationBeats: 0.5, stringNumber: 3, fret: 14 },
      { beat: 35.0, durationBeats: 1.0, stringNumber: 3, fret: 12 },
      // Bar 10 (36..40) C
      { beat: 36.0, durationBeats: 1.5, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: '♭6 张力蓄势' },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 1, fret: 15, vibrato: 'rock' },
      // Bar 11 (40..44) B7 — 纯正和声小调导音爆发!
      { beat: 40.0, durationBeats: 0.5, stringNumber: 1, fret: 11, annotation: '导音 D♯!' },
      { beat: 40.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'hammer' },
      { beat: 41.0, durationBeats: 0.5, stringNumber: 1, fret: 11, articulation: 'pull' },
      { beat: 41.5, durationBeats: 0.5, stringNumber: 2, fret: 13, annotation: '增二度色彩' },
      { beat: 42.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 42.5, durationBeats: 0.5, stringNumber: 3, fret: 14 },
      { beat: 43.0, durationBeats: 1.0, stringNumber: 4, fret: 13, vibrato: 'rock', annotation: '低八度导音' },
      // Bar 12 (44..48) Em
      { beat: 44.0, durationBeats: 0.5, stringNumber: 3, fret: 12 },
      { beat: 44.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 1, fret: 11, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '导音半音推→E5!' },

      // Bar 13 (48..52) C — D 段 15–17 品高潮
      { beat: 48.0, durationBeats: 1.0, stringNumber: 1, fret: 15, vibrato: 'rock' },
      { beat: 49.0, durationBeats: 0.5, stringNumber: 1, fret: 17, articulation: 'hammer' },
      { beat: 49.5, durationBeats: 0.5, stringNumber: 1, fret: 15, articulation: 'pull' },
      { beat: 50.0, durationBeats: 2.0, stringNumber: 2, fret: 17, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高区推→F♯5' },
      // Bar 14 (52..56) D
      { beat: 52.0, durationBeats: 1.0, stringNumber: 1, fret: 17, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '17品推→B5!' },
      { beat: 53.0, durationBeats: 0.5, stringNumber: 1, fret: 17 },
      { beat: 53.5, durationBeats: 0.5, stringNumber: 1, fret: 15, articulation: 'pull' },
      { beat: 54.0, durationBeats: 2.0, stringNumber: 2, fret: 15, vibrato: 'wide' },
      // Bar 15 (56..60) B7
      { beat: 56.0, durationBeats: 0.5, stringNumber: 1, fret: 14 },
      { beat: 56.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 57.0, durationBeats: 0.5, stringNumber: 1, fret: 11, articulation: 'pull', annotation: '导音收束' },
      { beat: 57.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 58.0, durationBeats: 2.0, stringNumber: 2, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮终极推→E5' },
      // Bar 16 (60..64) Em
      { beat: 60.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 60.5, durationBeats: 0.5, stringNumber: 3, fret: 15, annotation: '♭5 蓝音' },
      { beat: 61.0, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'pull' },
      { beat: 61.5, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'pull' },
      { beat: 62.0, durationBeats: 2.0, stringNumber: 4, fret: 14, vibrato: 'wide', annotation: '史诗定格 E' },
    ],
  },

  srv: {
    id: 'song-srv-austin-shuffle',
    masterId: 'srv',
    title: '奥斯汀午夜 12 小节德州布鲁斯全谱',
    englishTitle: 'Austin Midnight Shuffle — Complete 12-Bar Texas Blues',
    inspiredBy: '致敬 Pride and Joy / Texas Flood / Scuttle Buttin\' 完整 12 小节结构',
    shapeRootId: 'E',
    scaleId: 'hybrid-blues',
    bpm: 114,
    totalBars: 12,
    totalBeats: 48,
    feel: 'shuffle',
    difficulty: '高阶',
    overview:
      '完整标准 12 小节德州电布鲁斯全谱：前 4 小节开放把位重型 Shuffle 扫击与 ♭3→3 撞击 → 第 5–6 小节转 IV7（A7）切入 5 品双音与蓝音 → 第 7–8 小节直冲 12 品 Box 1 爆发 → 第 9–12 小节经典 V7→IV7→I7→V7 下行瀑布与德州 Turnaround。',
    iconicTracks: [
      {
        songTitle: 'Pride and Joy',
        year: '1983',
        originalKey: 'E♭ 调 12-Bar Blues（降半音下 E 把位）',
        tuning: 'E♭ Standard (.013 粗弦)',
        bpmAndMeter: '128 BPM · 4/4 Shuffle',
        coreProgression: '标准 12 小节：E7(4) - A7(2) - E7(2) - B7(1) - A7(1) - E7(1) - B7(1)',
        leadTheoryNote: '标志性右手上下扫击闷音 Shuffle 伴奏，独奏融合开放把位 E 蓝调音阶与 12 品 Box 1 猛烈推弦。',
      },
      {
        songTitle: 'Texas Flood',
        year: '1983',
        originalKey: 'G♭ 调慢布鲁斯（降半音下 G 把位）',
        tuning: 'E♭ Standard',
        bpmAndMeter: '62 BPM · 12/8 Slow Blues',
        coreProgression: '慢 12 小节：G7 - C7 - G7 - D7 - C7 - G7 - D7',
        leadTheoryNote: '3–6 品厚重推弦与猛烈 Rake 扫击起音，极具动态反差与人声撕裂张力。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · I7 德州开篇', startBar: 1, endBar: 4, focusTip: '右手强力下拨配 2:1 三连音摇摆，6/3 弦小三度轻推向大三度。' },
      { id: 'B', label: '5–8 小节 · IV7 推进与 12 品爆发', startBar: 5, endBar: 8, focusTip: '第 5 小节切入 A7 精准落 A 音与 G 音，第 7 小节瞬间跃升至 12 品高区。' },
      { id: 'C', label: '9–12 小节 · V7 瀑布与 Turnaround', startBar: 9, endBar: 12, focusTip: '穿过高/低两个八度 ♭5 蓝音直落 6 弦空弦，第 12 小节稳稳挂住 B7 收尾。' },
    ],
    backingChords: [
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) E7
      { beat: 0.0, durationBeats: 0.67, stringNumber: 6, fret: 0, annotation: '空弦重击' },
      { beat: 0.67, durationBeats: 0.33, stringNumber: 6, fret: 3, articulation: 'bend', bendSemitones: 0.5 },
      { beat: 1.0, durationBeats: 0.67, stringNumber: 6, fret: 4, annotation: '大三度' },
      { beat: 1.67, durationBeats: 0.33, stringNumber: 5, fret: 2 },
      { beat: 2.0, durationBeats: 0.67, stringNumber: 4, fret: 0 },
      { beat: 2.67, durationBeats: 0.33, stringNumber: 4, fret: 2, articulation: 'hammer' },
      { beat: 3.0, durationBeats: 0.33, stringNumber: 3, fret: 0 },
      { beat: 3.33, durationBeats: 0.67, stringNumber: 3, fret: 1, articulation: 'hammer', annotation: '♭3→3 撞击' },
      // Bar 2 (4..8) E7
      { beat: 4.0, durationBeats: 0.67, stringNumber: 2, fret: 3, articulation: 'rake', annotation: 'SRV Rake' },
      { beat: 4.67, durationBeats: 0.33, stringNumber: 1, fret: 0 },
      { beat: 5.0, durationBeats: 0.67, stringNumber: 2, fret: 3 },
      { beat: 5.67, durationBeats: 0.33, stringNumber: 2, fret: 0, articulation: 'pull' },
      { beat: 6.0, durationBeats: 0.67, stringNumber: 3, fret: 3, annotation: '♭5 蓝音' },
      { beat: 6.67, durationBeats: 0.33, stringNumber: 3, fret: 2, articulation: 'pull' },
      { beat: 7.0, durationBeats: 1.0, stringNumber: 4, fret: 2, vibrato: 'rock' },
      // Bar 3 (8..12) E7
      { beat: 8.0, durationBeats: 0.67, stringNumber: 3, fret: 4, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 8.67, durationBeats: 0.33, stringNumber: 2, fret: 3 },
      { beat: 9.0, durationBeats: 0.67, stringNumber: 1, fret: 0 },
      { beat: 9.67, durationBeats: 0.33, stringNumber: 1, fret: 3, articulation: 'hammer' },
      { beat: 10.0, durationBeats: 0.67, stringNumber: 1, fret: 0, articulation: 'pull' },
      { beat: 10.67, durationBeats: 0.33, stringNumber: 2, fret: 3 },
      { beat: 11.0, durationBeats: 1.0, stringNumber: 3, fret: 2, articulation: 'bend', bendSemitones: 2 },
      // Bar 4 (12..16) E7
      { beat: 12.0, durationBeats: 0.67, stringNumber: 3, fret: 0, articulation: 'bend', bendSemitones: 0.5 },
      { beat: 12.67, durationBeats: 0.33, stringNumber: 4, fret: 2 },
      { beat: 13.0, durationBeats: 0.67, stringNumber: 4, fret: 0, articulation: 'pull' },
      { beat: 13.67, durationBeats: 0.33, stringNumber: 5, fret: 2 },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 6, fret: 0, annotation: '空弦蓄力转 IV7' },

      // Bar 5 (16..20) A7 — 切入 IV7 精准和声内音
      { beat: 16.0, durationBeats: 0.67, stringNumber: 5, fret: 0, annotation: 'A7 根音' },
      { beat: 16.67, durationBeats: 0.33, stringNumber: 4, fret: 2 },
      { beat: 17.0, durationBeats: 0.67, stringNumber: 3, fret: 2, annotation: 'A 音共鸣' },
      { beat: 17.67, durationBeats: 0.33, stringNumber: 3, fret: 0 },
      { beat: 18.0, durationBeats: 1.0, stringNumber: 2, fret: 3, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '推→E4' },
      { beat: 19.0, durationBeats: 1.0, stringNumber: 1, fret: 3, articulation: 'bend', bendSemitones: 0.5, annotation: 'A7 小七音 G' },
      // Bar 6 (20..24) A7
      { beat: 20.0, durationBeats: 0.67, stringNumber: 1, fret: 5, articulation: 'slide-in', slideFromSemitones: -2, annotation: '5品 A7 靶心' },
      { beat: 20.67, durationBeats: 0.33, stringNumber: 2, fret: 5 },
      { beat: 21.0, durationBeats: 0.67, stringNumber: 2, fret: 8 },
      { beat: 21.67, durationBeats: 0.33, stringNumber: 2, fret: 5, articulation: 'pull' },
      { beat: 22.0, durationBeats: 0.67, stringNumber: 3, fret: 7, articulation: 'bend', bendSemitones: 2 },
      { beat: 22.67, durationBeats: 0.33, stringNumber: 3, fret: 6, annotation: 'A7 大三度 C♯' },
      { beat: 23.0, durationBeats: 1.0, stringNumber: 4, fret: 7, vibrato: 'rock' },
      // Bar 7 (24..28) E7 — 跃升至 12 品高把位 Box 1!
      { beat: 24.0, durationBeats: 1.0, stringNumber: 3, fret: 14, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '12品高潮推弦!' },
      { beat: 25.0, durationBeats: 0.67, stringNumber: 2, fret: 12 },
      { beat: 25.67, durationBeats: 0.33, stringNumber: 1, fret: 12, articulation: 'rake' },
      { beat: 26.0, durationBeats: 1.0, stringNumber: 2, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→高音主音 E5' },
      { beat: 27.0, durationBeats: 1.0, stringNumber: 1, fret: 12 },
      // Bar 8 (28..32) E7
      { beat: 28.0, durationBeats: 0.67, stringNumber: 2, fret: 15 },
      { beat: 28.67, durationBeats: 0.33, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 29.0, durationBeats: 0.67, stringNumber: 3, fret: 15, annotation: '高区 ♭5' },
      { beat: 29.67, durationBeats: 0.33, stringNumber: 3, fret: 14, articulation: 'pull' },
      { beat: 30.0, durationBeats: 0.67, stringNumber: 3, fret: 12, articulation: 'pull' },
      { beat: 30.67, durationBeats: 0.33, stringNumber: 3, fret: 13, articulation: 'hammer', annotation: '锤入大三度 G♯' },
      { beat: 31.0, durationBeats: 1.0, stringNumber: 4, fret: 14, vibrato: 'rock' },

      // Bar 9 (32..36) B7 (V7)
      { beat: 32.0, durationBeats: 1.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: 'V7 尖峰推弦' },
      { beat: 33.0, durationBeats: 0.67, stringNumber: 1, fret: 12 },
      { beat: 33.67, durationBeats: 0.33, stringNumber: 2, fret: 15 },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: '稳落 B7 根音!' },
      // Bar 10 (36..40) A7 (IV7)
      { beat: 36.0, durationBeats: 0.67, stringNumber: 3, fret: 14, annotation: 'A 根音' },
      { beat: 36.67, durationBeats: 0.33, stringNumber: 3, fret: 12, articulation: 'pull' },
      { beat: 37.0, durationBeats: 0.67, stringNumber: 4, fret: 14 },
      { beat: 37.67, durationBeats: 0.33, stringNumber: 4, fret: 12, articulation: 'pull' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 3, fret: 12, articulation: 'bend', bendSemitones: 0.5, vibrato: 'rock' },
      // Bar 11 (40..44) E7 — 极速空弦蓝音瀑布
      { beat: 40.0, durationBeats: 0.33, stringNumber: 2, fret: 3 },
      { beat: 40.33, durationBeats: 0.33, stringNumber: 2, fret: 0, articulation: 'pull' },
      { beat: 40.67, durationBeats: 0.33, stringNumber: 3, fret: 3, annotation: '开放蓝音瀑布' },
      { beat: 41.0, durationBeats: 0.33, stringNumber: 3, fret: 2, articulation: 'pull' },
      { beat: 41.33, durationBeats: 0.33, stringNumber: 3, fret: 0, articulation: 'pull' },
      { beat: 41.67, durationBeats: 0.33, stringNumber: 4, fret: 2 },
      { beat: 42.0, durationBeats: 0.67, stringNumber: 4, fret: 0, articulation: 'pull' },
      { beat: 42.67, durationBeats: 0.33, stringNumber: 5, fret: 2 },
      { beat: 43.0, durationBeats: 1.0, stringNumber: 6, fret: 0 },
      // Bar 12 (44..48) B7 — 经典德州 Turnaround
      { beat: 44.0, durationBeats: 0.67, stringNumber: 5, fret: 0 },
      { beat: 44.67, durationBeats: 0.33, stringNumber: 5, fret: 1, articulation: 'hammer' },
      { beat: 45.0, durationBeats: 1.0, stringNumber: 5, fret: 2, annotation: 'B7 Turnaround' },
      { beat: 46.0, durationBeats: 2.0, stringNumber: 3, fret: 4, vibrato: 'rock', annotation: '属七悬停回环' },
    ],
  },

  'bb-king': {
    id: 'song-bb-beale-street',
    masterId: 'bb-king',
    title: '比尔街午夜 12 小节 B.B. Box 全谱',
    englishTitle: 'Beale Street Midnight — Complete 12-Bar B.B. Box Study',
    inspiredBy: '致敬 Sweet Little Angel / Every Day I Have the Blues 呼吸感分句',
    shapeRootId: 'A',
    scaleId: 'hybrid-blues',
    bpm: 82,
    totalBars: 12,
    totalBeats: 48,
    feel: 'shuffle',
    difficulty: '进阶',
    overview:
      '全曲牢牢围绕 A 调 2 弦 10 品 B.B. Box 锚点展开：前 4 小节示范标志性“问句—留白—答句”人声结构与高频蝴蝶颤音；第 5–6 小节 D7 降临瞬间用半音推弦精准咬住小七音 C；最后 4 小节跃升至 14 品 1.5 音呐喊再优雅落回 2 弦 10 品。',
    iconicTracks: [
      {
        songTitle: 'The Thrill Is Gone',
        year: '1969',
        originalKey: 'B 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '90 BPM · 4/4 Straight',
        coreProgression: '小调 12 小节：Bm7(4) - Em7(2) - Bm7(2) - G7(1) - F♯7(1) - Bm7(2)',
        leadTheoryNote: '标志性 G7(♭VI7) → F♯7(V7) 下行张力，B.B. 用极少音符搭配高频蝴蝶颤音营造深邃泣诉感。',
      },
      {
        songTitle: 'Sweet Little Angel',
        year: '1956',
        originalKey: 'D♭ 大调（12-Bar Slow Blues）',
        tuning: 'Standard E',
        bpmAndMeter: '66 BPM · 12/8 Slow Blues',
        coreProgression: 'I7 - IV7 - I7 - V7 - IV7 - I7',
        leadTheoryNote: 'B.B. Box 的教科书发源地：大六度滑入主音，2 弦大九度全音推向大三度、半音推向小三度。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · B.B. Box 呼应主题', startBar: 1, endBar: 4, focusTip: '切记留出呼吸空拍，落 2 弦 10 品主音时手掌悬空高频抖动（蝴蝶颤音）。' },
      { id: 'B', label: '5–8 小节 · IV7 色彩变色与回归', startBar: 5, endBar: 8, focusTip: '第 5 小节 D7 时将 2 弦 12 品仅推半音至 C5，精准对应 D7 小七音！' },
      { id: 'C', label: '9–12 小节 · 1.5 音高潮呐喊收尾', startBar: 9, endBar: 12, focusTip: '第 10 小节 1 弦 14 品推满 3 半音直抵 A5，随后优雅落回主音锚点。' },
    ],
    backingChords: [
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) A7 — 黄金问句
      { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: -2, annotation: '大六度 F♯' },
      { beat: 1.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '锚点主音+蝴蝶颤音' },
      // Bar 2 (4..8) A7 — 甜美答句
      { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 5.0, durationBeats: 1.5, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '全音推→大三度 C♯' },
      { beat: 6.5, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'butterfly' },
      // Bar 3 (8..12) A7 — 大三度歌唱
      { beat: 8.0, durationBeats: 0.5, stringNumber: 3, fret: 11 },
      { beat: 8.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 9.0, durationBeats: 1.5, stringNumber: 1, fret: 9, vibrato: 'butterfly', annotation: '高音大三度 C♯' },
      { beat: 10.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 11.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'butterfly' },
      // Bar 4 (12..16) A7 — 过渡至 IV7 的小七音牵引
      { beat: 13.0, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 13.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 14.0, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
      { beat: 14.5, durationBeats: 1.5, stringNumber: 3, fret: 12, vibrato: 'butterfly', annotation: 'G 音牵引至 D7' },

      // Bar 5 (16..20) D7 (IV7) — 色彩魔术切小三度/D7 小七音!
      { beat: 16.0, durationBeats: 2.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 1, vibrato: 'butterfly', annotation: '半音推→C (D7的♭7!)' },
      { beat: 18.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 18.5, durationBeats: 1.5, stringNumber: 1, fret: 10, vibrato: 'butterfly', annotation: 'D7 根音 D5' },
      // Bar 6 (20..24) D7
      { beat: 20.5, durationBeats: 0.5, stringNumber: 2, fret: 13, annotation: '直接落 C5' },
      { beat: 21.0, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 3, fret: 12 },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'butterfly' },
      // Bar 7 (24..28) A7 — 重回大调温暖
      { beat: 24.5, durationBeats: 0.5, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 25.0, durationBeats: 1.5, stringNumber: 1, fret: 9, vibrato: 'butterfly', annotation: '重亮大三度 C♯' },
      { beat: 26.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 27.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'butterfly' },
      // Bar 8 (28..32) A7
      { beat: 29.0, durationBeats: 1.0, stringNumber: 1, fret: 12, vibrato: 'butterfly', annotation: '五音蓄势' },
      { beat: 30.0, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'pull' },
      { beat: 30.5, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'butterfly' },

      // Bar 9 (32..36) E7 (V7) — 高把位爆发!
      { beat: 32.0, durationBeats: 2.0, stringNumber: 1, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '高潮推→F♯5' },
      { beat: 34.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 34.5, durationBeats: 1.5, stringNumber: 2, fret: 12, vibrato: 'butterfly', annotation: 'E7 五音 B4' },
      // Bar 10 (36..40) D7 (IV7) — 1.5 音人声呐喊!
      { beat: 36.0, durationBeats: 2.0, stringNumber: 1, fret: 14, articulation: 'bend', bendSemitones: 3, vibrato: 'butterfly', annotation: '1.5音大推→A5!' },
      { beat: 38.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 38.5, durationBeats: 1.5, stringNumber: 1, fret: 10, vibrato: 'butterfly', annotation: '落 D5' },
      // Bar 11 (40..44) A7
      { beat: 40.0, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 40.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
      { beat: 41.0, durationBeats: 0.5, stringNumber: 3, fret: 11 },
      { beat: 41.5, durationBeats: 2.5, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '主音锚点定海神针' },
      // Bar 12 (44..48) E7
      { beat: 44.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 45.0, durationBeats: 1.0, stringNumber: 2, fret: 12, vibrato: 'butterfly', annotation: 'B4 悬留回环' },
      { beat: 46.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'butterfly', annotation: 'E5 属七呼唤' },
    ],
  },

  'gary-moore': {
    id: 'song-gm-dublin-rain',
    masterId: 'gary-moore',
    title: '都柏林夜雨 · 16 小节小调五度圈史诗全谱',
    englishTitle: 'Dublin Rain Blues — Complete 16-Bar Minor Fifths Solo',
    inspiredBy: '致敬 Still Got the Blues / Parisian Walkways 小调五度下行经典',
    shapeRootId: 'A',
    scaleId: 'aeolian',
    bpm: 72,
    totalBars: 16,
    totalBeats: 64,
    feel: 'straight',
    difficulty: '大师级',
    overview:
      '完整走完两轮震撼人心的小调五度下行进行（Dm7→G7→Cmaj7→Fmaj7→Bm7♭5→E7→Am）：A/B 段示范歌剧般深情的长延音和弦内音泣诉与导音 G♯ 解决，C 段陡然切入标志性自然小调三连音极速爆发串，D 段在 12–17 品高区推弦泪崩收束。',
    iconicTracks: [
      {
        songTitle: 'Still Got the Blues (For You)',
        year: '1990',
        originalKey: 'A 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '58 BPM · 6/8 (12/8)',
        coreProgression: 'Dm9 - G13 - Cmaj7 - Fmaj7 - Bm7♭5 - E7 - Am（纯正小调五度圈下行）',
        leadTheoryNote: '旋律每一个长音都死死咬住当前和弦三音与九音，配合 Les Paul 高延音宽幅颤音与中段十六分六连音爆发。',
      },
      {
        songTitle: 'Parisian Walkways',
        year: '1979',
        originalKey: 'A 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '72 BPM · 4/4 (12/8 律动)',
        coreProgression: 'Am - Dm7 - G7 - Cmaj7 - Fmaj7 - Bm7♭5 - E7 - Am',
        leadTheoryNote: '电吉他史上最著名的超长无限反馈延音名场面，核心是自然小调 + E7 处还原大七度 G♯。',
      },
    ],
    sections: [
      { id: 'A', label: 'A 段 · 五度下行泣诉主题', startBar: 1, endBar: 4, focusTip: '第 1 小节 E→F 半音推弦直击 Dm7 小三度，第 3 小节落 E 直击 Cmaj7 大三度！' },
      { id: 'B', label: 'B 段 · Bm7♭5 → E7 导音解决', startBar: 5, endBar: 8, focusTip: '第 6 小节滑入 2 弦 9 品 G♯（和声小调导音），充分拉满宽幅歌唱颤音。' },
      { id: 'C', label: 'C 段 · 高速三连音爆发瀑布', startBar: 9, endBar: 12, focusTip: '先以 75% 慢速练匀 1/2/3 弦三连音勾弦颗粒感，再加速冲击原速。' },
      { id: 'D', label: 'D 段 · 高把位史诗高潮收束', startBar: 13, endBar: 16, focusTip: '第 14 小节高把位导音 G♯5 半音推至 A5，第 15–16 小节长延音咏叹收尾。' },
    ],
    backingChords: [
      // Round 1 (Bars 1-8)
      { rootPcStandard: 2, quality: 'min7', roman: 'iv7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: '♭VII7', beats: 4 },
      { rootPcStandard: 0, quality: 'maj7', roman: '♭IIImaj7', beats: 4 },
      { rootPcStandard: 5, quality: 'maj7', roman: '♭VImaj7', beats: 4 },
      { rootPcStandard: 11, quality: 'm7b5', roman: 'iiø7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
      // Round 2 (Bars 9-16)
      { rootPcStandard: 2, quality: 'min7', roman: 'iv7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: '♭VII7', beats: 4 },
      { rootPcStandard: 0, quality: 'maj7', roman: '♭IIImaj7', beats: 4 },
      { rootPcStandard: 5, quality: 'maj7', roman: '♭VImaj7', beats: 4 },
      { rootPcStandard: 11, quality: 'm7b5', roman: 'iiø7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) Dm7
      { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 5 },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 3.0, stringNumber: 2, fret: 5, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '半音推→F (Dm7小三度!)' },
      // Bar 2 (4..8) G7
      { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 5 },
      { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 5.0, durationBeats: 3.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→A4 长唱' },
      // Bar 3 (8..12) Cmaj7
      { beat: 8.0, durationBeats: 0.5, stringNumber: 2, fret: 8 },
      { beat: 8.5, durationBeats: 0.5, stringNumber: 2, fret: 6, articulation: 'pull' },
      { beat: 9.0, durationBeats: 3.0, stringNumber: 2, fret: 5, vibrato: 'wide', annotation: '落 E4 (Cmaj7大三度!)' },
      // Bar 4 (12..16) Fmaj7
      { beat: 12.0, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 12.5, durationBeats: 0.5, stringNumber: 3, fret: 5, articulation: 'pull' },
      { beat: 13.0, durationBeats: 3.0, stringNumber: 2, fret: 10, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: 'Fmaj7 大三度 A4' },

      // Bar 5 (16..20) Bm7b5
      { beat: 16.0, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'wide' },
      { beat: 17.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer' },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: 'Bm7♭5 小三度 D5' },
      // Bar 6 (20..24) E7 — 导音 G♯!
      { beat: 20.0, durationBeats: 2.5, stringNumber: 2, fret: 9, articulation: 'slide-in', slideFromSemitones: -1, vibrato: 'wide', annotation: 'E7 导音 G♯!' },
      { beat: 22.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'hammer' },
      { beat: 23.0, durationBeats: 1.0, stringNumber: 2, fret: 12, articulation: 'hammer' },
      // Bar 7 (24..28) Am
      { beat: 24.0, durationBeats: 2.5, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→E5 歌剧长音' },
      { beat: 26.5, durationBeats: 1.5, stringNumber: 1, fret: 8, vibrato: 'wide', annotation: 'Am 小三度 C5' },
      // Bar 8 (28..32) Am
      { beat: 28.0, durationBeats: 1.0, stringNumber: 1, fret: 7, articulation: 'pull' },
      { beat: 29.0, durationBeats: 3.0, stringNumber: 1, fret: 5, vibrato: 'wide', annotation: 'Am 主音蓄力' },

      // Bar 9 (32..36) Dm7 — C 段标志性高速三连音爆发!
      { beat: 32.0, durationBeats: 0.33, stringNumber: 1, fret: 8, annotation: '爆发三连音起手' },
      { beat: 32.33, durationBeats: 0.33, stringNumber: 1, fret: 7, articulation: 'pull' },
      { beat: 32.67, durationBeats: 0.33, stringNumber: 1, fret: 5, articulation: 'pull' },
      { beat: 33.0, durationBeats: 0.33, stringNumber: 2, fret: 8 },
      { beat: 33.33, durationBeats: 0.33, stringNumber: 2, fret: 6, articulation: 'pull' },
      { beat: 33.67, durationBeats: 0.33, stringNumber: 2, fret: 5, articulation: 'pull' },
      { beat: 34.0, durationBeats: 0.33, stringNumber: 3, fret: 7 },
      { beat: 34.33, durationBeats: 0.33, stringNumber: 3, fret: 5, articulation: 'pull' },
      { beat: 34.67, durationBeats: 0.33, stringNumber: 4, fret: 7 },
      { beat: 35.0, durationBeats: 1.0, stringNumber: 3, fret: 7, vibrato: 'rock' },
      // Bar 10 (36..40) G7
      { beat: 36.0, durationBeats: 0.33, stringNumber: 2, fret: 5 },
      { beat: 36.33, durationBeats: 0.33, stringNumber: 2, fret: 6, articulation: 'hammer' },
      { beat: 36.67, durationBeats: 0.33, stringNumber: 2, fret: 8, articulation: 'hammer' },
      { beat: 37.0, durationBeats: 0.33, stringNumber: 1, fret: 5 },
      { beat: 37.33, durationBeats: 0.33, stringNumber: 1, fret: 7, articulation: 'hammer' },
      { beat: 37.67, durationBeats: 0.33, stringNumber: 1, fret: 8, articulation: 'hammer' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '急刹推→E5!' },
      // Bar 11 (40..44) Cmaj7
      { beat: 40.0, durationBeats: 1.5, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: 'Cmaj7 大三度 E5' },
      { beat: 41.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'pull' },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide' },
      // Bar 12 (44..48) Fmaj7
      { beat: 44.0, durationBeats: 0.5, stringNumber: 1, fret: 13 },
      { beat: 44.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高音推→A5!' },

      // Bar 13 (48..52) Bm7b5 — D 段高区史诗终局
      { beat: 48.0, durationBeats: 2.0, stringNumber: 1, fret: 13, vibrato: 'wide', annotation: 'Bm7♭5 减五音 F5' },
      { beat: 50.0, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 50.5, durationBeats: 1.5, stringNumber: 2, fret: 15, vibrato: 'wide' },
      // Bar 14 (52..56) E7
      { beat: 52.0, durationBeats: 2.0, stringNumber: 1, fret: 16, vibrato: 'wide', annotation: '高八度导音 G♯5!' },
      { beat: 54.0, durationBeats: 2.0, stringNumber: 1, fret: 16, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '导音半音推→A5!' },
      // Bar 15 (56..60) Am
      { beat: 56.0, durationBeats: 2.0, stringNumber: 1, fret: 17, vibrato: 'wide', annotation: 'A5 巅峰歌唱' },
      { beat: 58.0, durationBeats: 0.5, stringNumber: 1, fret: 15, articulation: 'pull' },
      { beat: 58.5, durationBeats: 1.5, stringNumber: 1, fret: 12, vibrato: 'wide' },
      // Bar 16 (60..64) Am
      { beat: 60.0, durationBeats: 1.0, stringNumber: 2, fret: 13, vibrato: 'wide' },
      { beat: 61.0, durationBeats: 3.0, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: '无限延音归于 A4' },
    ],
  },

  'jimi-hendrix': {
    id: 'song-hendrix-electric-harbor',
    masterId: 'jimi-hendrix',
    title: '迷幻港湾 · 12 小节双音装饰与法兹全谱',
    englishTitle: 'Electric Harbor — 12-Bar CAGED R&B to Fuzz Climax',
    inspiredBy: '致敬 Little Wing / Purple Haze 温柔与狂野并置的传奇美学',
    shapeRootId: 'E',
    scaleId: 'hybrid-blues',
    bpm: 78,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    difficulty: '高阶',
    overview:
      '前半部展现 Hendrix 细腻柔情的一面：在 7–12 品 CAGED 框内用击勾装饰音勾勒 Em→G→Am→Bm→C→D 流动和声；第 9–12 小节瞬间踩开法兹，以招牌同度推弦与属七升九张力点燃迷幻摇滚风暴。',
    iconicTracks: [
      {
        songTitle: 'Little Wing',
        year: '1967',
        originalKey: 'E♭ 小调（降半音下 Em 把位）',
        tuning: 'E♭ Standard (全弦降半音)',
        bpmAndMeter: '71 BPM · 4/4',
        coreProgression: 'Em - G - Am - Em - Bm - B♭m - Am - C - G - F - C - D',
        leadTheoryNote: '吉他史上最伟大的和弦装饰范本：大拇指按低音，其余手指在五声内以双音击勾串联每一个和弦内音。',
      },
      {
        songTitle: 'Purple Haze',
        year: '1967',
        originalKey: 'E 调迷幻布鲁斯',
        tuning: 'Standard E',
        bpmAndMeter: '109 BPM · 4/4',
        coreProgression: '主歌 E7♯9 - G - A',
        leadTheoryNote: '以三全音（E–B♭）与 E7♯9（含大三度 G♯ 与增九度 G）确立迷幻硬摇滚和声语言。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · R&B 流动装饰', startBar: 1, endBar: 4, focusTip: '保持连贯滑音与轻盈击勾，像弹钢琴一样清晰交代 Em→G→Am 和弦过渡。' },
      { id: 'B', label: '5–8 小节 · 抒情阶梯下行', startBar: 5, endBar: 8, focusTip: '依次捕捉 Bm、Am、C、D 的稳定三音与根音，情绪层层推高。' },
      { id: 'C', label: '9–12 小节 · 法兹同度推弦高潮', startBar: 9, endBar: 12, focusTip: '12–15 品强力推弦与 E7♯9 色彩音碰撞，感受饱满硅管法兹饱和感。' },
    ],
    backingChords: [
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 11, quality: 'min', roman: 'v', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) Em
      { beat: 0.0, durationBeats: 0.5, stringNumber: 5, fret: 7, articulation: 'slide-in', slideFromSemitones: -2, annotation: 'Em 装饰起手' },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 4, fret: 9 },
      { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 1.5, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 2, fret: 8, vibrato: 'rock' },
      // Bar 2 (4..8) G
      { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 8, annotation: 'G 根音' },
      { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'hammer' },
      { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 8, articulation: 'pull' },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 7, vibrato: 'wide', annotation: 'G 五音 D4' },
      // Bar 3 (8..12) Am
      { beat: 8.0, durationBeats: 0.5, stringNumber: 4, fret: 7, annotation: 'Am 根音' },
      { beat: 8.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 9.0, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
      { beat: 9.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 1, fret: 8, vibrato: 'wide', annotation: 'Am 小三度 C5' },
      // Bar 4 (12..16) Em
      { beat: 12.0, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 12.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 13.0, durationBeats: 3.0, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: '高音 E5 呼吸' },

      // Bar 5 (16..20) Bm
      { beat: 16.0, durationBeats: 1.0, stringNumber: 2, fret: 12, vibrato: 'rock', annotation: 'Bm 根音' },
      { beat: 17.0, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 17.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'hammer' },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: 'Bm 小三度 D5' },
      // Bar 6 (20..24) Am
      { beat: 20.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'rock', annotation: 'Am 根音' },
      { beat: 21.0, durationBeats: 0.5, stringNumber: 2, fret: 8, articulation: 'pull' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 3, fret: 7, vibrato: 'rock' },
      // Bar 7 (24..28) C
      { beat: 24.0, durationBeats: 0.5, stringNumber: 4, fret: 10, annotation: 'C 根音' },
      { beat: 24.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 25.0, durationBeats: 1.0, stringNumber: 2, fret: 8, vibrato: 'rock' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 2, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide' },
      // Bar 8 (28..32) D
      { beat: 28.0, durationBeats: 0.5, stringNumber: 3, fret: 11, annotation: 'D 大三度 F♯' },
      { beat: 28.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 2, fret: 15, articulation: 'slide-in', slideFromSemitones: -3 },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: '蓄势切法兹!' },

      // Bar 9 (32..36) E7#9 — 法兹爆发
      { beat: 32.0, durationBeats: 0.5, stringNumber: 4, fret: 14 },
      { beat: 32.5, durationBeats: 0.5, stringNumber: 3, fret: 13, annotation: 'E7 大三度 G♯' },
      { beat: 33.0, durationBeats: 1.0, stringNumber: 2, fret: 15, articulation: 'rake' },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 0.5, vibrato: 'rock', annotation: '♯9 尖锐微推!' },
      // Bar 10 (36..40) G — 同度推弦!
      { beat: 36.0, durationBeats: 1.0, stringNumber: 3, fret: 14, articulation: 'bend', bendSemitones: 2, annotation: '同度推→B4' },
      { beat: 37.0, durationBeats: 0.5, stringNumber: 2, fret: 12, annotation: '基准 B4' },
      { beat: 37.5, durationBeats: 1.0, stringNumber: 3, fret: 14, articulation: 'bend', bendSemitones: 2 },
      { beat: 38.5, durationBeats: 1.5, stringNumber: 2, fret: 12, vibrato: 'rock' },
      // Bar 11 (40..44) A
      { beat: 40.0, durationBeats: 1.5, stringNumber: 2, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→E5' },
      { beat: 41.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 42.0, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 42.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 43.0, durationBeats: 1.0, stringNumber: 3, fret: 15, annotation: '♭5 蓝音' },
      // Bar 12 (44..48) Em
      { beat: 44.0, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'pull' },
      { beat: 44.5, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'pull' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 4, fret: 14, vibrato: 'wide', annotation: '迷幻法兹定格 E' },
    ],
  },

  'eric-clapton': {
    id: 'song-clapton-crossroads-study',
    masterId: 'eric-clapton',
    title: '十字路口慢手 · 12 小节英伦蓝调摇滚全谱',
    englishTitle: 'Crossroads Slowhand — Complete 12-Bar British Blues',
    inspiredBy: '致敬 Cream 现场版 Crossroads / Sunshine of Your Love 经典架构',
    shapeRootId: 'A',
    scaleId: 'hybrid-blues',
    bpm: 96,
    totalBars: 12,
    totalBeats: 48,
    feel: 'shuffle',
    difficulty: '进阶',
    overview:
      '完整呈现 Eric Clapton 教科书级 12 小节蓝调思维：第 1–4 小节以温润 Woman Tone 慢推起手并穿插大三度；第 5–6 小节转 D7 时向上平移至 Box 2 紧咬小七音；第 9–12 小节从 E7 顶峰回落并以经典克莱普顿式 Turnaround 干脆收口。',
    iconicTracks: [
      {
        songTitle: 'Crossroads (Cream Live)',
        year: '1968',
        originalKey: 'A 调 12-Bar Blues（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '132 BPM · 4/4 Shuffle',
        coreProgression: 'A7(4) - D7(2) - A7(2) - E7(1) - D7(1) - A7(1) - E7(1)',
        leadTheoryNote: '电吉他史上最具影响力的大小调五声混合即兴现场，在 Box 1 与 Box 2 间丝滑穿插大六度与大三度。',
      },
      {
        songTitle: 'Layla',
        year: '1970',
        originalKey: 'D 小调主歌/副歌 · C 大调钢琴尾奏',
        tuning: 'Standard E',
        bpmAndMeter: '116 BPM · 4/4',
        coreProgression: '经典前奏/副歌 Dm - B♭ - C - Dm',
        leadTheoryNote: '10–13 品 D 小调五声双吉他炙热推弦呼应，充满张力。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · Woman Tone 慢推主题', startBar: 1, endBar: 4, focusTip: '3 弦推弦保持从容不迫，手腕慢速均匀转动，凸显温暖中频。' },
      { id: 'B', label: '5–8 小节 · Box 2 混合蓝调发展', startBar: 5, endBar: 8, focusTip: '第 5 小节自然过渡到 7–10 品 Box 2，对比大六度 F♯ 与小三度 C 色彩。' },
      { id: 'C', label: '9–12 小节 · V7 高潮与 Turnaround', startBar: 9, endBar: 12, focusTip: '第 12 小节干净落入 E7 属七和弦根音/五音，承上启下。' },
    ],
    backingChords: [
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) A7
      { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
      { beat: 0.67, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 2.0, stringNumber: 3, fret: 7, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: 'Slowhand 慢推' },
      { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 5 },
      // Bar 2 (4..8) A7
      { beat: 4.0, durationBeats: 1.5, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→A4' },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 5 },
      { beat: 6.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
      { beat: 6.67, durationBeats: 0.33, stringNumber: 3, fret: 6, articulation: 'hammer', annotation: '大三度 C♯' },
      { beat: 7.0, durationBeats: 1.0, stringNumber: 4, fret: 7, vibrato: 'rock' },
      // Bar 3 (8..12) A7
      { beat: 8.0, durationBeats: 0.67, stringNumber: 4, fret: 5 },
      { beat: 8.67, durationBeats: 0.33, stringNumber: 4, fret: 7, articulation: 'hammer' },
      { beat: 9.0, durationBeats: 0.67, stringNumber: 3, fret: 6 },
      { beat: 9.67, durationBeats: 0.33, stringNumber: 2, fret: 5 },
      { beat: 10.0, durationBeats: 0.67, stringNumber: 2, fret: 7, articulation: 'slide-in', slideFromSemitones: -2, annotation: '大六度 F♯' },
      { beat: 10.67, durationBeats: 1.33, stringNumber: 1, fret: 5, vibrato: 'rock' },
      // Bar 4 (12..16) A7
      { beat: 12.0, durationBeats: 0.67, stringNumber: 1, fret: 8, articulation: 'bend', bendSemitones: 0.5 },
      { beat: 12.67, durationBeats: 0.33, stringNumber: 1, fret: 5 },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 2, fret: 8, vibrato: 'rock', annotation: 'G 音转 D7' },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 3, fret: 7, vibrato: 'wide' },

      // Bar 5 (16..20) D7 — 跨入 Box 2!
      { beat: 16.0, durationBeats: 0.67, stringNumber: 3, fret: 9, articulation: 'slide-in', slideFromSemitones: -2, annotation: '滑入 Box 2' },
      { beat: 16.67, durationBeats: 0.33, stringNumber: 2, fret: 8 },
      { beat: 17.0, durationBeats: 1.5, stringNumber: 1, fret: 8, articulation: 'bend', bendSemitones: 0.5, vibrato: 'wide', annotation: 'D7 小七音 C' },
      { beat: 18.5, durationBeats: 1.5, stringNumber: 1, fret: 10, vibrato: 'rock', annotation: 'D7 根音 D5' },
      // Bar 6 (20..24) D7
      { beat: 20.0, durationBeats: 1.5, stringNumber: 1, fret: 10, articulation: 'bend-release', bendSemitones: 2, vibrato: 'wide', annotation: '全音推放' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 1, fret: 8, articulation: 'pull' },
      { beat: 22.0, durationBeats: 0.67, stringNumber: 2, fret: 10 },
      { beat: 22.67, durationBeats: 0.33, stringNumber: 2, fret: 8, articulation: 'pull' },
      { beat: 23.0, durationBeats: 1.0, stringNumber: 3, fret: 9, vibrato: 'rock' },
      // Bar 7 (24..28) A7
      { beat: 24.0, durationBeats: 0.67, stringNumber: 3, fret: 7 },
      { beat: 24.67, durationBeats: 0.33, stringNumber: 2, fret: 7, annotation: '大六度回归' },
      { beat: 25.0, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: 'A 主音' },
      { beat: 26.5, durationBeats: 0.5, stringNumber: 2, fret: 8 },
      { beat: 27.0, durationBeats: 1.0, stringNumber: 2, fret: 5, articulation: 'pull' },
      // Bar 8 (28..32) A7
      { beat: 28.0, durationBeats: 0.67, stringNumber: 3, fret: 8, annotation: '♭5 蓝音' },
      { beat: 28.67, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'pull' },
      { beat: 29.0, durationBeats: 0.67, stringNumber: 3, fret: 5, articulation: 'pull' },
      { beat: 29.67, durationBeats: 0.33, stringNumber: 3, fret: 6, articulation: 'hammer' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 4, fret: 7, vibrato: 'wide' },

      // Bar 9 (32..36) E7 (V7)
      { beat: 32.0, durationBeats: 1.5, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: 'V7 推→E5!' },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 1, fret: 8 },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'rock' },
      // Bar 10 (36..40) D7 (IV7)
      { beat: 36.0, durationBeats: 1.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2 },
      { beat: 37.0, durationBeats: 0.67, stringNumber: 2, fret: 5 },
      { beat: 37.67, durationBeats: 0.33, stringNumber: 3, fret: 7 },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 3, fret: 7, vibrato: 'wide', annotation: '落 D4' },
      // Bar 11 (40..44) A7
      { beat: 40.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
      { beat: 40.67, durationBeats: 0.33, stringNumber: 3, fret: 6, articulation: 'hammer', annotation: 'C♯ 亮色' },
      { beat: 41.0, durationBeats: 0.67, stringNumber: 4, fret: 7 },
      { beat: 41.67, durationBeats: 0.33, stringNumber: 4, fret: 5, articulation: 'pull' },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 5, fret: 7, vibrato: 'rock' },
      // Bar 12 (44..48) E7 — 属七收尾回环
      { beat: 44.0, durationBeats: 0.67, stringNumber: 5, fret: 5 },
      { beat: 44.67, durationBeats: 0.33, stringNumber: 5, fret: 6, articulation: 'hammer' },
      { beat: 45.0, durationBeats: 1.0, stringNumber: 5, fret: 7, annotation: 'E7 根音' },
      { beat: 46.0, durationBeats: 2.0, stringNumber: 2, fret: 5, vibrato: 'wide', annotation: 'E4 属七悬停' },
    ],
  },

  'john-mayer': {
    id: 'song-mayer-neon-gravity',
    masterId: 'john-mayer',
    title: '燃烧房间 · 12 小节现代灵魂蓝调全谱',
    englishTitle: 'Velvet Room Ballad — Complete 12-Bar Modern Soul Blues',
    inspiredBy: '致敬 Slow Dancing in a Burning Room / Gravity 琴颈玻璃美学',
    shapeRootId: 'C#',
    scaleId: 'minor-pentatonic',
    bpm: 68,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    difficulty: '进阶',
    overview:
      '全曲运行在极具电影感的 C♯m / E 大调和声色彩中：A 段用 9–12 品极致触弦留白勾勒 C♯m→A→E 忧郁情绪；B 段展开流畅的现代 R&B 装饰滑音；C 段跃升至 12–16 品高音区完成人声般的丝滑推弦升华。',
    iconicTracks: [
      {
        songTitle: 'Slow Dancing in a Burning Room',
        year: '2006',
        originalKey: 'C♯ 小调 / E 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '67 BPM · 4/4',
        coreProgression: '标志性循环：C♯m - A - E',
        leadTheoryNote: '在 C♯m 五声与 E 大调五声之间自由转换光影，触弦极轻极重对比塑造人声呼吸感。',
      },
      {
        songTitle: 'Gravity',
        year: '2006',
        originalKey: 'G 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '62 BPM · 6/8',
        coreProgression: '主段 G - C；副段 Am7 - D7 - Gm7 - E♭maj7 - D7',
        leadTheoryNote: '极简大调五声旋律美学，2 弦全音推至大六度（D→E）再回落 IV 级根音 C 的经典叹息句。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · 琴颈清音叹息', startBar: 1, endBar: 4, focusTip: '拨弦轻柔有弹性，注意 3 弦 11 品慢推至 G♯ 后温柔收气。' },
      { id: 'B', label: '5–8 小节 · E 大调 R&B 流动滑音', startBar: 5, endBar: 8, focusTip: '9–12 品内连续击勾装饰，把和弦推进弹成会唱歌的节奏旋律。' },
      { id: 'C', label: '9–12 小节 · 高把位灵魂升华', startBar: 9, endBar: 12, focusTip: '第 10–11 小节高把位推弦精准落 B 和弦/E 和弦内音，余韵悠长。' },
    ],
    backingChords: [
      { rootPcStandard: 1, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 1, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 11, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 11, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 1, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭III', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) C#m
      { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 1.0, durationBeats: 2.0, stringNumber: 3, fret: 11, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '丝滑慢推→G♯' },
      { beat: 3.0, durationBeats: 1.0, stringNumber: 3, fret: 9 },
      // Bar 2 (4..8) A
      { beat: 4.0, durationBeats: 1.5, stringNumber: 4, fret: 11, vibrato: 'rock', annotation: 'A 的大三度 C♯!' },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 4, fret: 9, articulation: 'pull' },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 9, vibrato: 'wide', annotation: 'A 的五音 E4' },
      // Bar 3 (8..12) E
      { beat: 8.0, durationBeats: 0.5, stringNumber: 2, fret: 9, annotation: 'E 大三度 G♯' },
      { beat: 8.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer' },
      { beat: 9.0, durationBeats: 1.5, stringNumber: 1, fret: 9, vibrato: 'wide', annotation: 'E 的大六度 C♯5' },
      { beat: 10.5, durationBeats: 1.5, stringNumber: 2, fret: 12, vibrato: 'wide' },
      // Bar 4 (12..16) E
      { beat: 12.0, durationBeats: 2.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '呼吸感慢推' },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 2, fret: 9, vibrato: 'wide' },

      // Bar 5 (16..20) C#m — R&B 装饰句
      { beat: 16.0, durationBeats: 0.5, stringNumber: 5, fret: 11, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 4, fret: 9 },
      { beat: 17.0, durationBeats: 0.5, stringNumber: 4, fret: 11, articulation: 'hammer' },
      { beat: 17.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 3, fret: 11, articulation: 'hammer', vibrato: 'rock', annotation: '现代 R&B 装饰' },
      // Bar 6 (20..24) A
      { beat: 20.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 20.5, durationBeats: 0.5, stringNumber: 4, fret: 11 },
      { beat: 21.0, durationBeats: 1.0, stringNumber: 3, fret: 9, vibrato: 'rock' },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: '落 A 根音!' },
      // Bar 7 (24..28) E
      { beat: 24.0, durationBeats: 0.5, stringNumber: 2, fret: 9 },
      { beat: 24.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer' },
      { beat: 25.0, durationBeats: 0.5, stringNumber: 1, fret: 9 },
      { beat: 25.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'hammer' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: '清澈 E5 共鸣' },
      // Bar 8 (28..32) B
      { beat: 28.0, durationBeats: 1.0, stringNumber: 1, fret: 11, vibrato: 'wide', annotation: 'B 大三度 D♯5!' },
      { beat: 29.0, durationBeats: 0.5, stringNumber: 1, fret: 9, articulation: 'pull' },
      { beat: 29.5, durationBeats: 2.5, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: '稳落 B 根音' },

      // Bar 9 (32..36) A — 高把位灵魂升华
      { beat: 32.0, durationBeats: 1.0, stringNumber: 1, fret: 12, articulation: 'slide-in', slideFromSemitones: -3 },
      { beat: 33.0, durationBeats: 0.5, stringNumber: 1, fret: 14, articulation: 'hammer' },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 2, fret: 14, vibrato: 'wide', annotation: 'A 大三度 C♯5' },
      // Bar 10 (36..40) B
      { beat: 36.0, durationBeats: 2.0, stringNumber: 1, fret: 14, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→G♯5!' },
      { beat: 38.0, durationBeats: 0.5, stringNumber: 1, fret: 14 },
      { beat: 38.5, durationBeats: 1.5, stringNumber: 1, fret: 12, vibrato: 'wide' },
      // Bar 11 (40..44) C#m
      { beat: 40.0, durationBeats: 0.5, stringNumber: 2, fret: 14 },
      { beat: 40.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 41.0, durationBeats: 1.0, stringNumber: 2, fret: 9, articulation: 'slide-in', slideFromSemitones: 3 },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 3, fret: 11, articulation: 'bend-release', bendSemitones: 2, vibrato: 'wide', annotation: '温柔推放叹息' },
      // Bar 12 (44..48) E
      { beat: 44.0, durationBeats: 1.0, stringNumber: 3, fret: 9 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 2, fret: 9, vibrato: 'wide', annotation: '玻璃感大三度 G♯ 落幕' },
    ],
  },

  'david-gilmour': {
    id: 'song-gilmour-lunar-eclipse',
    masterId: 'david-gilmour',
    title: '月蚀深空 · 16 小节太空史诗独奏全谱',
    englishTitle: 'Lunar Eclipse Solo — Complete 16-Bar Space Rock Anthem',
    inspiredBy: '致敬 Comfortably Numb / Time / Shine On 宏大电影级情感弧线',
    shapeRootId: 'B',
    scaleId: 'aeolian',
    bpm: 64,
    totalBars: 16,
    totalBeats: 64,
    feel: 'straight',
    difficulty: '高阶',
    overview:
      '完整构筑 Pink Floyd 式四段太空史诗：A 段 Bm 深空极简推弦呼唤 → B 段转入关系大调 D 大调以清澈三和弦琶音照亮云层 → C 段重回小调释放 1.5 音精准大推弦与预推弦回落 → D 段 14–17 品极高音区回声消散。',
    iconicTracks: [
      {
        songTitle: 'Comfortably Numb (第 1 & 第 2 独奏)',
        year: '1979',
        originalKey: '第 1 独奏 D 大调 · 第 2 独奏 B 小调',
        tuning: 'Standard E',
        bpmAndMeter: '63 BPM · 4/4',
        coreProgression: '大调段 D - A - C - G；史诗尾奏 Bm - A - G - Em - Bm',
        leadTheoryNote: '以极致的 1.5 音/全音推弦音准与延迟空间留白封神，公认摇滚史最伟大吉他独奏标杆。',
      },
      {
        songTitle: 'Time (独奏)',
        year: '1973',
        originalKey: 'F♯ 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '60 BPM · 4/4',
        coreProgression: 'F♯m - A - E - F♯m → Dmaj7 - A - Bm - E',
        leadTheoryNote: '频繁使用「预推弦释放」与自然小调大九度（G♯）制造苍凉时间流逝感。',
      },
    ],
    sections: [
      { id: 'A', label: 'A 段 · 深空 Bm 呼唤', startBar: 1, endBar: 4, focusTip: '留足回声空间，每次推弦务必推准目标音高后再起缓慢深颤音。' },
      { id: 'B', label: 'B 段 · 关系大调 D 破云而出', startBar: 5, endBar: 8, focusTip: '清晰弹奏 D 大三和弦琶音（D-F♯-A），感受从阴郁切向光明的豁然开朗。' },
      { id: 'C', label: 'C 段 · 1.5 音大推与预推释放', startBar: 9, endBar: 12, focusTip: '第 11 小节 2 弦 12 品三半音大推直冲 D5，第 12 小节精准预推弦回落！' },
      { id: 'D', label: 'D 段 · 14–17 品太空落幕', startBar: 13, endBar: 16, focusTip: '高音区保持从容吟唱，最后在 B4 / F♯4 长延音与延迟回声中缓缓淡出。' },
    ],
    backingChords: [
      // A 段 (1-4): Bm - A - G - Em
      { rootPcStandard: 11, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'iv', beats: 4 },
      // B 段 (5-8): D - A - G - A (关系大调光明段!)
      { rootPcStandard: 2, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 4 },
      // C 段 (9-12): Bm - A - G - A
      { rootPcStandard: 11, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 4 },
      // D 段 (13-16): Bm - G - A - Bm
      { rootPcStandard: 11, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 11, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 (0..4) Bm
      { beat: 0.0, durationBeats: 2.0, stringNumber: 3, fret: 9, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '深空推→F♯4' },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 2, fret: 7, vibrato: 'wide' },
      // Bar 2 (4..8) A
      { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→B4' },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: '落 A4 根音' },
      // Bar 3 (8..12) G
      { beat: 8.0, durationBeats: 1.5, stringNumber: 1, fret: 7, vibrato: 'wide', annotation: 'G 大三度 B4' },
      { beat: 9.5, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'wide' },
      // Bar 4 (12..16) Em
      { beat: 12.0, durationBeats: 1.5, stringNumber: 3, fret: 9, vibrato: 'wide', annotation: 'Em 根音 E4' },
      { beat: 13.5, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'pull' },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 4, fret: 9, vibrato: 'wide', annotation: 'Em 五音蓄势' },

      // Bar 5 (16..20) D — B 段关系大调破云而出!
      { beat: 16.0, durationBeats: 0.5, stringNumber: 4, fret: 12, annotation: 'D 大三和弦琶音' },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 3, fret: 11 },
      { beat: 17.0, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'wide' },
      { beat: 18.5, durationBeats: 1.5, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: '明澈 D5' },
      // Bar 6 (20..24) A
      { beat: 20.0, durationBeats: 2.5, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→C♯5 (A大三度!)' },
      { beat: 22.5, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'wide' },
      // Bar 7 (24..28) G
      { beat: 24.0, durationBeats: 2.0, stringNumber: 1, fret: 10, articulation: 'bend-release', bendSemitones: 2, vibrato: 'wide', annotation: '挂留推放' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: 'G 大三度 B4' },
      // Bar 8 (28..32) A
      { beat: 28.0, durationBeats: 1.5, stringNumber: 2, fret: 14, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: 'C♯5 升华' },
      { beat: 29.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: '高区 F♯5!' },

      // Bar 9 (32..36) Bm — C 段 1.5 音大推高潮!
      { beat: 32.0, durationBeats: 2.0, stringNumber: 1, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→F♯5' },
      { beat: 34.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 34.5, durationBeats: 1.5, stringNumber: 1, fret: 10, vibrato: 'wide' },
      // Bar 10 (36..40) A
      { beat: 36.0, durationBeats: 1.5, stringNumber: 2, fret: 14, vibrato: 'wide' },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'wide' },
      // Bar 11 (40..44) G — 招牌 1.5 音精准大推!
      { beat: 40.0, durationBeats: 3.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 3, vibrato: 'wide', annotation: '1.5音撕裂大推→D5!' },
      { beat: 43.0, durationBeats: 1.0, stringNumber: 2, fret: 10 },
      // Bar 12 (44..48) A — 标志性预推弦回落!
      { beat: 44.0, durationBeats: 2.5, stringNumber: 2, fret: 12, articulation: 'pre-bend', bendSemitones: 2, vibrato: 'wide', annotation: '预推弦叹息释放!' },
      { beat: 46.5, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'wide' },

      // Bar 13 (48..52) Bm — D 段 14–17 品深空落幕
      { beat: 48.0, durationBeats: 2.0, stringNumber: 1, fret: 17, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '巅峰推→B5!' },
      { beat: 50.0, durationBeats: 0.5, stringNumber: 1, fret: 17 },
      { beat: 50.5, durationBeats: 1.5, stringNumber: 1, fret: 14, vibrato: 'wide' },
      // Bar 14 (52..56) G
      { beat: 52.0, durationBeats: 2.0, stringNumber: 2, fret: 15, vibrato: 'wide', annotation: 'G 五音 D5' },
      { beat: 54.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: 'G 大三度 B4' },
      // Bar 15 (56..60) A
      { beat: 56.0, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: 'A 根音回落' },
      { beat: 57.5, durationBeats: 0.5, stringNumber: 3, fret: 11 },
      { beat: 58.0, durationBeats: 2.0, stringNumber: 3, fret: 9, articulation: 'bend', bendSemitones: 2, vibrato: 'wide' },
      // Bar 16 (60..64) Bm
      { beat: 60.0, durationBeats: 1.0, stringNumber: 2, fret: 7, vibrato: 'wide' },
      { beat: 61.0, durationBeats: 3.0, stringNumber: 1, fret: 7, vibrato: 'wide', annotation: '太空回声归于 B4' },
    ],
  },
};

/**
 * 每位大师的多首完整实战全谱合集（目前每位大师配备 2 首不同调性/律动的完整多段落吉他谱）
 */
export const MASTER_SONG_COLLECTIONS: Record<MasterId, readonly MasterFullSongStudy[]> = {
  slash: [MASTER_FULL_SONGS.slash, MASTER_SECONDARY_SONGS.slash],
  srv: [MASTER_FULL_SONGS.srv, MASTER_SECONDARY_SONGS.srv],
  'bb-king': [MASTER_FULL_SONGS['bb-king'], MASTER_SECONDARY_SONGS['bb-king']],
  'gary-moore': [MASTER_FULL_SONGS['gary-moore'], MASTER_SECONDARY_SONGS['gary-moore']],
  'jimi-hendrix': [MASTER_FULL_SONGS['jimi-hendrix'], MASTER_SECONDARY_SONGS['jimi-hendrix']],
  'eric-clapton': [MASTER_FULL_SONGS['eric-clapton'], MASTER_SECONDARY_SONGS['eric-clapton']],
  'john-mayer': [MASTER_FULL_SONGS['john-mayer'], MASTER_SECONDARY_SONGS['john-mayer']],
  'david-gilmour': [MASTER_FULL_SONGS['david-gilmour'], MASTER_SECONDARY_SONGS['david-gilmour']],
};
