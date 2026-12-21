/**
 * 八大传奇吉他大师：第二首差异化完整多段落实战曲谱（每首 12 小节全谱）
 *
 * 设计说明：
 * 补充与主曲调性、律动或时期截然不同的第二实战维度（如 B.B. King 小调 12 小节、
 * SRV 12/8 慢布鲁斯、Hendrix 真双音 CAGED 抒情、Mayer G 大调灵魂慢摇摆、Gilmour F♯m 预推弦等）。
 */

import type { MasterFullSongStudy } from './master-songs';
import type { MasterId } from './master-styles';

export const MASTER_SECONDARY_SONGS: Record<MasterId, MasterFullSongStudy> = {
  slash: {
    id: 'song-slash-november-elegy',
    masterId: 'slash',
    title: '十一月咏叹 · Dm 12 小节史诗抒情全谱',
    englishTitle: 'November Elegy — 12-Bar Lyrical Ballad Solo',
    inspiredBy: '致敬 November Rain / Estranged 琴颈拾音器长唱抒情美学',
    shapeRootId: 'D',
    scaleId: 'aeolian',
    bpm: 78,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    meterLabel: '4/4 慢板抒情',
    difficulty: '高阶',
    recommendedToneId: 'blues-sustain',
    overview:
      '聚焦 Slash 最具声乐歌唱性的慢板叙事线条：A 段在 10–13 品稳住 Dm→C→B♭→C 每个和弦的三音与五音长唱；B 段推上 13–15 品高区展开双音与连续推弦；C 段在 A7 属七和弦精准点亮和声小调导音 C♯，史诗收束。',
    iconicTracks: [
      {
        songTitle: 'November Rain',
        year: '1991',
        originalKey: 'B 大调 / D 小调（降半音常用）',
        tuning: 'E♭ Standard',
        bpmAndMeter: '79 BPM · 4/4',
        coreProgression: '终曲史诗循环 Dm - C - B♭ - C',
        leadTheoryNote: '极富耐心的全音推弦与宽幅摇滚颤音，重拍牢牢踩在和弦稳定音上。',
      },
      {
        songTitle: 'Estranged',
        year: '1991',
        originalKey: 'D♭ 大调 / E♭ 小调（降半音）',
        tuning: 'E♭ Standard',
        bpmAndMeter: '76 BPM · 4/4',
        coreProgression: 'Em - C - D - G / Bm',
        leadTheoryNote: '标志性 Les Paul 琴颈拾音器温润中频，极简长音却充满叙事弧线。',
      },
    ],
    sections: [
      { id: 'A', label: 'A 段 · 10–13 品深情长唱', startBar: 1, endBar: 4, focusTip: '推弦慢而准，推到 D5 / A4 后立刻接入深沉均匀的宽幅颤音。' },
      { id: 'B', label: 'B 段 · 高音区双音推进', startBar: 5, endBar: 8, focusTip: '第 5–6 小节 2+3 弦双音饱满托底，第 7 小节 1 弦 15 品稳推至 A5。' },
      { id: 'C', label: 'C 段 · A7 导音 C♯ 史诗收束', startBar: 9, endBar: 12, focusTip: '第 11 小节 A7 处精准点亮 2 弦 14 品导音 C♯5 并半音推入主音 D5！' },
    ],
    backingChords: [
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 7, quality: 'min', roman: 'iv', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 7, quality: 'min', roman: 'iv', beats: 4 },
      { rootPcStandard: 9, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 Dm
      { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 10 },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 1.0, durationBeats: 2.0, stringNumber: 2, fret: 13, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '深情推→D5' },
      { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'rock' },
      // Bar 2 C
      { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: 'C 根音长唱' },
      { beat: 6.0, durationBeats: 0.5, stringNumber: 2, fret: 11, articulation: 'pull' },
      { beat: 6.5, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'rock' },
      // Bar 3 Bb
      { beat: 8.0, durationBeats: 1.5, stringNumber: 3, fret: 12, articulation: 'bend-release', bendSemitones: 2, annotation: '泣诉推放' },
      { beat: 9.5, durationBeats: 0.5, stringNumber: 3, fret: 10, articulation: 'pull' },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 4, fret: 12, vibrato: 'wide', annotation: 'B♭ 三音 D4' },
      // Bar 4 C
      { beat: 12.0, durationBeats: 0.5, stringNumber: 3, fret: 10 },
      { beat: 12.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 13.0, durationBeats: 3.0, stringNumber: 1, fret: 12, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: 'C 大三度 E5!' },

      // Bar 5 Dm — 双音推进
      { beat: 16.0, durationBeats: 1.0, stringNumber: 3, fret: 10, annotation: '2+3弦饱满双音' },
      { beat: 16.0, durationBeats: 1.0, stringNumber: 2, fret: 10 },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 3, fret: 12, articulation: 'hammer' },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 2, fret: 13 },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: '主音 D5' },
      // Bar 6 Bb
      { beat: 20.0, durationBeats: 1.5, stringNumber: 1, fret: 13, vibrato: 'wide', annotation: 'B♭ 五音 F5' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide' },
      // Bar 7 Gm
      { beat: 24.0, durationBeats: 2.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→A5!' },
      { beat: 26.0, durationBeats: 0.5, stringNumber: 1, fret: 15 },
      { beat: 26.5, durationBeats: 1.5, stringNumber: 1, fret: 13, vibrato: 'wide', annotation: 'Gm 七音 F5' },
      // Bar 8 C
      { beat: 28.0, durationBeats: 1.0, stringNumber: 1, fret: 12, vibrato: 'rock', annotation: 'C 三音 E5' },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 2, fret: 15, vibrato: 'rock' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 2, fret: 13, vibrato: 'wide' },

      // Bar 9 Bb — C 段蓄势
      { beat: 32.0, durationBeats: 1.0, stringNumber: 2, fret: 11, vibrato: 'wide', annotation: 'B♭ 根音' },
      { beat: 33.0, durationBeats: 0.5, stringNumber: 2, fret: 13, articulation: 'hammer' },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 2, fret: 15, articulation: 'hammer' },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 1, fret: 13, vibrato: 'wide' },
      // Bar 10 Gm
      { beat: 36.0, durationBeats: 0.5, stringNumber: 1, fret: 15 },
      { beat: 36.5, durationBeats: 0.5, stringNumber: 1, fret: 13, articulation: 'pull' },
      { beat: 37.0, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 2, fret: 11, vibrato: 'wide', annotation: 'Gm 小三度 B♭4' },
      // Bar 11 A7 — 和声小调导音 C♯!
      { beat: 40.0, durationBeats: 2.0, stringNumber: 2, fret: 14, articulation: 'slide-in', slideFromSemitones: -1, vibrato: 'wide', annotation: 'A7 导音 C♯5!' },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 2, fret: 14, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '半音推→D5!' },
      // Bar 12 Dm
      { beat: 44.0, durationBeats: 1.0, stringNumber: 2, fret: 15, vibrato: 'wide' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: '史诗余韵落 D5' },
    ],
  },

  srv: {
    id: 'song-srv-flood-slow',
    masterId: 'srv',
    title: '德州洪流 · G7 12 小节慢板布鲁斯全谱',
    englishTitle: 'Texas Deluge — 12-Bar 12/8 Slow Blues Study',
    inspiredBy: '致敬 Texas Flood / Tin Pan Alley 厚重慢板推弦与 Rake 爆发',
    shapeRootId: 'G',
    scaleId: 'hybrid-blues',
    bpm: 64,
    totalBars: 12,
    totalBeats: 48,
    feel: 'shuffle',
    meterLabel: '12/8 慢摇摆',
    difficulty: '大师级',
    recommendedToneId: 'texas-crunch',
    overview:
      '还原 SRV 最具灵魂张力的 12/8 慢布鲁斯：A 段在 3–6 品低中区用沉重粗弦推弦与双音扫击建立深沉情绪；B 段 C7 切入大小三度撞击并跃升至 15 品高区；C 段在 D7→C7→G7 释放狂暴 15–18 品推弦与经典慢板 Turnaround。',
    iconicTracks: [
      {
        songTitle: 'Texas Flood',
        year: '1983',
        originalKey: 'G♭ 调慢布鲁斯（降半音 G 把位）',
        tuning: 'E♭ Standard (.013 粗弦)',
        bpmAndMeter: '62 BPM · 12/8 Slow Blues',
        coreProgression: 'G7 - C7 - G7 - D7 - C7 - G7 - D7',
        leadTheoryNote: '极慢拍速下最考验 Rake 扫击气势与全音推弦颤音控制。',
      },
      {
        songTitle: 'Tin Pan Alley',
        year: '1984',
        originalKey: 'B♭ 小调（降半音 Bm 把位）',
        tuning: 'E♭ Standard',
        bpmAndMeter: '56 BPM · 12/8',
        coreProgression: 'Bm7 - Em7 - Bm7 - F♯7 - Em7 - Bm7',
        leadTheoryNote: '极轻柔清音与陡然爆发过载之间的巨大触弦动态反差。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · 3–6 品厚重慢推', startBar: 1, endBar: 4, focusTip: '慢速推弦切忌赶拍，每次推满后留足空间让箱体过载自然共鸣。' },
      { id: 'B', label: '5–8 小节 · IV7 过渡与 15 品跃升', startBar: 5, endBar: 8, focusTip: '第 7 小节一举跃上 15 品 Box 1 高区，用 1+2 弦双音扫击引爆高潮。' },
      { id: 'C', label: '9–12 小节 · V7 狂暴高潮与 Turnaround', startBar: 9, endBar: 12, focusTip: '第 9 小节 1 弦 18 品推满 G5，第 12 小节稳归 D7 半音阶梯收尾。' },
    ],
    backingChords: [
      { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 0, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 0, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 0, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 0, quality: 'dom7', roman: 'IV7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'V7', beats: 4 },
    ],
    notes: [
      // Bar 1 G7
      { beat: 0.0, durationBeats: 1.5, stringNumber: 3, fret: 5, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '3弦厚重推→D4' },
      { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 3 },
      { beat: 2.0, durationBeats: 0.67, stringNumber: 1, fret: 3, articulation: 'rake', annotation: 'Rake 重击' },
      { beat: 2.67, durationBeats: 1.33, stringNumber: 2, fret: 6, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→G4' },
      // Bar 2 C7 (Quick Change)
      { beat: 4.0, durationBeats: 1.0, stringNumber: 2, fret: 6, vibrato: 'rock', annotation: 'F4 (C7 悬留)' },
      { beat: 5.0, durationBeats: 0.67, stringNumber: 2, fret: 3, articulation: 'pull' },
      { beat: 5.67, durationBeats: 0.33, stringNumber: 3, fret: 5 },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 5, vibrato: 'wide', annotation: '落 C4 根音' },
      // Bar 3 G7
      { beat: 8.0, durationBeats: 0.67, stringNumber: 3, fret: 6, annotation: '♭5 蓝音' },
      { beat: 8.67, durationBeats: 0.33, stringNumber: 3, fret: 5, articulation: 'pull' },
      { beat: 9.0, durationBeats: 0.67, stringNumber: 3, fret: 3, articulation: 'bend', bendSemitones: 0.5 },
      { beat: 9.67, durationBeats: 0.33, stringNumber: 3, fret: 4, articulation: 'hammer', annotation: '大三度 B3' },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 4, fret: 5, vibrato: 'wide', annotation: '沉稳主音 G3' },
      // Bar 4 G7
      { beat: 12.0, durationBeats: 1.0, stringNumber: 2, fret: 3, annotation: '1+2弦双音扫击' },
      { beat: 12.0, durationBeats: 1.0, stringNumber: 1, fret: 3 },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 2, fret: 6 },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 1, fret: 6 },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 3, fret: 5, articulation: 'bend-release', bendSemitones: 2, vibrato: 'rock' },

      // Bar 5 C7
      { beat: 16.0, durationBeats: 0.67, stringNumber: 3, fret: 7, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 16.67, durationBeats: 0.33, stringNumber: 2, fret: 6 },
      { beat: 17.0, durationBeats: 1.5, stringNumber: 2, fret: 8, vibrato: 'wide', annotation: 'G4 共鸣' },
      { beat: 18.5, durationBeats: 1.5, stringNumber: 1, fret: 6, articulation: 'bend', bendSemitones: 0.5, annotation: 'C7 小七音 B♭' },
      // Bar 6 C7
      { beat: 20.0, durationBeats: 1.5, stringNumber: 1, fret: 8, vibrato: 'wide', annotation: 'C5 靶心' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 1, fret: 6, articulation: 'pull' },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 2, fret: 8, vibrato: 'wide' },
      // Bar 7 G7 — 跃升至 15 品高区!
      { beat: 24.0, durationBeats: 1.5, stringNumber: 3, fret: 17, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '15品高区爆发!' },
      { beat: 25.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 26.0, durationBeats: 1.0, stringNumber: 2, fret: 15, articulation: 'rake', annotation: '高音双音扫击' },
      { beat: 26.0, durationBeats: 1.0, stringNumber: 1, fret: 15 },
      { beat: 27.0, durationBeats: 1.0, stringNumber: 2, fret: 18, articulation: 'bend', bendSemitones: 2, vibrato: 'wide' },
      // Bar 8 G7
      { beat: 28.0, durationBeats: 0.67, stringNumber: 1, fret: 15 },
      { beat: 28.67, durationBeats: 0.33, stringNumber: 2, fret: 18 },
      { beat: 29.0, durationBeats: 0.67, stringNumber: 3, fret: 18, annotation: '高区 ♭5 蓝音' },
      { beat: 29.67, durationBeats: 0.33, stringNumber: 3, fret: 17, articulation: 'pull' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 4, fret: 17, vibrato: 'wide', annotation: '高音主音 G4' },

      // Bar 9 D7 (V7)
      { beat: 32.0, durationBeats: 2.0, stringNumber: 1, fret: 18, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: 'V7 撕裂推→C6!' },
      { beat: 34.0, durationBeats: 0.67, stringNumber: 1, fret: 15 },
      { beat: 34.67, durationBeats: 1.33, stringNumber: 2, fret: 15, vibrato: 'wide', annotation: '落 D5 (V7 根音)' },
      // Bar 10 C7 (IV7)
      { beat: 36.0, durationBeats: 1.5, stringNumber: 3, fret: 17, vibrato: 'wide', annotation: 'C5 根音' },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 3, fret: 15, articulation: 'pull' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 4, fret: 17, vibrato: 'wide' },
      // Bar 11 G7
      { beat: 40.0, durationBeats: 0.67, stringNumber: 3, fret: 5, articulation: 'bend', bendSemitones: 2 },
      { beat: 40.67, durationBeats: 0.33, stringNumber: 3, fret: 3 },
      { beat: 41.0, durationBeats: 0.67, stringNumber: 3, fret: 4, articulation: 'hammer', annotation: 'B3 大三度' },
      { beat: 41.67, durationBeats: 2.33, stringNumber: 4, fret: 5, vibrato: 'wide', annotation: '主音 G3 定锚' },
      // Bar 12 D7 Turnaround
      { beat: 44.0, durationBeats: 0.67, stringNumber: 5, fret: 3 },
      { beat: 44.67, durationBeats: 0.33, stringNumber: 5, fret: 4, articulation: 'hammer' },
      { beat: 45.0, durationBeats: 1.0, stringNumber: 5, fret: 5, annotation: 'D7 Turnaround' },
      { beat: 46.0, durationBeats: 2.0, stringNumber: 3, fret: 7, vibrato: 'rock', annotation: '属七悬留' },
    ],
  },

  'bb-king': {
    id: 'song-bb-thrill-minor',
    masterId: 'bb-king',
    title: '忧郁退潮 · Bm 12 小节小调布鲁斯全谱',
    englishTitle: 'Fading Thrill — Complete 12-Bar Minor Blues in Bm',
    inspiredBy: '致敬 The Thrill Is Gone 经典 B 小调呼应与 ♭VI7→V7 转折',
    shapeRootId: 'B',
    scaleId: 'minor-blues',
    bpm: 88,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    meterLabel: '4/4 小调布鲁斯',
    difficulty: '进阶',
    recommendedToneId: 'clean',
    overview:
      '补齐 B.B. King 最著名的小调 12 小节维度：严格遵循 Bm7(4) → Em7(2) → Bm7(2) → G7(1) → F♯7(1) → Bm7(2) 进行，展示如何在极克制的音符密度下，用蝴蝶颤音与 G7→F♯7 精准和声内音直击人心。',
    iconicTracks: [
      {
        songTitle: 'The Thrill Is Gone',
        year: '1969',
        originalKey: 'B 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '90 BPM · 4/4 Straight',
        coreProgression: 'Bm7(4) - Em7(2) - Bm7(2) - G7(1) - F♯7(1) - Bm7(2)',
        leadTheoryNote: '标志性 G7→F♯7 下行张力，B.B. 用清澈单音与高频蝴蝶颤音营造深邃哀伤。',
      },
      {
        songTitle: 'Chains and Things',
        year: '1970',
        originalKey: 'C 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '74 BPM · 4/4',
        coreProgression: 'Cm7 - Fm7 - Cm7 - A♭7 - G7 - Cm7',
        leadTheoryNote: '极富空间留白的慢板小调布鲁斯，单音穿透力极强。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · Bm7 人声问与答', startBar: 1, endBar: 4, focusTip: '每个短句结束后主动留白 1–2 拍，让蝴蝶颤音充分呼吸。' },
      { id: 'B', label: '5–8 小节 · Em7 下属小调泣诉', startBar: 5, endBar: 8, focusTip: '第 5 小节转 Em7 时精准落 2 弦 8 品 G4（Em7 小三度）与 3 弦 9 品 E4！' },
      { id: 'C', label: '9–12 小节 · G7 → F♯7 灵魂转折', startBar: 9, endBar: 12, focusTip: '第 9 小节 G7 推上高音，第 10 小节 F♯7 干净落定 F♯ 与导音 A♯！' },
    ],
    backingChords: [
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 4, quality: 'min7', roman: 'iv7', beats: 4 },
      { rootPcStandard: 4, quality: 'min7', roman: 'iv7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: '♭VI7', beats: 4 },
      { rootPcStandard: 6, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
      { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 4 },
    ],
    notes: [
      // Bar 1 Bm7
      { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 2.0, stringNumber: 2, fret: 7, vibrato: 'butterfly', annotation: '问句停五音 F♯' },
      // Bar 2 Bm7
      { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 5.0, durationBeats: 2.0, stringNumber: 2, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '推→主音 B4' },
      { beat: 7.0, durationBeats: 1.0, stringNumber: 1, fret: 7, vibrato: 'butterfly' },
      // Bar 3 Bm7
      { beat: 8.5, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 9.0, durationBeats: 0.5, stringNumber: 1, fret: 7, articulation: 'pull' },
      { beat: 9.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 2, fret: 7, vibrato: 'butterfly', annotation: '呼应留白' },
      // Bar 4 Bm7
      { beat: 13.0, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'bend-release', bendSemitones: 1, annotation: '蓝音微叹' },
      { beat: 13.5, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'pull' },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 4, fret: 9, vibrato: 'butterfly', annotation: '主音 B3' },

      // Bar 5 Em7 (iv7)
      { beat: 16.0, durationBeats: 0.5, stringNumber: 3, fret: 9, annotation: 'Em7 根音 E4' },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 2, fret: 7 },
      { beat: 17.0, durationBeats: 2.0, stringNumber: 2, fret: 8, vibrato: 'butterfly', annotation: 'Em7 小三度 G4!' },
      // Bar 6 Em7
      { beat: 20.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 20.5, durationBeats: 1.5, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '推→E5 泣诉' },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'butterfly' },
      // Bar 7 Bm7
      { beat: 24.0, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 24.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'pull' },
      { beat: 25.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'butterfly', annotation: '高音主音 B4' },
      // Bar 8 Bm7
      { beat: 28.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 2, fret: 7, articulation: 'pull' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 3, fret: 7, vibrato: 'butterfly', annotation: 'Bm 小三度 D4' },

      // Bar 9 G7 (bVI7)
      { beat: 32.0, durationBeats: 2.0, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: 'G7 巅峰推→E5' },
      { beat: 34.0, durationBeats: 0.5, stringNumber: 1, fret: 10 },
      { beat: 34.5, durationBeats: 1.5, stringNumber: 1, fret: 7, vibrato: 'butterfly', annotation: 'G7 大三度 B4' },
      // Bar 10 F#7 (V7) — 精准切入和声小调导音 A♯!
      { beat: 36.0, durationBeats: 1.5, stringNumber: 2, fret: 11, articulation: 'slide-in', slideFromSemitones: -1, vibrato: 'butterfly', annotation: 'F♯7 导音 A♯!' },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 2, fret: 7, vibrato: 'butterfly', annotation: 'F♯7 根音' },
      // Bar 11 Bm7
      { beat: 40.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
      { beat: 40.5, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'pull' },
      { beat: 41.0, durationBeats: 3.0, stringNumber: 4, fret: 9, vibrato: 'butterfly', annotation: '沉静回归 B3' },
      // Bar 12 Bm7
      { beat: 44.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 2, fret: 12, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'butterfly', annotation: 'Lucille 余韵收束' },
    ],
  },

  'gary-moore': {
    id: 'song-gm-parisian-sustain',
    masterId: 'gary-moore',
    title: '巴黎长街 · Am 12 小节 12/8 无限延音全谱',
    englishTitle: 'Boulevard Sustain — 12-Bar 12/8 Singing Ballad',
    inspiredBy: '致敬 Parisian Walkways 12/8 摇摆律动与经典无限延音咏叹',
    shapeRootId: 'A',
    scaleId: 'aeolian',
    bpm: 66,
    totalBars: 12,
    totalBeats: 48,
    feel: 'shuffle',
    meterLabel: '12/8 摇摆抒情',
    difficulty: '高阶',
    recommendedToneId: 'blues-sustain',
    overview:
      '专为 12/8 摇摆长延音打磨：以 Am→Dm7→G7→Cmaj7→Fmaj7→Bm7♭5→E7→Am 经典小调五度圈为核心，重点练习每一颗 2–4 拍超长延音的宽幅提琴颤音、双音和声过渡以及 E7 导音 G♯ 的撕裂解决。',
    iconicTracks: [
      {
        songTitle: 'Parisian Walkways',
        year: '1979',
        originalKey: 'A 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '72 BPM · 12/8',
        coreProgression: 'Am - Dm7 - G7 - Cmaj7 - Fmaj7 - Bm7♭5 - E7 - Am',
        leadTheoryNote: '1959 Les Paul 饱满反馈长延音配小调五度下行，摇滚吉他歌剧感巅峰。',
      },
      {
        songTitle: 'Empty Rooms',
        year: '1984',
        originalKey: 'C 小调 / A 小调',
        tuning: 'Standard E',
        bpmAndMeter: '74 BPM · 4/4',
        coreProgression: 'i - ♭VI - ♭VII - i',
        leadTheoryNote: '极富张力的高把位慢推与宽阔颤音，情绪层层递进。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · Am→Cmaj7 抒情主题', startBar: 1, endBar: 4, focusTip: '12/8 拍下用宽大慢速手腕颤音托住每一个长音，切忌急促。' },
      { id: 'B', label: '5–8 小节 · Fmaj7→E7→Am 导音高潮', startBar: 5, endBar: 8, focusTip: '第 7 小节 E7 处 2 弦 9 品 G♯ 唱满 3 拍，再接 Am 主音长延音。' },
      { id: 'C', label: '9–12 小节 · 高把位 15–17 品无限延音', startBar: 9, endBar: 12, focusTip: '第 10 小节 1 弦 16 品导音半音推满 A5，第 11–12 小节保持无限延音感！' },
    ],
    backingChords: [
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 2, quality: 'min7', roman: 'iv7', beats: 4 },
      { rootPcStandard: 7, quality: 'dom7', roman: '♭VII7', beats: 4 },
      { rootPcStandard: 0, quality: 'maj7', roman: '♭IIImaj7', beats: 4 },
      { rootPcStandard: 5, quality: 'maj7', roman: '♭VImaj7', beats: 4 },
      { rootPcStandard: 11, quality: 'm7b5', roman: 'iiø7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 2, quality: 'min7', roman: 'iv7', beats: 4 },
      { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 Am
      { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
      { beat: 0.67, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 3.0, stringNumber: 2, fret: 5, vibrato: 'wide', annotation: 'Am 五音 E4 长唱' },
      // Bar 2 Dm7
      { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 5, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '半音推→F (Dm7三音)' },
      { beat: 6.0, durationBeats: 0.67, stringNumber: 2, fret: 5 },
      { beat: 6.67, durationBeats: 1.33, stringNumber: 3, fret: 7, vibrato: 'wide' },
      // Bar 3 G7
      { beat: 8.0, durationBeats: 2.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→A4' },
      { beat: 10.0, durationBeats: 0.67, stringNumber: 2, fret: 8 },
      { beat: 10.67, durationBeats: 1.33, stringNumber: 2, fret: 6, vibrato: 'wide', annotation: 'G7 小七音 F4' },
      // Bar 4 Cmaj7
      { beat: 12.0, durationBeats: 2.5, stringNumber: 2, fret: 5, vibrato: 'wide', annotation: 'Cmaj7 大三度 E4!' },
      { beat: 14.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
      { beat: 15.0, durationBeats: 0.5, stringNumber: 3, fret: 5, articulation: 'pull' },
      { beat: 15.5, durationBeats: 0.5, stringNumber: 4, fret: 7 },

      // Bar 5 Fmaj7
      { beat: 16.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
      { beat: 16.67, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'hammer' },
      { beat: 17.0, durationBeats: 2.0, stringNumber: 2, fret: 10, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: 'Fmaj7 大三度 A4' },
      { beat: 19.0, durationBeats: 1.0, stringNumber: 2, fret: 8 },
      // Bar 6 Bm7b5
      { beat: 20.0, durationBeats: 1.5, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: 'Bm7♭5 小三度 D5' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 1, fret: 8, articulation: 'pull' },
      { beat: 22.0, durationBeats: 0.67, stringNumber: 2, fret: 10 },
      { beat: 22.67, durationBeats: 1.33, stringNumber: 2, fret: 12, vibrato: 'wide' },
      // Bar 7 E7
      { beat: 24.0, durationBeats: 2.5, stringNumber: 2, fret: 9, articulation: 'slide-in', slideFromSemitones: -1, vibrato: 'wide', annotation: 'E7 导音 G♯4!' },
      { beat: 26.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'hammer' },
      { beat: 27.0, durationBeats: 1.0, stringNumber: 2, fret: 12, articulation: 'hammer' },
      // Bar 8 Am
      { beat: 28.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: '高音 E5 绽放' },
      { beat: 28.0, durationBeats: 2.0, stringNumber: 2, fret: 10 },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide' },

      // Bar 9 Dm7 — 高把位咏叹
      { beat: 32.0, durationBeats: 1.5, stringNumber: 1, fret: 13, vibrato: 'wide', annotation: '高音 F5' },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'pull' },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高区推→A5!' },
      // Bar 10 E7
      { beat: 36.0, durationBeats: 2.0, stringNumber: 1, fret: 16, vibrato: 'wide', annotation: '导音 G♯5!' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 1, fret: 16, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '半音推→A5' },
      // Bar 11 Am — 无限延音名场面!
      { beat: 40.0, durationBeats: 3.5, stringNumber: 1, fret: 17, vibrato: 'wide', annotation: '超长无限延音 A5!' },
      { beat: 43.5, durationBeats: 0.5, stringNumber: 1, fret: 15, articulation: 'pull' },
      // Bar 12 Am
      { beat: 44.0, durationBeats: 1.0, stringNumber: 1, fret: 12, vibrato: 'rock' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: 'A4 悠远落幕' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 1, fret: 12 },
    ],
  },

  'jimi-hendrix': {
    id: 'song-hendrix-wind-double-stops',
    masterId: 'jimi-hendrix',
    title: '微风双音 · G 大调 12 小节 CAGED 装饰全谱',
    englishTitle: 'Crying Wind — 12-Bar CAGED R&B Double-Stop Study',
    inspiredBy: '致敬 The Wind Cries Mary / Bold As Love 极致温柔双音编配',
    shapeRootId: 'G',
    scaleId: 'ionian',
    bpm: 74,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    meterLabel: '4/4 抒情 R&B',
    difficulty: '高阶',
    recommendedToneId: 'glassy-neck',
    overview:
      '全面展现 Hendrix 温柔而富有复调美感的 R&B 和弦装饰技巧：全曲采用同拍双音（2+3 弦与 3+4 弦），在 G→Em→C→D→Bm 进行中用大二度击勾弦与平行滑音，把普通四大和弦弹成流动的诗意乐章。',
    iconicTracks: [
      {
        songTitle: 'The Wind Cries Mary',
        year: '1967',
        originalKey: 'F 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '72 BPM · 4/4',
        coreProgression: '前奏 E♭ - E - F 滑行；主歌 C - B♭ - F',
        leadTheoryNote: '大拇指按低音配合三和弦平行双音滑行，温暖而忧伤的 R&B 吉他里程碑。',
      },
      {
        songTitle: 'Castles Made of Sand',
        year: '1967',
        originalKey: 'F 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '80 BPM · 4/4',
        coreProgression: 'F - C - Dm - B♭ - C',
        leadTheoryNote: '每小节围绕和弦内音做小二度/大二度双音击勾装饰，几乎不用纯扫弦。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · G→Em→C→D 平行双音', startBar: 1, endBar: 4, focusTip: '拨响两根弦时力度保持均匀，击勾其中一根弦时另一根弦保持清晰延音。' },
      { id: 'B', label: '5–8 小节 · Bm→C→D 高把位展开', startBar: 5, endBar: 8, focusTip: '用食指小横按 7–9 品，无名指灵活点缀大六度与大九度装饰音。' },
      { id: 'C', label: '9–12 小节 · 温柔推弦与双音落幕', startBar: 9, endBar: 12, focusTip: '第 10 小节 C→D 双音平行滑进，第 12 小节 12 品温润双音收尾。' },
    ],
    backingChords: [
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'vi', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: 'V', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
      { rootPcStandard: 11, quality: 'min', roman: 'iii', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: 'V', beats: 4 },
      { rootPcStandard: 4, quality: 'min', roman: 'vi', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 2, quality: 'maj', roman: 'V', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
    ],
    notes: [
      // Bar 1 G
      { beat: 0.0, durationBeats: 1.0, stringNumber: 4, fret: 5, annotation: 'G 三音双音' },
      { beat: 0.0, durationBeats: 1.0, stringNumber: 3, fret: 4 },
      { beat: 1.0, durationBeats: 0.5, stringNumber: 4, fret: 7, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 4 },
      { beat: 1.5, durationBeats: 0.5, stringNumber: 4, fret: 5, articulation: 'pull' },
      { beat: 1.5, durationBeats: 0.5, stringNumber: 3, fret: 4 },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 3, fret: 4, vibrato: 'rock' },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 2, fret: 3 },
      // Bar 2 Em
      { beat: 4.0, durationBeats: 1.0, stringNumber: 3, fret: 7, articulation: 'slide-in', slideFromSemitones: -2, annotation: 'Em 流动双音' },
      { beat: 4.0, durationBeats: 1.0, stringNumber: 2, fret: 8, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 5.0, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
      { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 8 },
      { beat: 5.5, durationBeats: 2.5, stringNumber: 3, fret: 7, articulation: 'pull', vibrato: 'wide' },
      { beat: 5.5, durationBeats: 2.5, stringNumber: 2, fret: 8 },
      // Bar 3 C
      { beat: 8.0, durationBeats: 1.0, stringNumber: 4, fret: 5, annotation: 'C 双音击勾' },
      { beat: 8.0, durationBeats: 1.0, stringNumber: 3, fret: 5 },
      { beat: 9.0, durationBeats: 0.5, stringNumber: 4, fret: 7, articulation: 'hammer' },
      { beat: 9.0, durationBeats: 0.5, stringNumber: 3, fret: 5 },
      { beat: 9.5, durationBeats: 0.5, stringNumber: 4, fret: 5, articulation: 'pull' },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 3, fret: 5, vibrato: 'rock' },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 2, fret: 5 },
      // Bar 4 D
      { beat: 12.0, durationBeats: 1.0, stringNumber: 3, fret: 7, articulation: 'slide-in', slideFromSemitones: -2, annotation: '平行滑入 D' },
      { beat: 12.0, durationBeats: 1.0, stringNumber: 2, fret: 7, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 2, fret: 8, articulation: 'hammer' },
      { beat: 13.0, durationBeats: 1.0, stringNumber: 3, fret: 7 },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 2, fret: 7, articulation: 'pull', vibrato: 'wide' },

      // Bar 5 G — 高区展开
      { beat: 16.0, durationBeats: 1.0, stringNumber: 3, fret: 12, articulation: 'slide-in', slideFromSemitones: -2, annotation: '12品 G 双音' },
      { beat: 16.0, durationBeats: 1.0, stringNumber: 2, fret: 12, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 3, fret: 14, articulation: 'hammer' },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 2, fret: 12 },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 3, fret: 12, articulation: 'pull', vibrato: 'wide' },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 2, fret: 12 },
      // Bar 6 Bm
      { beat: 20.0, durationBeats: 1.0, stringNumber: 3, fret: 11, annotation: 'Bm 三音双音' },
      { beat: 20.0, durationBeats: 1.0, stringNumber: 2, fret: 12 },
      { beat: 21.0, durationBeats: 1.0, stringNumber: 2, fret: 10 },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 3, fret: 11, vibrato: 'wide' },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 2, fret: 10 },
      // Bar 7 C
      { beat: 24.0, durationBeats: 1.0, stringNumber: 3, fret: 9, annotation: 'C 大三度双音' },
      { beat: 24.0, durationBeats: 1.0, stringNumber: 2, fret: 8 },
      { beat: 25.0, durationBeats: 1.0, stringNumber: 2, fret: 10, articulation: 'hammer' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 2, fret: 8, articulation: 'pull', vibrato: 'wide' },
      // Bar 8 D
      { beat: 28.0, durationBeats: 1.0, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: -2, annotation: 'D 大三度滑入' },
      { beat: 28.0, durationBeats: 1.0, stringNumber: 2, fret: 10, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 29.0, durationBeats: 1.0, stringNumber: 1, fret: 10 },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide' },

      // Bar 9 Em
      { beat: 32.0, durationBeats: 2.0, stringNumber: 2, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '温柔推→E5' },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: 'Em 五音 B4' },
      // Bar 10 C
      { beat: 36.0, durationBeats: 1.0, stringNumber: 2, fret: 13, annotation: 'C5 落音' },
      { beat: 37.0, durationBeats: 1.0, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 3, fret: 12, vibrato: 'wide' },
      // Bar 11 D
      { beat: 40.0, durationBeats: 1.5, stringNumber: 3, fret: 11, annotation: 'D 温暖双音' },
      { beat: 40.0, durationBeats: 1.5, stringNumber: 2, fret: 10 },
      { beat: 41.5, durationBeats: 2.5, stringNumber: 2, fret: 15, articulation: 'slide-in', slideFromSemitones: -3, vibrato: 'wide' },
      // Bar 12 G
      { beat: 44.0, durationBeats: 4.0, stringNumber: 3, fret: 12, vibrato: 'wide', annotation: '12品双音余韵落幕' },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 2, fret: 12 },
    ],
  },

  'eric-clapton': {
    id: 'song-clapton-layla-fire',
    masterId: 'eric-clapton',
    title: '莱拉炽焰 · Dm 12 小节摇滚独奏全谱',
    englishTitle: 'Crimson Fire — 12-Bar D Minor Rock Solo Study',
    inspiredBy: '致敬 Layla / Sunshine of Your Love 重型英伦蓝调摇滚双面性',
    shapeRootId: 'D',
    scaleId: 'minor-blues',
    bpm: 114,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    meterLabel: '4/4 炽热摇滚',
    difficulty: '高阶',
    recommendedToneId: 'rock-lead',
    overview:
      '展现 Clapton 除 12 小节 Shuffle 之外最炙热的小调摇滚主音维度：A 段以粗弦蓝音重型 Riff 开路；B 段切入 10–13 品 Box 1 炽热全音推弦呼应；C 段冲上 13–15 品双音高潮，张力拉满。',
    iconicTracks: [
      {
        songTitle: 'Layla',
        year: '1970',
        originalKey: 'D 小调主歌/副歌',
        tuning: 'Standard E',
        bpmAndMeter: '116 BPM · 4/4',
        coreProgression: 'Dm - B♭ - C - Dm',
        leadTheoryNote: '标志性 10–13 品 D 小调五声双吉他炽热推弦，摇滚史最具辨识度主旋律之一。',
      },
      {
        songTitle: 'Sunshine of Your Love',
        year: '1967',
        originalKey: 'D 调蓝调摇滚',
        tuning: 'Standard E',
        bpmAndMeter: '114 BPM · 4/4',
        coreProgression: 'D - G - D / A - C - G',
        leadTheoryNote: 'Woman Tone 饱满中频配粗弦 ♭5 蓝音阶梯主 Riff。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · 粗弦蓝音 Riff 推进', startBar: 1, endBar: 4, focusTip: '拨片沉稳下拨突出 4/5 弦颗粒重量感，♭5 蓝音干脆果断。' },
      { id: 'B', label: '5–8 小节 · 10–13 品炽热推弦主题', startBar: 5, endBar: 8, focusTip: '2 弦 13 品与 3 弦 12 品连续全音推弦保持音准饱满。' },
      { id: 'C', label: '9–12 小节 · 13–15 品高潮收束', startBar: 9, endBar: 12, focusTip: '1+2 弦双音重击接 1 弦 13 品全音推弦直抵 G5，激情收尾。' },
    ],
    backingChords: [
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 2 },
      { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 2 },
      { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 Dm Riff
      { beat: 0.0, durationBeats: 0.5, stringNumber: 4, fret: 12, annotation: '重型 Riff 起手' },
      { beat: 0.5, durationBeats: 0.5, stringNumber: 4, fret: 12 },
      { beat: 1.0, durationBeats: 0.5, stringNumber: 4, fret: 10 },
      { beat: 1.5, durationBeats: 0.5, stringNumber: 4, fret: 12 },
      { beat: 2.0, durationBeats: 0.5, stringNumber: 5, fret: 12 },
      { beat: 2.5, durationBeats: 0.5, stringNumber: 5, fret: 11, annotation: '♭5 蓝音' },
      { beat: 3.0, durationBeats: 1.0, stringNumber: 5, fret: 10 },
      // Bar 2 Bb
      { beat: 4.0, durationBeats: 1.0, stringNumber: 6, fret: 10, annotation: '低音重击' },
      { beat: 5.0, durationBeats: 1.0, stringNumber: 6, fret: 13, articulation: 'bend', bendSemitones: 0.5 },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 5, fret: 12, vibrato: 'rock' },
      // Bar 3 C
      { beat: 8.0, durationBeats: 0.5, stringNumber: 4, fret: 10 },
      { beat: 8.5, durationBeats: 0.5, stringNumber: 4, fret: 12, articulation: 'hammer' },
      { beat: 9.0, durationBeats: 1.0, stringNumber: 3, fret: 10 },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 3, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→五音 A4' },
      // Bar 4 Dm
      { beat: 12.0, durationBeats: 0.5, stringNumber: 3, fret: 10 },
      { beat: 12.5, durationBeats: 0.5, stringNumber: 4, fret: 12 },
      { beat: 13.0, durationBeats: 3.0, stringNumber: 4, fret: 12, vibrato: 'wide', annotation: '稳落主音 D4' },

      // Bar 5 Dm — 炽热推弦主题
      { beat: 16.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
      { beat: 16.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'hammer' },
      { beat: 17.0, durationBeats: 0.5, stringNumber: 1, fret: 13, articulation: 'hammer' },
      { beat: 17.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'pull' },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 2, fret: 13, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '炽热推→D5!' },
      // Bar 6 Bb
      { beat: 20.0, durationBeats: 0.5, stringNumber: 2, fret: 13 },
      { beat: 20.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
      { beat: 21.0, durationBeats: 1.0, stringNumber: 3, fret: 12 },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 3, fret: 10, vibrato: 'wide', annotation: 'B♭ 五音 F4' },
      // Bar 7 C
      { beat: 24.0, durationBeats: 1.0, stringNumber: 3, fret: 12, articulation: 'bend', bendSemitones: 2 },
      { beat: 25.0, durationBeats: 1.0, stringNumber: 2, fret: 10 },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: 'C 根音长唱' },
      // Bar 8 Dm
      { beat: 28.0, durationBeats: 0.5, stringNumber: 2, fret: 13 },
      { beat: 28.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
      { beat: 29.0, durationBeats: 0.5, stringNumber: 3, fret: 13, annotation: '高音 ♭5' },
      { beat: 29.5, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'pull' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 4, fret: 12, vibrato: 'wide' },

      // Bar 9 Bb — 双音高潮
      { beat: 32.0, durationBeats: 1.0, stringNumber: 2, fret: 10, annotation: '1+2弦强力双音' },
      { beat: 32.0, durationBeats: 1.0, stringNumber: 1, fret: 10 },
      { beat: 33.0, durationBeats: 1.0, stringNumber: 2, fret: 13 },
      { beat: 33.0, durationBeats: 1.0, stringNumber: 1, fret: 13 },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 1, fret: 13, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→G5!' },
      // Bar 10 C
      { beat: 36.0, durationBeats: 1.5, stringNumber: 1, fret: 15, vibrato: 'wide', annotation: '高音 G5' },
      { beat: 37.5, durationBeats: 0.5, stringNumber: 1, fret: 13, articulation: 'pull' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: 'C 大三度 E5!' },
      // Bar 11 Bb -> C (一小节两和弦!)
      { beat: 40.0, durationBeats: 2.0, stringNumber: 1, fret: 13, vibrato: 'rock', annotation: 'B♭→C 紧迫推进' },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→A5!' },
      // Bar 12 Dm
      { beat: 44.0, durationBeats: 1.0, stringNumber: 2, fret: 15, vibrato: 'wide' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: '双音摇滚定格' },
      { beat: 45.0, durationBeats: 3.0, stringNumber: 2, fret: 10 },
    ],
  },

  'john-mayer': {
    id: 'song-mayer-gravity-soul',
    masterId: 'john-mayer',
    title: '引力微光 · G 大调 12 小节灵魂慢摇摆全谱',
    englishTitle: 'Gravity Glow — 12-Bar G Major Soul Ballad',
    inspiredBy: '致敬 Gravity 极简大调五声与 6/8 灵魂呼吸美学',
    shapeRootId: 'G',
    scaleId: 'ionian',
    bpm: 64,
    totalBars: 12,
    totalBeats: 48,
    feel: 'shuffle',
    meterLabel: '12/8 灵魂慢摇摆',
    difficulty: '进阶',
    recommendedToneId: 'glassy-neck',
    overview:
      'John Mayer 极简主义的代表维度：全曲用清澈玻璃感琴颈拾音器在 G → C → Am7 → D7 灵魂进行中自由吐息，结合 3+4 弦双音滑行、2 弦 15 品大六度叹息推弦与精准和弦内音落点。',
    iconicTracks: [
      {
        songTitle: 'Gravity',
        year: '2006',
        originalKey: 'G 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '62 BPM · 6/8',
        coreProgression: '主段 G - C；副段 Am7 - D7 - Gm7 - E♭maj7 - D7',
        leadTheoryNote: '少即是多：全曲核心只有寥寥数音，却凭触弦轻重与时间留白直击灵魂。',
      },
      {
        songTitle: 'Bold As Love (Cover)',
        year: '2006',
        originalKey: 'A 大调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '72 BPM · 4/4',
        coreProgression: 'A - E - F♯m - G - D',
        leadTheoryNote: '将 Hendrix 双音和弦装饰与现代清新动态融为一体。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · G→C 大调五声呼吸', startBar: 1, endBar: 4, focusTip: '拨弦轻触柔和，2 弦 15 品全音推至 E5 后优雅回落 13 品 C5。' },
      { id: 'B', label: '5–8 小节 · Am7→D7 双音过渡', startBar: 5, endBar: 8, focusTip: '在 Am7 与 D7 之间用 2+3 弦双音流畅衔接，感受爵士灵魂甜度。' },
      { id: 'C', label: '9–12 小节 · 高把位叹息收尾', startBar: 9, endBar: 12, focusTip: '第 10 小节 1 弦 15 品轻推后回归 12 品玻璃感双音落幕。' },
    ],
    backingChords: [
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 9, quality: 'min7', roman: 'ii7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
      { rootPcStandard: 4, quality: 'min7', roman: 'vi7', beats: 4 },
      { rootPcStandard: 9, quality: 'min7', roman: 'ii7', beats: 4 },
      { rootPcStandard: 2, quality: 'dom7', roman: 'V7', beats: 4 },
      { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
      { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
    ],
    notes: [
      // Bar 1 G
      { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 12 },
      { beat: 0.67, durationBeats: 0.33, stringNumber: 3, fret: 14, articulation: 'hammer' },
      { beat: 1.0, durationBeats: 2.5, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: 'G 大三度 B4 留白' },
      // Bar 2 C
      { beat: 4.0, durationBeats: 1.5, stringNumber: 2, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→E5 (C三音!)' },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: '落 C5 根音' },
      // Bar 3 G
      { beat: 8.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
      { beat: 9.0, durationBeats: 1.0, stringNumber: 3, fret: 14, articulation: 'slide-in', slideFromSemitones: -2 },
      { beat: 10.0, durationBeats: 2.0, stringNumber: 3, fret: 12, vibrato: 'wide', annotation: '回归 G 主音' },
      // Bar 4 C
      { beat: 12.0, durationBeats: 1.5, stringNumber: 3, fret: 12, annotation: '2+3弦温暖双音' },
      { beat: 12.0, durationBeats: 1.5, stringNumber: 2, fret: 13 },
      { beat: 13.5, durationBeats: 2.5, stringNumber: 2, fret: 12, vibrato: 'wide' },

      // Bar 5 Am7
      { beat: 16.0, durationBeats: 1.0, stringNumber: 4, fret: 14, annotation: 'Am7 五音 E4' },
      { beat: 17.0, durationBeats: 1.0, stringNumber: 3, fret: 14, vibrato: 'rock', annotation: 'Am7 根音 A4' },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: 'Am7 小三度 C5' },
      // Bar 6 D7
      { beat: 20.0, durationBeats: 1.5, stringNumber: 2, fret: 15, vibrato: 'wide', annotation: 'D7 根音 D5' },
      { beat: 21.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
      { beat: 22.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: 'D7 大三度 F♯5!' },
      // Bar 7 G
      { beat: 24.0, durationBeats: 2.0, stringNumber: 1, fret: 15, vibrato: 'wide', annotation: '明澈 G5 解决' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 2, fret: 12, vibrato: 'wide' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 1, fret: 12 },
      // Bar 8 Em7
      { beat: 28.0, durationBeats: 1.5, stringNumber: 2, fret: 15, articulation: 'bend-release', bendSemitones: 2, vibrato: 'wide', annotation: 'Em7 叹息推放' },
      { beat: 29.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 3, fret: 12, vibrato: 'wide' },

      // Bar 9 Am7
      { beat: 32.0, durationBeats: 1.0, stringNumber: 3, fret: 14, annotation: '高区灵魂双音' },
      { beat: 32.0, durationBeats: 1.0, stringNumber: 2, fret: 13 },
      { beat: 33.0, durationBeats: 1.0, stringNumber: 2, fret: 15 },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 1, fret: 12, vibrato: 'wide' },
      // Bar 10 D7
      { beat: 36.0, durationBeats: 2.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→A5!' },
      { beat: 38.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: '落 F♯5' },
      // Bar 11 C
      { beat: 40.0, durationBeats: 1.5, stringNumber: 1, fret: 12, vibrato: 'wide', annotation: 'C 三音 E5' },
      { beat: 41.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: 'C 根音 C5' },
      // Bar 12 G
      { beat: 44.0, durationBeats: 4.0, stringNumber: 3, fret: 12, vibrato: 'wide', annotation: '玻璃感双音归于 G' },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 2, fret: 12 },
    ],
  },

  'david-gilmour': {
    id: 'song-gilmour-time-echo',
    masterId: 'david-gilmour',
    title: '时间回声 · F♯m 12 小节太空延迟全谱',
    englishTitle: 'Chronos Echo — 12-Bar F♯ Minor Space Rock Solo',
    inspiredBy: '致敬 Time 苍凉自然小调、预推弦释放与高把位电影感',
    shapeRootId: 'F#',
    scaleId: 'aeolian',
    bpm: 62,
    totalBars: 12,
    totalBeats: 48,
    feel: 'straight',
    meterLabel: '4/4 慢板太空摇滚',
    difficulty: '高阶',
    recommendedToneId: 'gilmour-space',
    overview:
      '重现 Pink Floyd《Time》式苍凉而恢弘的 F♯ 自然小调叙事：前 4 小节以 14–17 品高区预推弦释放制造如叹息般的下坠感；中段转入 D→A→Bm→E 开阔光明进行；尾段释放 1.5 音精准大推弦并在立体声延迟中消散。',
    iconicTracks: [
      {
        songTitle: 'Time',
        year: '1973',
        originalKey: 'F♯ 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '60 BPM · 4/4',
        coreProgression: 'F♯m - A - E - F♯m → Dmaj7 - A - Bm - E',
        leadTheoryNote: '标志性预推弦回落与自然小调大九度（G♯）悲怆吟唱。',
      },
      {
        songTitle: 'Wish You Were Here',
        year: '1975',
        originalKey: 'G 大调 / E 小调（Standard E）',
        tuning: 'Standard E',
        bpmAndMeter: '62 BPM · 4/4',
        coreProgression: 'Em7 - G - Em7 - G - Em7 - A7sus4',
        leadTheoryNote: '12 弦/钢弦原声高音留音双音与极简五声旋律。',
      },
    ],
    sections: [
      { id: 'A', label: '1–4 小节 · F♯m 预推弦叹息主题', startBar: 1, endBar: 4, focusTip: '第 3 小节 1 弦 14 品先推起全音再拨响缓缓释放，音准必须精准贴合 G♯5→F♯5。' },
      { id: 'B', label: '5–8 小节 · D→A→Bm→E 史诗开阔段', startBar: 5, endBar: 8, focusTip: '每一小节重拍精准踩在和弦三音/五音上，感受辽阔光影变化。' },
      { id: 'C', label: '9–12 小节 · 1.5 音撕裂高潮与太空落幕', startBar: 9, endBar: 12, focusTip: '第 10 小节 1 弦 14 品推起 1.5 音直达 A5（A 和弦主音），尾段在 F♯ 双音余韵中消散。' },
    ],
    backingChords: [
      { rootPcStandard: 6, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 6, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 2, quality: 'maj7', roman: '♭VImaj7', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 11, quality: 'min', roman: 'iv', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 6, quality: 'min', roman: 'i', beats: 4 },
      { rootPcStandard: 9, quality: 'maj', roman: '♭III', beats: 4 },
      { rootPcStandard: 4, quality: 'maj', roman: '♭VII', beats: 4 },
      { rootPcStandard: 6, quality: 'min', roman: 'i', beats: 4 },
    ],
    notes: [
      // Bar 1 F#m
      { beat: 0.0, durationBeats: 1.5, stringNumber: 2, fret: 14, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: '滑入五音 C♯5' },
      { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 17 },
      { beat: 2.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: 'F♯5 主音' },
      // Bar 2 A
      { beat: 4.0, durationBeats: 1.5, stringNumber: 1, fret: 17, vibrato: 'wide', annotation: 'A 和弦高音根音' },
      { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 14, articulation: 'pull' },
      { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 16, vibrato: 'wide', annotation: '自然小调大九度 G♯5' },
      // Bar 3 E — 预推弦释放!
      { beat: 8.0, durationBeats: 2.0, stringNumber: 1, fret: 14, articulation: 'pre-bend', bendSemitones: 2, vibrato: 'wide', annotation: '预推弦叹息释放!' },
      { beat: 10.0, durationBeats: 0.5, stringNumber: 2, fret: 17 },
      { beat: 10.5, durationBeats: 1.5, stringNumber: 2, fret: 17, vibrato: 'wide', annotation: 'E 根音 E5' },
      // Bar 4 F#m
      { beat: 12.0, durationBeats: 1.5, stringNumber: 2, fret: 14, vibrato: 'wide', annotation: '延迟深空呼吸' },
      { beat: 13.5, durationBeats: 0.5, stringNumber: 3, fret: 16 },
      { beat: 14.0, durationBeats: 2.0, stringNumber: 3, fret: 14, vibrato: 'wide' },

      // Bar 5 Dmaj7
      { beat: 16.0, durationBeats: 0.5, stringNumber: 3, fret: 14 },
      { beat: 16.5, durationBeats: 1.5, stringNumber: 2, fret: 15, vibrato: 'wide', annotation: 'D 根音 D5' },
      { beat: 18.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide', annotation: 'D 大三度 F♯5' },
      // Bar 6 A
      { beat: 20.0, durationBeats: 2.0, stringNumber: 2, fret: 17, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→F♯5' },
      { beat: 22.0, durationBeats: 0.5, stringNumber: 2, fret: 17 },
      { beat: 22.5, durationBeats: 1.5, stringNumber: 1, fret: 17, vibrato: 'wide', annotation: 'A5 共鸣' },
      // Bar 7 Bm
      { beat: 24.0, durationBeats: 1.5, stringNumber: 1, fret: 19, vibrato: 'wide', annotation: 'Bm 根音 B5!' },
      { beat: 25.5, durationBeats: 0.5, stringNumber: 1, fret: 17, articulation: 'pull' },
      { beat: 26.0, durationBeats: 2.0, stringNumber: 1, fret: 17, vibrato: 'wide' },
      // Bar 8 E
      { beat: 28.0, durationBeats: 1.5, stringNumber: 1, fret: 16, vibrato: 'wide', annotation: 'E 大三度 G♯5!' },
      { beat: 29.5, durationBeats: 0.5, stringNumber: 1, fret: 14, articulation: 'pull' },
      { beat: 30.0, durationBeats: 2.0, stringNumber: 2, fret: 17, vibrato: 'wide' },

      // Bar 9 F#m
      { beat: 32.0, durationBeats: 1.5, stringNumber: 1, fret: 14, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→G♯5 蓄力' },
      { beat: 33.5, durationBeats: 0.5, stringNumber: 2, fret: 17 },
      { beat: 34.0, durationBeats: 2.0, stringNumber: 1, fret: 14, vibrato: 'wide' },
      // Bar 10 A — 1.5 音撕裂大推!
      { beat: 36.0, durationBeats: 2.5, stringNumber: 1, fret: 14, articulation: 'bend', bendSemitones: 3, vibrato: 'wide', annotation: '1.5音精准大推→A5!' },
      { beat: 38.5, durationBeats: 0.5, stringNumber: 2, fret: 17 },
      { beat: 39.0, durationBeats: 1.0, stringNumber: 2, fret: 14 },
      // Bar 11 E
      { beat: 40.0, durationBeats: 2.0, stringNumber: 2, fret: 17, articulation: 'bend-release', bendSemitones: 2, vibrato: 'wide', annotation: '推放回落 E5' },
      { beat: 42.0, durationBeats: 2.0, stringNumber: 3, fret: 16, vibrato: 'wide', annotation: 'B4 过渡' },
      // Bar 12 F#m
      { beat: 44.0, durationBeats: 4.0, stringNumber: 3, fret: 14, vibrato: 'wide', annotation: '双音太空回声落幕' },
      { beat: 44.0, durationBeats: 4.0, stringNumber: 2, fret: 14 },
    ],
  },
};
