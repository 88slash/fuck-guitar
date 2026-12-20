/**
 * 四大传奇吉他大师专属风格工坊数据（Slash / SRV / B.B. King / Gary Moore）
 *
 * 设计说明：
 * 1. 每条乐句的每一处弦位、品位、推弦幅度、颤音形态、节奏时值与底层伴奏和弦均经过严格乐理与指板验算。
 * 2. 对于 Slash 与 SRV 常用的降半音调弦（Eb Standard），支持随当前调弦自动实响移调：
 *    切到 Eb Standard 时与原曲实响调性完全一致；切回 Standard E 时则保持同指法把位并同步移调伴奏，方便家庭直接跟练。
 */

import type { ArticulationType, GuitarToneId, VibratoStyle } from '../core/audio-engine';
import type { ChordQuality } from '../core/chords';

export type MasterId =
  | 'slash'
  | 'srv'
  | 'bb-king'
  | 'gary-moore'
  | 'jimi-hendrix'
  | 'eric-clapton'
  | 'john-mayer'
  | 'david-gilmour';

export interface LickNote {
  /** 节拍起始位置（以 4 分音符 = 1.0 拍计，0 起始） */
  beat: number;
  /** 持续拍数 */
  durationBeats: number;
  /** 吉他弦号：1 = 最细高音弦 .. 6 = 最粗低音弦 */
  stringNumber: 1 | 2 | 3 | 4 | 5 | 6;
  /** 品位 */
  fret: number;
  /** 演奏技法 */
  articulation?: ArticulationType;
  /** 推弦幅度（半音：0.5=微推四分之一音, 1=半音, 2=全音, 3=一小三度） */
  bendSemitones?: number;
  /** 滑音起点偏移（半音） */
  slideFromSemitones?: number;
  /** 颤音风格 */
  vibrato?: VibratoStyle;
  /** 乐句关键点中文标注（在六线谱上方提示） */
  annotation?: string;
}

export interface BackingBarChord {
  /** 和弦根音（基于标准调弦的半音类 0=C .. 11=B，随调弦偏移自动实响移调） */
  rootPcStandard: number;
  /** 和弦品质 */
  quality: ChordQuality;
  /** 标准把位罗马级数标识 */
  roman: string;
  /** 占用拍数（通常 2 或 4 拍） */
  beats: number;
}

export interface MasterLick {
  id: string;
  title: string;
  subtitle: string;
  /** 标准调弦下的记谱主音 ID（如 'E', 'A', 'B', 'G', 'D'） */
  shapeRootId: string;
  /** 关联核心音阶 ID（对应 SCALE_LIBRARY） */
  scaleId: string;
  /** 建议主音速度 BPM */
  bpm: number;
  /** 总拍数（一般为 8 拍 = 2 小节） */
  totalBeats: number;
  /** 律动类型：直拍或布鲁斯摇摆三连音 */
  feel: 'straight' | 'shuffle';
  /** 把位提示 */
  positionLabel: string;
  /** 乐句乐理与技法深度拆解 */
  theoryBreakdown: string;
  /** 伴奏和弦进行（与 totalBeats 严格对齐） */
  backingChords: readonly BackingBarChord[];
  /** 逐音精确编排的六线谱事件 */
  notes: readonly LickNote[];
}

export interface MasterProfile {
  id: MasterId;
  name: string;
  chineseTitle: string;
  eraTag: string;
  defaultTuningId: string;
  defaultToneId: GuitarToneId;
  signatureGear: string;
  accentHex: string;
  /** 核心音乐基因摘要 */
  philosophy: string;
  /** 标志性音阶体系 */
  coreScales: readonly { scaleId: string; label: string; reason: string }[];
  /** 招牌核心技法清单 */
  signatureTechniques: readonly { name: string; detail: string }[];
  /** 4 条精准可演奏互动乐句 */
  licks: readonly MasterLick[];
}

export const MASTER_PROFILES: readonly MasterProfile[] = [
  {
    id: 'slash',
    name: 'Slash',
    chineseTitle: '硬摇滚布鲁斯抒情大师',
    eraTag: 'Hard Rock · Blues Rock · E♭ Standard',
    defaultTuningId: 'eb-standard',
    defaultToneId: 'rock-lead',
    signatureGear: 'Gibson Les Paul + Marshall JCM800（全弦降半音 E♭）',
    accentHex: '#D98A4E',
    philosophy:
      '将蓝调五声音阶的原始野性与极强的歌唱性旋律融为一体：善用全音泣诉推弦、斜向跨把位五声滑音，以及在属七和弦瞬间切入和声小调大七度（导音）制造史诗级硬摇滚张力。',
    coreScales: [
      { scaleId: 'minor-pentatonic', label: '小调五声音阶', reason: 'Box 1 与 Box 2 斜向联动构成 70% 硬摇滚主音骨架' },
      { scaleId: 'minor-blues', label: '小调布鲁斯 (♭5)', reason: '下行动机中频繁穿插 ♭5 蓝音增加粗糙撕裂感' },
      { scaleId: 'harmonic-minor', label: '和声小调 (还原 7)', reason: '在小调 V7 和弦处精准点亮导音，制造经典戏剧解决' },
      { scaleId: 'mixolydian', label: '混合利底亚调式', reason: '大调硬摇滚（如 I - ♭VII - IV 进行）抒情模进灵魂' },
    ],
    signatureTechniques: [
      { name: '泣诉全音推弦 (Cry Bend)', detail: '3 弦（G 弦）大二度全音推弦至五音，并在音高顶点迅速接入稳定手腕颤音。' },
      { name: '斜向跨把位串联', detail: '不死守纵向格子，利用滑音从 Box 1 斜向贯穿至 Box 2、Box 3 打开高音表现区。' },
      { name: '和声小调导音收束', detail: '面对小调属七（V7）时将 ♭7 提升半音至大七度导音，半音推弦直抵主音。' },
      { name: '跨弦八度大跳模进', detail: '用清晰的拨片交替拨弦勾勒八度与三度摇滚主旋律线条。' },
    ],
    licks: [
      {
        id: 'slash-cry-bend',
        title: 'Box 1 泣诉全音推弦与蓝音下行',
        subtitle: 'Em 把位（降半音实响 E♭m）· 12 品经典硬摇滚起手',
        shapeRootId: 'E',
        scaleId: 'minor-blues',
        bpm: 92,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '12–15 品 (Box 1)',
        theoryBreakdown:
          '从 3 弦 14 品（四音）全音推弦至五音建立张力，随即顺着高把位 2 弦、1 弦摘取五音与主音，回落时经由 3 弦 15 品（♭5 蓝音）勾弦回到 4 弦 14 品主音收尾。',
        backingChords: [
          { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 2, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 12 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 1.5, stringNumber: 3, fret: 14, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '全音推弦→5音' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 1, fret: 12, annotation: '高音主音' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 15, annotation: '♭5 蓝音' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'pull' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'pull' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 4, fret: 14, vibrato: 'rock', annotation: '主音颤音收束' },
        ],
      },
      {
        id: 'slash-harmonic-minor',
        title: '和声小调戏剧张力与导音解决',
        subtitle: 'Em 和声小调把位 · V7 属七和弦精准切入',
        shapeRootId: 'E',
        scaleId: 'harmonic-minor',
        bpm: 104,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '11–14 品',
        theoryBreakdown:
          '围绕 Em 和声小调标志性的大七度导音（D♯：1 弦 11 品与 4 弦 13 品）与小六度（C：2 弦 13 品）制造浓郁增二度张力，在 V7 和弦处以 1 弦 11 品半音推弦强势解决回主音。',
        backingChords: [
          { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 0, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
          { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 1, fret: 11, articulation: 'pull', annotation: '导音 7' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 1, fret: 12, articulation: 'hammer' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 13, annotation: '♭6 增二度' },
          { beat: 2.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 3, fret: 14 },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'pull' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: 1 },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 4, fret: 13, annotation: '低八度导音' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 11 },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'hammer' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 11, articulation: 'bend', bendSemitones: 1, vibrato: 'rock', annotation: '半音推→主音' },
        ],
      },
      {
        id: 'slash-diagonal-run',
        title: '斜向跨把位五声滑音连复段',
        subtitle: 'Am 把位 · 从 Box 1 一路滑贯 Box 2 与 Box 3',
        shapeRootId: 'A',
        scaleId: 'minor-pentatonic',
        bpm: 112,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '5–10 品斜向串联',
        theoryBreakdown:
          'Slash 打破把位束缚的招牌走法：利用 5 弦 7→10 品与 3 弦 7→9 品两次顺畅无名指滑音，将三个五声把位自然连成一条高速上行坡道，最终在 1 弦 10 品全音推至五音释放高潮。',
        backingChords: [
          { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 5, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 6, fret: 5, annotation: 'Box 1 起点' },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 6, fret: 8, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 5, fret: 5 },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 5, fret: 7, articulation: 'hammer' },
          { beat: 2.0, durationBeats: 0.5, stringNumber: 5, fret: 10, articulation: 'slide-in', slideFromSemitones: -3, annotation: '滑入 Box 2' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 4, fret: 7 },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 4, fret: 10, articulation: 'hammer' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'slide-in', slideFromSemitones: -2, annotation: '滑入 Box 3' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 8 },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'hammer' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 8 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '高潮全音推弦' },
        ],
      },
      {
        id: 'slash-melodic-mixolydian',
        title: '混合利底亚大调摇滚跨弦旋律句',
        subtitle: 'D 混合利底亚把位 · 经典 I - ♭VII - IV 摇滚史诗感',
        shapeRootId: 'D',
        scaleId: 'mixolydian',
        bpm: 98,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '12–15 品',
        theoryBreakdown:
          '致敬经典大调硬摇滚标志性跨弦分解风格：以 3 弦 14 品五音为持续踏板音，高音弦依次交替勾勒八度主音、四音与大三度，随后在第 2 小节精准切入 ♭7 音顺接 ♭VII 和弦。',
        backingChords: [
          { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 4 },
          { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 4, fret: 12, annotation: '主音根音' },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 2, fret: 15, annotation: '八度跨弦' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 14 },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 3, fret: 12 },
          { beat: 2.0, durationBeats: 0.5, stringNumber: 1, fret: 15 },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 3, fret: 14 },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 1, fret: 14, annotation: '大三度亮音' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 3, fret: 14 },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 13, annotation: '切入 ♭7 音' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 15, articulation: 'hammer' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 14, articulation: 'hammer' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '推弦落五音' },
        ],
      },
    ],
  },
  {
    id: 'srv',
    name: 'Stevie Ray Vaughan',
    chineseTitle: '德州电布鲁斯之王',
    eraTag: 'Texas Blues · Shuffle · E♭ Standard',
    defaultTuningId: 'eb-standard',
    defaultToneId: 'texas-crunch',
    signatureGear: 'Fender Stratocaster (.013 粗弦) + TS808 + Fender Super Reverb',
    accentHex: '#C97B3A',
    philosophy:
      '用最凶猛的右手扫击（Rake）与重型 Shuffle 摇摆律动注入排山倒海的动态张力；在属七和弦上将小三度微推向大三度，把节奏与主音完美熔铸为一体。',
    coreScales: [
      { scaleId: 'minor-blues', label: '小调布鲁斯音阶', reason: '低把位空弦与 ♭5 蓝音高速拉弦构成德州布鲁斯根基' },
      { scaleId: 'hybrid-blues', label: '大小调混合布鲁斯', reason: '在 I7 属七和弦上将小三度微推并衔接大三度制造经典德州味' },
      { scaleId: 'dorian', label: '多利亚调式', reason: '为中速摇摆即兴增添流畅的爵士蓝调大六度与大二度线条' },
    ],
    signatureTechniques: [
      { name: '重型扫击起音 (Aggressive Rake)', detail: '右手护弦先快速刮过 2–3 根闷音弦再重击目标主音，爆发感十足。' },
      { name: '小三度微推 (Quarter-Step Smear)', detail: '将 ♭3 仅推起 1/4 音处于大小三度之间，赋予纯正黑人蓝调粗粝感。' },
      { name: '德州 Shuffle 三连音律动', detail: '以约 2:1 的摇摆比例重击反拍，空弦开放把位快速勾弦如机枪连发。' },
      { name: '属九和弦与双音切分', detail: '高频运用 E9 / A9 扫弦和弦与双音推弦，单吉他撑满整个乐队声场。' },
    ],
    licks: [
      {
        id: 'srv-texas-shuffle',
        title: '德州 Shuffle 空弦行进与扫击切分',
        subtitle: 'E7 把位（降半音实响 E♭7）· 招牌开放把位律动',
        shapeRootId: 'E',
        scaleId: 'hybrid-blues',
        bpm: 118,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '0–4 品开放把位',
        theoryBreakdown:
          '前半小节在低音弦演绎经典德州布鲁斯行进（主音 → ♭3 微推 → 大三度 → 5 音 → ♭7 → 主音），后半小节以猛烈 Rake 扫击 2 弦 3 品（♭7），顺 ♭5 蓝音快速下行回归主音。',
        backingChords: [
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 4 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 6, fret: 0, annotation: '空弦重击' },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 6, fret: 3, articulation: 'bend', bendSemitones: 0.5, annotation: '♭3 微推' },
          { beat: 1.0, durationBeats: 0.67, stringNumber: 6, fret: 4, annotation: '大三度' },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 5, fret: 2 },
          { beat: 2.0, durationBeats: 0.67, stringNumber: 4, fret: 0 },
          { beat: 2.67, durationBeats: 0.33, stringNumber: 4, fret: 2, articulation: 'hammer' },
          { beat: 3.0, durationBeats: 0.33, stringNumber: 3, fret: 0 },
          { beat: 3.33, durationBeats: 0.67, stringNumber: 3, fret: 1, articulation: 'hammer', annotation: '♭3→3 撞击' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 2, fret: 3, articulation: 'rake', annotation: 'SRV 扫击 Rake' },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 1, fret: 0 },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 2, fret: 3 },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 2, fret: 0, articulation: 'pull' },
          { beat: 6.0, durationBeats: 0.67, stringNumber: 3, fret: 3, annotation: '♭5 蓝音' },
          { beat: 6.67, durationBeats: 0.33, stringNumber: 3, fret: 2, articulation: 'pull' },
          { beat: 7.0, durationBeats: 0.33, stringNumber: 3, fret: 0, articulation: 'bend', bendSemitones: 0.5 },
          { beat: 7.33, durationBeats: 0.67, stringNumber: 4, fret: 2, vibrato: 'rock', annotation: '主音收束' },
        ],
      },
      {
        id: 'srv-scuttle-triplets',
        title: '高速三连音空弦拉弦瀑布',
        subtitle: 'E 布鲁斯开放把位 · 德州机关枪式连复段',
        shapeRootId: 'E',
        scaleId: 'minor-blues',
        bpm: 122,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '0–4 品开放把位',
        theoryBreakdown:
          '利用空弦勾弦（Pull-off）极大化演奏速度与颗粒感：3 弦滑入五音，经由高音空弦与 1 弦 3 品快速折返，随后连续穿过两个八度的 ♭5 蓝音（3 弦 3 品与 5 弦 1 品）直砸 6 弦空弦主音。',
        backingChords: [
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.33, stringNumber: 3, fret: 4, articulation: 'slide-in', slideFromSemitones: -2, annotation: '滑入五音' },
          { beat: 0.33, durationBeats: 0.33, stringNumber: 2, fret: 3 },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 1, fret: 0 },
          { beat: 1.0, durationBeats: 0.33, stringNumber: 1, fret: 3, articulation: 'hammer' },
          { beat: 1.33, durationBeats: 0.33, stringNumber: 1, fret: 0, articulation: 'pull' },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 2, fret: 3 },
          { beat: 2.0, durationBeats: 0.33, stringNumber: 2, fret: 0, articulation: 'pull' },
          { beat: 2.33, durationBeats: 0.33, stringNumber: 3, fret: 3, annotation: '高音 ♭5' },
          { beat: 2.67, durationBeats: 0.33, stringNumber: 3, fret: 2, articulation: 'pull' },
          { beat: 3.0, durationBeats: 0.33, stringNumber: 3, fret: 0, articulation: 'pull' },
          { beat: 3.33, durationBeats: 0.33, stringNumber: 4, fret: 2 },
          { beat: 3.67, durationBeats: 0.33, stringNumber: 4, fret: 0, articulation: 'pull' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 5, fret: 2 },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 5, fret: 1, articulation: 'pull', annotation: '低音 ♭5' },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 5, fret: 0, articulation: 'pull' },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 6, fret: 3, articulation: 'bend', bendSemitones: 0.5 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 6, fret: 0, annotation: '低音主音炸裂' },
        ],
      },
      {
        id: 'srv-texas-flood-slow',
        title: '慢布鲁斯 12/8 狂暴推弦与灵魂回落',
        subtitle: 'G7 布鲁斯把位（降半音实响 G♭7）· 3–6 品厚重张力',
        shapeRootId: 'G',
        scaleId: 'minor-blues',
        bpm: 66,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '3–6 品 (Box 1)',
        theoryBreakdown:
          '慢布鲁斯最考验推弦音准与控制力：起手在 3 弦 5 品直接全音推至五音，再于 2 弦 6 品全音推至主音施以宽厚颤音，回落时用 ♭5 蓝音与 ♭3 四分之一微推渲染浓郁德州忧郁情绪。',
        backingChords: [
          { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 0, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 7, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 1.0, stringNumber: 3, fret: 5, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '全音推→5音' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 2, fret: 3 },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 1, fret: 3 },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 6, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '2弦全音推→主音' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 6 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 3, articulation: 'pull' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 3, fret: 6, annotation: '♭5 蓝音' },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 3, fret: 5, articulation: 'pull' },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 3, fret: 3, articulation: 'bend', bendSemitones: 0.5, annotation: '♭3 蓝调微推' },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 4, fret: 5 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 4, fret: 5, vibrato: 'rock', annotation: '主音深沉延音' },
        ],
      },
      {
        id: 'srv-double-stop-turnaround',
        title: 'Box 1 重击扫弦与大三度终结句',
        subtitle: 'A7 布鲁斯把位（降半音实响 A♭7）· 5–8 品实战回环',
        shapeRootId: 'A',
        scaleId: 'hybrid-blues',
        bpm: 106,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '5–8 品 (Box 1)',
        theoryBreakdown:
          '经典 5 品把位 SRV 实战句：3 弦推弦接 1 弦 5 品强劲 Rake 扫击，中段先走小调蓝音（♭5→4→♭3），再于瞬间锤入 3 弦 6 品大三度（C♯），一举照亮 A7 属七和弦！',
        backingChords: [
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 7, articulation: 'bend', bendSemitones: 2, annotation: '全音推→5音' },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 2, fret: 5 },
          { beat: 1.0, durationBeats: 0.67, stringNumber: 1, fret: 5, articulation: 'rake', annotation: '重击 Rake' },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 2, fret: 8 },
          { beat: 2.0, durationBeats: 0.67, stringNumber: 2, fret: 5, articulation: 'pull' },
          { beat: 2.67, durationBeats: 0.33, stringNumber: 3, fret: 8, annotation: '♭5 蓝音' },
          { beat: 3.0, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'pull' },
          { beat: 3.33, durationBeats: 0.33, stringNumber: 3, fret: 5 },
          { beat: 3.67, durationBeats: 0.33, stringNumber: 3, fret: 6, articulation: 'hammer', annotation: '锤入大三度' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 4, fret: 7 },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 4, fret: 5, articulation: 'pull' },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 3, fret: 6, articulation: 'slide-in', slideFromSemitones: -1 },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 2, fret: 5 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 5, vibrato: 'rock', annotation: '主音收束' },
        ],
      },
    ],
  },
  {
    id: 'bb-king',
    name: 'B.B. King',
    chineseTitle: '现代布鲁斯之王 · Lucille 歌者',
    eraTag: 'Urban Blues · The B.B. Box · Standard E',
    defaultTuningId: 'standard',
    defaultToneId: 'clean',
    signatureGear: 'Gibson ES-335 "Lucille"（无 F 孔）+ 温暖晶体管/电子管清音',
    accentHex: '#D9A05B',
    philosophy:
      '“绝不浪费任何一个音符。”用极具辨识度的 B.B. Box 把位、如人声呼吸般的呼应分句（Call & Response）和高速轻灵的蝴蝶颤音，让单音比千军万马更具穿透力。',
    coreScales: [
      { scaleId: 'major-pentatonic', label: '大调五声音阶 (B.B. Box 核心)', reason: '以 2 弦主音为食指锚点，主打大六度、大九度与大三度甜美落音' },
      { scaleId: 'hybrid-blues', label: '大小调混合布鲁斯', reason: '在 I7 用大调五声，切入 IV7 瞬间以小三度/♭7 音精准过渡' },
      { scaleId: 'minor-blues', label: '小调布鲁斯音阶', reason: 'The Thrill Is Gone 风格小调布鲁斯的哀伤呼应语汇' },
    ],
    signatureTechniques: [
      { name: '纯正 B.B. Box 几何结构', detail: 'A 调中食指锚定 2 弦 10 品（主音 A），G 弦 9/11 品（5/6 音），B 弦 10/12 品（1/9 音），高 E 弦 9/10/12 品（3/4/5 音）。' },
      { name: '蝴蝶颤音 (Butterfly Vibrato)', detail: '虎口离开琴颈，仅以食指指尖为支点快速高频抖动整个左手掌，频率约 7Hz，晶莹灵动。' },
      { name: '呼应式分句 (Call & Response)', detail: '像人声歌唱一样留白，先抛出 3–4 个音的“问句”，停顿呼吸后再以干净利落的单音“作答”。' },
      { name: '精准大三度/大六度推弦', detail: '用 2 弦 12 品（9 音）半音推向小三度或全音推向大三度，随和弦级数自由调控甜度与苦度。' },
    ],
    licks: [
      {
        id: 'bb-box-stinger',
        title: 'B.B. Box 黄金起手式 (The B.B. Stinger)',
        subtitle: 'A7 大调布鲁斯 · 2 弦 10 品锚点 + 蝴蝶颤音',
        shapeRootId: 'A',
        scaleId: 'major-pentatonic',
        bpm: 84,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '9–12 品 (纯正 B.B. Box)',
        theoryBreakdown:
          'B.B. King 最具标志性的开场宣言：3 弦 9 品（E）滑至 11 品大六度（F♯），直落 2 弦 10 品主音（A）并施展高频蝴蝶颤音；随后 2 弦 12 品（B/9 音）全音推至大三度（C♯），精准落回主音。',
        backingChords: [
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: -2, annotation: '甜美大六度' },
          { beat: 1.0, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '锚点主音+蝴蝶颤音' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '全音推→大三度' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 1, fret: 10, annotation: '四音过渡' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 11 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '主音收尾' },
        ],
      },
      {
        id: 'bb-major-minor-switch',
        title: '大小调五声无缝切换：I7 → IV7 和声导音',
        subtitle: 'A7 → D7 · 同一把位精准捕捉大三度与小七度变色',
        shapeRootId: 'A',
        scaleId: 'hybrid-blues',
        bpm: 80,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '9–12 品 (B.B. Box)',
        theoryBreakdown:
          '大师级和声意识示范：前 4 拍在 A7 上用 1 弦 9 品（C♯，A7 大三度）展现大调甜美感；第 5 拍和弦转为 D7 的刹那，将 2 弦 12 品（B）仅推半音至 C（既是 A 的小三度，又是 D7 的核心特征小七音！），瞬间完成色彩魔术。',
        backingChords: [
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 4 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 4 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 11 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 1.0, durationBeats: 1.0, stringNumber: 1, fret: 9, vibrato: 'butterfly', annotation: 'A7 大三度 C♯' },
          { beat: 2.0, durationBeats: 0.5, stringNumber: 2, fret: 12 },
          { beat: 2.5, durationBeats: 1.5, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '留白呼吸' },
          { beat: 4.0, durationBeats: 1.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 1, vibrato: 'butterfly', annotation: '半音推→C (D7的♭7!)' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 12, annotation: '♭7 蓝调回味' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '回归主音 A' },
        ],
      },
      {
        id: 'bb-thrill-minor-blues',
        title: '小调布鲁斯人声呼应乐句',
        subtitle: 'Bm 小调布鲁斯 · 经典 i7 - iv7 - ♭VI7 - V7 进行',
        shapeRootId: 'B',
        scaleId: 'minor-blues',
        bpm: 84,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '7–10 品 (Box 1)',
        theoryBreakdown:
          '致敬 The Thrill Is Gone 经典的 B 小调布鲁斯：前半句克制收束在五音（F♯）发问，随后 2 弦 10 品全音推至主音 B，后半句自高音小三度优雅倾泻，经由 3 弦半音推放蓝音稳稳落在 4 弦 9 品主音。',
        backingChords: [
          { rootPcStandard: 11, quality: 'min7', roman: 'i7', beats: 2 },
          { rootPcStandard: 4, quality: 'min7', roman: 'iv7', beats: 2 },
          { rootPcStandard: 7, quality: 'dom7', roman: '♭VI7', beats: 2 },
          { rootPcStandard: 6, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 7 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 1.5, stringNumber: 2, fret: 7, vibrato: 'butterfly', annotation: '问句停五音' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '推弦至主音 B' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 1, fret: 10, annotation: '高音答句' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 1, fret: 7, articulation: 'pull' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 7, articulation: 'pull' },
          { beat: 6.0, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'bend-release', bendSemitones: 1, annotation: '蓝音半音推放' },
          { beat: 6.5, durationBeats: 1.5, stringNumber: 4, fret: 9, vibrato: 'butterfly', annotation: '沉稳主音收尾' },
        ],
      },
      {
        id: 'bb-high-climax-bend',
        title: '高把位 1.5 音大推弦高潮宣言',
        subtitle: 'A7 B.B. Box 延伸高区 · 10–14 品穿透力极值',
        shapeRootId: 'A',
        scaleId: 'major-pentatonic',
        bpm: 88,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '10–14 品',
        theoryBreakdown:
          'B.B. King 现场最令人起鸡皮疙瘩的瞬间：先在 1 弦 12 品全音推至大六度（F♯），短暂回落蓄力后，直接冲至 1 弦 14 品大幅推起一小三度（1.5 音 / 3 半音）直达高音 A5，极具人声呐喊张力。',
        backingChords: [
          { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 1.5, stringNumber: 1, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'butterfly', annotation: '全音推→大六度' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
          { beat: 2.0, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'pull' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 2, fret: 12 },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '蓄力呼吸' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
          { beat: 4.5, durationBeats: 1.0, stringNumber: 1, fret: 14, articulation: 'bend', bendSemitones: 3, vibrato: 'butterfly', annotation: '1.5音大推→高音主音!' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 12 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 10, vibrato: 'butterfly', annotation: '落回主音锚点' },
        ],
      },
    ],
  },
  {
    id: 'gary-moore',
    name: 'Gary Moore',
    chineseTitle: '蓝调摇滚旋律与爆发力大师',
    eraTag: 'Melodic Blues Rock · Singing Sustain · Standard E',
    defaultTuningId: 'standard',
    defaultToneId: 'blues-sustain',
    signatureGear: '1959 Gibson Les Paul "Greeny" + Marshall Guv\'nor / JTM45',
    accentHex: '#B86B5E',
    philosophy:
      '将古典音乐般的深情长音歌唱性与金属级爆发速度融为一体：在自然小调五度下行和声中紧咬每个和弦的三音与九音，配合宽阔如提琴般的颤音，静如泣诉、动如雷霆。',
    coreScales: [
      { scaleId: 'aeolian', label: '自然小调 (爱奥利亚)', reason: 'Still Got the Blues 与 Parisian Walkways 史诗泣诉旋律的灵魂音阶' },
      { scaleId: 'minor-pentatonic', label: '小调五声音阶', reason: '高速三连音与六连音爆发速弹串的核心通道' },
      { scaleId: 'dorian', label: '多利亚调式 (大六度)', reason: '重型蓝调摇滚中针对 i7 - IV7 进行的高级大六度色彩' },
      { scaleId: 'harmonic-minor', label: '和声小调 (V7 导音)', reason: '在小调五度下行终止（iiø7 → V7 → i）处制造撕心裂肺的导音解决' },
    ],
    signatureTechniques: [
      { name: '宽阔歌唱性颤音 (Wide Singing Vibrato)', detail: '饱满延音配合大幅度慢速均匀颤音（约 5Hz，±30 音分），单音如歌剧咏叹调。' },
      { name: '精准追踪和弦三音/九音', detail: '在小调五度圈进行（Dm7→G7→Cmaj7→Fmaj7→Bm7b5→E7→Am）中每小节落音直击内音。' },
      { name: '三连音爆发速弹串 (Blistering Bursts)', detail: '慢速抒情长音之后陡然切入十六分三连音勾击弦瀑布，形成极端动态反差。' },
      { name: '半音泣诉推弦 (Minor-3rd / b6 Half Bend)', detail: '对自然小调中 E→F（5→♭6）的半音推弦控制炉火纯青，悲怆感直击心脏。' },
    ],
    licks: [
      {
        id: 'gm-still-got-cry',
        title: '小调五度下行泣诉长音',
        subtitle: 'A 自然小调 · 致敬 Still Got the Blues 核心和声内音落点',
        shapeRootId: 'A',
        scaleId: 'aeolian',
        bpm: 72,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '5–8 品 (Am 自然小调)',
        theoryBreakdown:
          '堪称摇滚乐史上最动人的和弦内音示范：第 1 小节 Dm7 时，2 弦 5 品（E）半音推至 F（恰好是 Dm7 的小三度！）；经 G7 过渡后全音推至 A 并温柔落回 2 弦 5 品 E（恰好是 Cmaj7 的大三度！）。',
        backingChords: [
          { rootPcStandard: 2, quality: 'min7', roman: 'iv7', beats: 2 },
          { rootPcStandard: 7, quality: 'dom7', roman: '♭VII7', beats: 2 },
          { rootPcStandard: 0, quality: 'maj7', roman: '♭IIImaj7', beats: 2 },
          { rootPcStandard: 5, quality: 'maj7', roman: '♭VImaj7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 5 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 2.0, stringNumber: 2, fret: 5, articulation: 'bend', bendSemitones: 1, vibrato: 'wide', annotation: '半音推→F (Dm7小三度!)' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 5 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 3, fret: 7 },
          { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '全音推→A 歌唱颤音' },
          { beat: 6.0, durationBeats: 0.5, stringNumber: 2, fret: 8 },
          { beat: 6.5, durationBeats: 1.5, stringNumber: 2, fret: 5, vibrato: 'wide', annotation: '落E (Cmaj7大三度!)' },
        ],
      },
      {
        id: 'gm-parisian-cadence',
        title: '巴黎步道式小调终止与导音解决',
        subtitle: 'Am 和声小调 · iiø7 → V7 → i 史诗收束',
        shapeRootId: 'A',
        scaleId: 'harmonic-minor',
        bpm: 70,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '8–12 品',
        theoryBreakdown:
          '针对小调最富悲剧感的 iiø7（Bm7♭5）→ V7（E7）→ i（Am）进行：先稳住 A 与 B 勾勒半减七色彩，当 E7 降临时直接滑入 2 弦 9 品 G♯（E7 大三度 / Am 和声小调导音），随后于高音区全音推至 E5 再落回小三度 C5 收尾。',
        backingChords: [
          { rootPcStandard: 11, quality: 'm7b5', roman: 'iiø7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 2 },
          { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 4 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'wide', annotation: 'Bm7♭5 七音 A' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 1, fret: 10 },
          { beat: 2.0, durationBeats: 1.5, stringNumber: 2, fret: 9, articulation: 'slide-in', slideFromSemitones: -1, vibrato: 'wide', annotation: 'E7 导音 G♯!' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'hammer' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer' },
          { beat: 4.5, durationBeats: 1.5, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高潮推→E5' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 8, vibrato: 'wide', annotation: 'Am 小三度余韵' },
        ],
      },
      {
        id: 'gm-blistering-burst',
        title: '高速三连音勾击弦爆发连复段',
        subtitle: 'A 自然小调与五声融合 · 静动极端反差训练',
        shapeRootId: 'A',
        scaleId: 'aeolian',
        bpm: 106,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '5–10 品',
        theoryBreakdown:
          'Gary Moore 标志性的能量爆发方式：前 4 拍在 1、2 弦以 3NPS 自然小调快速三连音下行勾弦（8-7-5 / 8-6-5），顺势切入五声收口，后半小节立即反冲高把位以两连发全音推弦推向顶点。',
        backingChords: [
          { rootPcStandard: 9, quality: 'min7', roman: 'i7', beats: 2 },
          { rootPcStandard: 2, quality: 'min7', roman: 'iv7', beats: 2 },
          { rootPcStandard: 4, quality: 'min7', roman: 'v7', beats: 2 },
          { rootPcStandard: 9, quality: 'min7', roman: 'i7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.33, stringNumber: 1, fret: 8, annotation: '高速三连音起手' },
          { beat: 0.33, durationBeats: 0.33, stringNumber: 1, fret: 7, articulation: 'pull' },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 1, fret: 5, articulation: 'pull' },
          { beat: 1.0, durationBeats: 0.33, stringNumber: 2, fret: 8 },
          { beat: 1.33, durationBeats: 0.33, stringNumber: 2, fret: 6, articulation: 'pull' },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 2, fret: 5, articulation: 'pull' },
          { beat: 2.0, durationBeats: 0.33, stringNumber: 1, fret: 5 },
          { beat: 2.33, durationBeats: 0.33, stringNumber: 2, fret: 8 },
          { beat: 2.67, durationBeats: 0.33, stringNumber: 2, fret: 5, articulation: 'pull' },
          { beat: 3.0, durationBeats: 0.33, stringNumber: 3, fret: 7 },
          { beat: 3.33, durationBeats: 0.33, stringNumber: 3, fret: 5, articulation: 'pull' },
          { beat: 3.67, durationBeats: 0.33, stringNumber: 4, fret: 7 },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 3, fret: 5 },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'hammer' },
          { beat: 5.0, durationBeats: 1.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推弦蓄势' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '高音长延音爆发' },
        ],
      },
      {
        id: 'gm-dorian-blues-rock',
        title: '多利亚大六度蓝调摇滚高潮句',
        subtitle: 'A 多利亚调式 · 精准针对 Am7 → D7 进行',
        shapeRootId: 'A',
        scaleId: 'dorian',
        bpm: 94,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '5–8 品 (A Dorian)',
        theoryBreakdown:
          '当进行进入 Am7 → D7（i7 → IV7）时，自然小调的 F 会与 D7 的大三度 F♯ 冲突；此时切入 A 多利亚调式，将 2 弦 7 品大六度 F♯ 唱成亮点长音，高音再补上九音 B 与四音推弦，现代感与力量感兼备。',
        backingChords: [
          { rootPcStandard: 9, quality: 'min7', roman: 'i7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 9, quality: 'min7', roman: 'i7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 4, fret: 7 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 5 },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'hammer' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 5 },
          { beat: 2.0, durationBeats: 1.5, stringNumber: 2, fret: 7, vibrato: 'wide', annotation: '多利亚大六度 F♯!' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 8, articulation: 'hammer' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 1, fret: 5 },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 1, fret: 7, articulation: 'hammer', annotation: '大九度色彩' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 1, fret: 8, articulation: 'hammer' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 7, articulation: 'pull' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '全音推→D5 收束' },
        ],
      },
    ],
  },
  {
    id: 'jimi-hendrix',
    name: 'Jimi Hendrix',
    chineseTitle: '迷幻电吉他革命与律动双音之神',
    eraTag: 'Psychedelic Rock · R&B Double-Stops · E♭ Standard',
    defaultTuningId: 'eb-standard',
    defaultToneId: 'fuzz-vintage',
    signatureGear: 'Fender Stratocaster + Fuzz Face + Uni-Vibe + Marshall Plexi（降半音 E♭）',
    accentHex: '#9C7AD6',
    philosophy:
      '打破节奏吉他与主音吉他的边界：用大拇指扣按低音根音释放其余手指，在 CAGED 和弦把位中编织细腻的 R&B 装饰双音，并在法兹饱和失真下以同度推弦与属七升九和弦释放狂野能量。',
    coreScales: [
      { scaleId: 'minor-pentatonic', label: '小调五声音阶', reason: '横跨全指板的滑音双音与同度推弦核心框架' },
      { scaleId: 'major-pentatonic', label: '大调五声音阶 (CAGED 装饰)', reason: 'Little Wing / Wind Cries Mary 式温润 R&B 和弦装饰音灵魂' },
      { scaleId: 'hybrid-blues', label: '大小调混合布鲁斯', reason: '招牌 E7♯9（亨德里克斯和弦）同时碰撞大三度与小三度的理论根基' },
    ],
    signatureTechniques: [
      { name: 'CAGED 双音和弦装饰', detail: '围绕 E 型/A 型和弦内音，用大二度击勾弦（2→3、5→6）把伴奏弹成流动的旋律。' },
      { name: '亨德里克斯和弦 (7♯9)', detail: '同时包含大三度（3）与增九度（♯9=♭3），赋予硬摇滚极具辨识度的迷幻撕裂张力。' },
      { name: '同度推弦 (Unison Bend)', detail: '在相邻高弦按定目标音，低一弦同步全音推至完全相同音高，法兹下产生震撼拍频共鸣。' },
      { name: '大拇指扣弦释放手型', detail: '用左手拇指从琴颈上方扣住 6 弦根音，解放小指与无名指在 1–4 弦灵活滑音与推弦。' },
    ],
    licks: [
      {
        id: 'hendrix-little-wing-embellish',
        title: 'Little Wing 式流动性双音和弦装饰',
        subtitle: 'Em / G 大调五声把位（降半音实响 E♭m）· 7–12 品丝滑串联',
        shapeRootId: 'E',
        scaleId: 'minor-pentatonic',
        bpm: 72,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '7–12 品 (CAGED 装饰区)',
        theoryBreakdown:
          '致敬 Hendrix 抒情 R&B 节奏主音美学：5 弦滑入主音后顺着 4/3/2 弦逐个点亮 Em → G → Am 的和弦三音与根音，通过精准的击勾弦装饰音（G→A→G）与高把位滑音营造如流水般的和声叙事。',
        backingChords: [
          { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 2 },
          { rootPcStandard: 9, quality: 'min', roman: 'iv', beats: 2 },
          { rootPcStandard: 4, quality: 'min', roman: 'i', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 5, fret: 7, articulation: 'slide-in', slideFromSemitones: -2, annotation: '滑入 Em 根音' },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 4, fret: 9 },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 7 },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 8, vibrato: 'rock', annotation: '落 G 和弦根音' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'hammer' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 8, articulation: 'pull' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 3, fret: 7 },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'hammer' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 10, annotation: 'Am 根音' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'slide-in', slideFromSemitones: -2 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 12, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: '高音滑入飘逸收尾' },
        ],
      },
      {
        id: 'hendrix-purple-haze-sharp9',
        title: '属七升九 (7♯9) 迷幻法兹主音',
        subtitle: 'E7♯9 把位 · 大三度与增九度正面碰撞',
        shapeRootId: 'E',
        scaleId: 'hybrid-blues',
        bpm: 108,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '12–15 品',
        theoryBreakdown:
          '开篇直接拆解 E7♯9 琶音内核（E → G♯ 大三度 → D 小七度 → G 增九度微推），瞬间确立迷幻摇滚张力，后半段经由 3 弦 15 品 ♭5 蓝音倾泻回 14 品主音，在法兹失真中爆发力极强。',
        backingChords: [
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭III', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: 'IV', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 4, fret: 14 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 13, annotation: 'E7 大三度 G♯' },
          { beat: 1.0, durationBeats: 1.0, stringNumber: 2, fret: 15, articulation: 'rake', annotation: '扫击小七音' },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 1, fret: 15, articulation: 'bend', bendSemitones: 0.5, annotation: '♯9 尖锐微推!' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 1, fret: 12 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'pull' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 15, annotation: '♭5 蓝音' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 3, fret: 14, articulation: 'pull' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 12, articulation: 'pull' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 4, fret: 14, vibrato: 'rock', annotation: '法兹主音延音' },
        ],
      },
      {
        id: 'hendrix-unison-bend-fire',
        title: '招牌同度推弦与狂野五声连击',
        subtitle: 'Am 把位 · 3 弦推至 2 弦同度共鸣张力',
        shapeRootId: 'A',
        scaleId: 'minor-pentatonic',
        bpm: 116,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '5–8 品 (Box 1)',
        theoryBreakdown:
          '摇滚史上最具冲击力的推弦手法：3 弦 7 品全音推至 E4 后紧接 2 弦 5 品基准 E4，反复制造厚重拍频共鸣；紧接着在 1/2 弦高频下行勾弦后，于 2 弦 8 品再度全音推至 A4 锚定高潮。',
        backingChords: [
          { rootPcStandard: 9, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 5, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭VII', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'bend', bendSemitones: 2, annotation: '同度推→E4' },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 2, fret: 5, annotation: '基准 E4' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 7, articulation: 'bend', bendSemitones: 2 },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 5 },
          { beat: 2.0, durationBeats: 0.5, stringNumber: 1, fret: 8 },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 1, fret: 5, articulation: 'pull' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 8 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 5, articulation: 'pull' },
          { beat: 4.0, durationBeats: 1.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'rock', annotation: '推→高音主音' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 1, fret: 5 },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 5, articulation: 'bend', bendSemitones: 0.5 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 4, fret: 7, vibrato: 'rock', annotation: '强力主音收束' },
        ],
      },
      {
        id: 'hendrix-red-house-slow',
        title: 'Red House 慢布鲁斯迷幻泣诉句',
        subtitle: 'B7 慢板 12/8 摇摆（降半音实响 B♭7）· 7–10 品',
        shapeRootId: 'B',
        scaleId: 'hybrid-blues',
        bpm: 68,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '7–10 品 (Box 1)',
        theoryBreakdown:
          'Hendrix 证明自己是纯正蓝调大师的经典语汇：两次宽广全音推弦分别直达五音（F♯）与主音（B），中段穿插 ♭5 蓝音（F），收尾处用 3 弦 7→8 品精准锤入 B7 大三度（D♯）照亮主和弦。',
        backingChords: [
          { rootPcStandard: 11, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 11, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 6, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 9, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '宽广推→5音' },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 2, fret: 7 },
          { beat: 1.0, durationBeats: 0.67, stringNumber: 1, fret: 7 },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 2, fret: 10 },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→主音 B4' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 7 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 3, fret: 10, annotation: '♭5 蓝音' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 3, fret: 9, articulation: 'pull' },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'pull' },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 3, fret: 8, articulation: 'hammer', annotation: '大三度 D♯ 解决' },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 4, fret: 9 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 4, fret: 9, vibrato: 'wide', annotation: '深沉主音收束' },
        ],
      },
    ],
  },
  {
    id: 'eric-clapton',
    name: 'Eric Clapton',
    chineseTitle: '“Slowhand” 英伦蓝调摇滚宗师',
    eraTag: 'British Blues Rock · Woman Tone · Standard E',
    defaultTuningId: 'standard',
    defaultToneId: 'glassy-neck',
    signatureGear: 'Gibson Les Paul / Fender Stratocaster + Marshall Bluesbreaker',
    accentHex: '#C59A5B',
    philosophy:
      '将芝加哥电布鲁斯大师的精髓带入现代摇滚殿堂：极其克制而富有逻辑的分句结构、如丝绒般温润的慢速手腕颤音，以及在大小调五声之间教科书般的优雅切换。',
    coreScales: [
      { scaleId: 'minor-blues', label: '小调布鲁斯音阶', reason: 'Cream 时期饱满厚重的英伦蓝调摇滚即兴根基' },
      { scaleId: 'hybrid-blues', label: '大小调混合布鲁斯', reason: 'Crossroads 标志性大六度/大三度与小调蓝音自由交织' },
      { scaleId: 'aeolian', label: '自然小调 (Layla 风格)', reason: '高把位抒情泣诉推弦与史诗主旋律构建' },
    ],
    signatureTechniques: [
      { name: 'Slowhand 慢速手腕颤音', detail: '不急躁的宽缓手腕转动颤音，赋予每个长音极佳的呼吸感与声乐质感。' },
      { name: 'Woman Tone 温润推弦', detail: '降下音色钮突出温暖中频，在 3 弦全音推弦后平滑回落，音色如大提琴般圆润。' },
      { name: '大小三度精准过渡', detail: '先用小三度勾起忧郁，再轻巧锤入大三度或大六度，完美贴合属七布鲁斯进行。' },
      { name: '经典布鲁斯收尾句 (Turnaround)', detail: '利用低音半音经过音（♭5 → 5）干脆利落地切入第 12 小节属七 V7 和弦。' },
    ],
    licks: [
      {
        id: 'clapton-slowhand-woman',
        title: 'Cream 时期“Woman Tone”抒情慢推',
        subtitle: 'A7 布鲁斯 · 5–8 品经典英伦蓝调起手式',
        shapeRootId: 'A',
        scaleId: 'minor-blues',
        bpm: 86,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '5–8 品 (Box 1)',
        theoryBreakdown:
          'Clapton 最具代表性的乐句架构：起手慢推 3 弦 7 品至五音并充分舒展颤音，接高音主音推弦形成呼应，回落经 ♭5 蓝音后用 3 弦 6 品大三度（C♯）优雅收尾于主音 A。',
        backingChords: [
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 3, fret: 7, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 1.5, stringNumber: 3, fret: 7, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: 'Slowhand 慢推' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 2, fret: 5 },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 8, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推至主音 A4' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 2, fret: 5 },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 3, fret: 8, annotation: '♭5 蓝音' },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 3, fret: 7, articulation: 'pull' },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 3, fret: 5, articulation: 'pull' },
          { beat: 6.0, durationBeats: 0.5, stringNumber: 3, fret: 6, articulation: 'hammer', annotation: '大三度 C♯' },
          { beat: 6.5, durationBeats: 1.5, stringNumber: 4, fret: 7, vibrato: 'rock', annotation: '主音收束' },
        ],
      },
      {
        id: 'clapton-crossroads-hybrid',
        title: 'Crossroads 式大小调混合摇摆连复',
        subtitle: 'A7 混合布鲁斯 · 大六度与小三度同把位交错',
        shapeRootId: 'A',
        scaleId: 'hybrid-blues',
        bpm: 118,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '5–8 品 (大/小混合)',
        theoryBreakdown:
          '前半句从 4 弦向上穿越大三度（3 弦 6 品 C♯）与大六度（2 弦 7 品 F♯），展现轻快明朗的大调布鲁斯律动；第 5 拍瞬间在 1 弦 8 品以小三度微推反杀切回小调布鲁斯，张弛有度。',
        backingChords: [
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 2, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 4, fret: 5 },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 4, fret: 7, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 0.67, stringNumber: 3, fret: 5 },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 3, fret: 6, articulation: 'hammer', annotation: '切大三度' },
          { beat: 2.0, durationBeats: 0.67, stringNumber: 2, fret: 5 },
          { beat: 2.67, durationBeats: 0.33, stringNumber: 2, fret: 7, articulation: 'slide-in', slideFromSemitones: -2, annotation: '大六度 F♯' },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 1, fret: 5, vibrato: 'rock' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 1, fret: 8, articulation: 'bend', bendSemitones: 0.5, annotation: '小三度反杀' },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 1, fret: 5 },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 2, fret: 8 },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 2, fret: 5, articulation: 'pull' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 7, articulation: 'bend-release', bendSemitones: 2, vibrato: 'rock', annotation: '全音推放收束' },
        ],
      },
      {
        id: 'clapton-layla-minor-soar',
        title: 'Layla 式 D 小调高把位炙热独奏',
        subtitle: 'Dm 小调五声 · 10–13 品史诗摇滚推进',
        shapeRootId: 'D',
        scaleId: 'minor-pentatonic',
        bpm: 112,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '10–13 品 (Box 1)',
        theoryBreakdown:
          '在经典的 Dm → B♭ → C → Dm 史诗摇滚进行上，以 1 弦急速击勾弦切入 2 弦 13 品炽热全音推弦直抵 D5，回落后以 3 弦 12 品再度全音推至五音 A4 锁住情感高潮。',
        backingChords: [
          { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 10, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 0, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 2, quality: 'min', roman: 'i', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 1, fret: 13, articulation: 'hammer' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 1, fret: 10, articulation: 'pull' },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 13, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '炽热推→D5' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 2, fret: 13 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 10, articulation: 'pull' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 3, fret: 12 },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 3, fret: 10, articulation: 'pull' },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 4, fret: 12 },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 10 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→五音收束' },
        ],
      },
      {
        id: 'clapton-turnaround-classic',
        title: '经典开放把位布鲁斯 Turnaround',
        subtitle: 'E7 开放把位 · 精准落入第 12 小节属七 V7',
        shapeRootId: 'E',
        scaleId: 'hybrid-blues',
        bpm: 96,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '0–4 品开放把位',
        theoryBreakdown:
          '每位布鲁斯乐手必背的收尾逻辑：高音空弦呼应 3 弦滑音进入，随后在 3 弦穿过 ♭5 → 4 → ♭3 → 大三度 G♯，最终于 5 弦 2→1→2 品稳稳锁住 B7（V7）根音，完美触发下一轮 12 小节循环。',
        backingChords: [
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 9, quality: 'dom7', roman: 'IV7', beats: 2 },
          { rootPcStandard: 4, quality: 'dom7', roman: 'I7', beats: 2 },
          { rootPcStandard: 11, quality: 'dom7', roman: 'V7', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 1, fret: 0 },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 3, fret: 4, articulation: 'slide-in', slideFromSemitones: -2 },
          { beat: 1.0, durationBeats: 0.67, stringNumber: 2, fret: 3 },
          { beat: 1.67, durationBeats: 0.33, stringNumber: 1, fret: 0 },
          { beat: 2.0, durationBeats: 0.67, stringNumber: 3, fret: 3, annotation: '♭5 蓝音' },
          { beat: 2.67, durationBeats: 0.33, stringNumber: 3, fret: 2, articulation: 'pull' },
          { beat: 3.0, durationBeats: 0.67, stringNumber: 3, fret: 0, articulation: 'pull' },
          { beat: 3.67, durationBeats: 0.33, stringNumber: 3, fret: 1, articulation: 'hammer', annotation: '锤入 G♯' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 4, fret: 2 },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 4, fret: 0, articulation: 'pull' },
          { beat: 5.0, durationBeats: 0.67, stringNumber: 5, fret: 2, annotation: '切入 V7 根音' },
          { beat: 5.67, durationBeats: 0.33, stringNumber: 5, fret: 1 },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 5, fret: 2, vibrato: 'rock', annotation: 'B7 属七定格' },
        ],
      },
    ],
  },
  {
    id: 'john-mayer',
    name: 'John Mayer',
    chineseTitle: '现代灵魂布鲁斯与琴颈律动大师',
    eraTag: 'Modern Blues · Soul R&B · Standard E',
    defaultTuningId: 'standard',
    defaultToneId: 'glassy-neck',
    signatureGear: 'Stratocaster / Silver Sky（琴颈拾音器）+ Two-Rock / Dumble 风格清音',
    accentHex: '#6CA0C8',
    philosophy:
      '完美继承 Hendrix 的和弦装饰美学与 SRV 的律动内核，并融入当代 R&B / Soul 的极致触弦动态：善用清澈玻璃感琴颈拾音器、大调五声温润留白与精准的 CAGED 切分律动。',
    coreScales: [
      { scaleId: 'major-pentatonic', label: '大调五声音阶 (Gravity / R&B)', reason: '大六度与大九度如人声叹息般的现代灵魂乐色彩' },
      { scaleId: 'minor-pentatonic', label: '小调五声音阶 (Slow Dancing)', reason: 'C♯m / F♯m 极简高质感抒情推弦与切分律动' },
      { scaleId: 'aeolian', label: '自然小调与关系大调互换', reason: '在 i - ♭VI - ♭III 进行中自如切换忧郁与明澈' },
    ],
    signatureTechniques: [
      { name: '极简留白与人声动态', detail: '用极轻与极重的触弦落差塑造呼吸感，避免无意义堆砌音符。' },
      { name: '玻璃感大六度/九度慢推', detail: '在大调五声中把 5 音推至 6 音（如 D→E），情绪既甜美又带淡淡惆怅。' },
      { name: '现代 R&B 装饰滑音', detail: '借鉴 Hendrix 但在四分/八分切分上更加精致干净，常用于主歌与过门。' },
      { name: '干脆放克布鲁斯切分', detail: '通过左手适时离弦消音制造紧凑的 Groove 律动感（Vultures 风格）。' },
    ],
    licks: [
      {
        id: 'mayer-slow-dancing-cry',
        title: 'Slow Dancing 式 C♯m 抒情慢推与光影转换',
        subtitle: 'C♯m → A → E 进行 · 9–12 品玻璃感触弦',
        shapeRootId: 'C#',
        scaleId: 'minor-pentatonic',
        bpm: 68,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '9–12 品 (Box 1)',
        theoryBreakdown:
          '在经典的 C♯m → A → E 进行中，前半句以 3 弦 11 品丝滑全音推至 G♯ 营造深情氛围，后半句在和弦转入关系大调 E 的瞬间上移高弦点亮 G♯、B 与 C♯（E 的大三度、五度与大六度），光影切换极其迷人。',
        backingChords: [
          { rootPcStandard: 1, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 4, quality: 'maj', roman: '♭III', beats: 4 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 11, articulation: 'slide-in', slideFromSemitones: -2 },
          { beat: 1.0, durationBeats: 1.5, stringNumber: 3, fret: 11, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '丝滑慢推→G♯' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 4, fret: 11, vibrato: 'rock', annotation: '落 C♯ 主音' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 2, fret: 9, annotation: 'E 大调明亮区' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer' },
          { beat: 5.0, durationBeats: 1.0, stringNumber: 1, fret: 9, vibrato: 'wide', annotation: 'E 的大六度' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '温柔推→C♯5' },
        ],
      },
      {
        id: 'mayer-gravity-soul',
        title: 'Gravity 式 G 大调五声人声叹息',
        subtitle: 'G → C 慢摇摆灵魂进行 · 12–15 品高把位抒情',
        shapeRootId: 'G',
        scaleId: 'major-pentatonic',
        bpm: 66,
        totalBeats: 8,
        feel: 'shuffle',
        positionLabel: '12–15 品 (G 大调五声)',
        theoryBreakdown:
          '教科书级的大调五声歌唱范例：前小节在 G 和弦上稳住大三度 B4 留白，进入 C（IV 级）和弦时用 2 弦 15 品全音推至 E5（恰好是 C 的大三度！）再温柔回落 2 弦 13 品 C5（C 的根音），每颗音都踩在和声甜点上。',
        backingChords: [
          { rootPcStandard: 7, quality: 'maj', roman: 'I', beats: 4 },
          { rootPcStandard: 0, quality: 'maj', roman: 'IV', beats: 4 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.67, stringNumber: 3, fret: 12 },
          { beat: 0.67, durationBeats: 0.33, stringNumber: 3, fret: 14, articulation: 'hammer' },
          { beat: 1.0, durationBeats: 1.5, stringNumber: 2, fret: 12, vibrato: 'wide', annotation: 'G 大三度呼吸' },
          { beat: 2.5, durationBeats: 0.5, stringNumber: 2, fret: 15 },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 15, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→E5 (C的三音!)' },
          { beat: 4.0, durationBeats: 0.67, stringNumber: 2, fret: 13, annotation: '落 C5 (IV根音!)' },
          { beat: 4.67, durationBeats: 0.33, stringNumber: 2, fret: 12, articulation: 'pull' },
          { beat: 5.0, durationBeats: 1.0, stringNumber: 3, fret: 14, articulation: 'slide-in', slideFromSemitones: -2, annotation: '大九度叹息' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 12, vibrato: 'wide', annotation: '回归主音 G' },
        ],
      },
      {
        id: 'mayer-hendrix-rnb',
        title: '现代 R&B 装饰滑音与击勾律动',
        subtitle: 'E 大调五声 · I - vi - IV - V 精致吉他编配',
        shapeRootId: 'E',
        scaleId: 'major-pentatonic',
        bpm: 92,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '9–12 品 (A 型 CAGED 框)',
        theoryBreakdown:
          '将 John Mayer 最受欢迎的流行灵魂伴奏手法浓缩于 9–12 品 A 型框架内：5 弦滑入大三度 G♯ 启动，围绕大九度 F♯、大六度 C♯ 与五音 B 精准穿插击勾音，清晰勾勒 E → C♯m → A → B 的和弦轮廓。',
        backingChords: [
          { rootPcStandard: 4, quality: 'maj', roman: 'I', beats: 2 },
          { rootPcStandard: 1, quality: 'min', roman: 'vi', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: 'IV', beats: 2 },
          { rootPcStandard: 11, quality: 'maj', roman: 'V', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 5, fret: 11, articulation: 'slide-in', slideFromSemitones: -2, annotation: '滑入大三度' },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 4, fret: 9 },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 4, fret: 11, articulation: 'hammer' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 3, fret: 9 },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 3, fret: 11, articulation: 'hammer', vibrato: 'rock', annotation: '大九度 F♯' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 3, fret: 9, articulation: 'pull' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 4, fret: 11, annotation: 'C♯m 根音' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 3, fret: 9 },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 9 },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 12, articulation: 'hammer', annotation: 'B 和弦五音' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 9, articulation: 'pull' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 3, fret: 9, vibrato: 'rock', annotation: '清澈主音收尾' },
        ],
      },
      {
        id: 'mayer-vultures-groove',
        title: 'Vultures 式 F♯m 放克蓝调切分律动',
        subtitle: 'F♯m7 低把位 · 2–5 品紧致律动感',
        shapeRootId: 'F#',
        scaleId: 'minor-pentatonic',
        bpm: 100,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '2–5 品 (Box 1)',
        theoryBreakdown:
          '练习低把位宽品距下的紧凑律动控制：从 4 弦 4 品 F♯ 干脆上行，以 2 弦 2→5 品长滑音拉开空间感，在 1 弦完成精致击勾折返后，用 3 弦 4 品全音推放收束回 F♯ 根音。',
        backingChords: [
          { rootPcStandard: 6, quality: 'min7', roman: 'i7', beats: 2 },
          { rootPcStandard: 11, quality: 'min7', roman: 'iv7', beats: 2 },
          { rootPcStandard: 6, quality: 'min7', roman: 'i7', beats: 2 },
          { rootPcStandard: 4, quality: 'maj', roman: '♭VII', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 4, fret: 4 },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 2 },
          { beat: 1.0, durationBeats: 0.5, stringNumber: 3, fret: 4, articulation: 'hammer' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 2 },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 5, articulation: 'slide-in', slideFromSemitones: -3, vibrato: 'rock', annotation: '长滑入 ♭7' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 1, fret: 2 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 1, fret: 5, articulation: 'hammer' },
          { beat: 4.0, durationBeats: 0.5, stringNumber: 1, fret: 2, articulation: 'pull' },
          { beat: 4.5, durationBeats: 0.5, stringNumber: 2, fret: 5 },
          { beat: 5.0, durationBeats: 0.5, stringNumber: 2, fret: 2, articulation: 'pull' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 3, fret: 4, articulation: 'bend-release', bendSemitones: 2, annotation: '干脆推放' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 4, fret: 4, vibrato: 'rock', annotation: '主音锁定' },
        ],
      },
    ],
  },
  {
    id: 'david-gilmour',
    name: 'David Gilmour',
    chineseTitle: '太空史诗与极精准推弦宗师',
    eraTag: 'Progressive Rock · Space Sustain · Standard E',
    defaultTuningId: 'standard',
    defaultToneId: 'gilmour-space',
    signatureGear: 'Black Stratocaster + Big Muff + Hiwatt + 模拟延迟回声',
    accentHex: '#7A93B8',
    philosophy:
      '电吉他推弦音准与空间审美的终极标杆：极度克制的音符密度、精确到音分的一小三度/全音/预推弦释放，以及紧贴和弦内音琶音构筑的宏大电影级情感弧线。',
    coreScales: [
      { scaleId: 'minor-pentatonic', label: '小调五声音阶 (Comfortably Numb)', reason: '辽阔史诗推弦与超大跨度情感爆发核心' },
      { scaleId: 'aeolian', label: '自然小调 (Time / Shine On)', reason: '宏大、苍凉、深具悲剧诗意的自然小调大九度与小六度' },
      { scaleId: 'ionian', label: '自然大调三和弦琶音', reason: '大调段落中穿透云层的清澈和弦分解主音' },
    ],
    signatureTechniques: [
      { name: '1.5 音精准大推弦 (Minor-3rd Bend)', detail: '从单一品位一口气推高 3 个半音（如 B4→D5）且音准丝毫不偏，史诗张力无与伦比。' },
      { name: '预推弦回落 (Pre-Bend & Release)', detail: '拨弦前先将弦推至高音位，拨响后再缓缓释放回原音，营造如哭泣叹息般的滑落。' },
      { name: '和弦琶音骨架描边', detail: '不盲目跑音阶，每一小节重拍都稳稳落在当前伴奏和弦的 1/3/5 稳定音上。' },
      { name: '宽阔延迟空间留白', detail: '让每一个长音在模拟延迟与厅堂混响中充分呼吸，与鼓组慢拍形成宏阔声场。' },
    ],
    licks: [
      {
        id: 'gilmour-numb-soar',
        title: 'Comfortably Numb 式 Bm 1.5 音太空大推弦',
        subtitle: 'Bm → A → G → A · 7–12 品史诗情感弧线',
        shapeRootId: 'B',
        scaleId: 'minor-pentatonic',
        bpm: 64,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '7–12 品 (Box 1→2)',
        theoryBreakdown:
          '重现 Gilmour 震撼世界的推弦控制艺术：先以两次精准全音推弦攀升至 F♯4 与 B4，在第 5 拍进入 G 和弦瞬间于 2 弦 12 品猛推 1.5 音（3 半音）直冲 D5（恰为 G 和弦五音与 Bm 小三度），随后于回声中缓缓滑回 F♯。',
        backingChords: [
          { rootPcStandard: 11, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: '♭VI', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: '♭VII', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 1.5, stringNumber: 3, fret: 9, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '辽阔推→F♯4' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 2, fret: 7 },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 2, fret: 10, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '直冲主音 B4' },
          { beat: 3.0, durationBeats: 0.5, stringNumber: 1, fret: 7 },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 1, fret: 10 },
          { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 3, vibrato: 'wide', annotation: '1.5音精确大推→D5!' },
          { beat: 6.0, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 6.5, durationBeats: 1.5, stringNumber: 2, fret: 7, articulation: 'slide-in', slideFromSemitones: 3, vibrato: 'wide', annotation: '回声消散于五音' },
        ],
      },
      {
        id: 'gilmour-shine-on-diamond',
        title: 'Shine On 式 Gm 深空长音呼唤',
        subtitle: 'Gm → Cm 慢板空间氛围 · 10–13 品极简美学',
        shapeRootId: 'G',
        scaleId: 'minor-pentatonic',
        bpm: 60,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '10–13 品 (Box 3)',
        theoryBreakdown:
          '极简主义的典范：每一拍只放一颗饱含深情的音符（B♭ → F → G → C），在延迟回声里交织成巨大声场；第 5 拍于 Cm 和弦上将 C5 缓缓全音推起至五音 D5，再静谧归于 G4。',
        backingChords: [
          { rootPcStandard: 7, quality: 'min', roman: 'i', beats: 4 },
          { rootPcStandard: 0, quality: 'min', roman: 'iv', beats: 2 },
          { rootPcStandard: 7, quality: 'min', roman: 'i', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 1.0, stringNumber: 2, fret: 11, vibrato: 'wide', annotation: '深空小三度 B♭' },
          { beat: 1.0, durationBeats: 1.0, stringNumber: 3, fret: 10, vibrato: 'wide', annotation: '悬空 ♭7' },
          { beat: 2.0, durationBeats: 1.0, stringNumber: 3, fret: 12, vibrato: 'wide', annotation: '主音共鸣' },
          { beat: 3.0, durationBeats: 1.0, stringNumber: 2, fret: 13, vibrato: 'wide', annotation: '切入 Cm 根音' },
          { beat: 4.0, durationBeats: 2.0, stringNumber: 2, fret: 13, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '长音推→D5' },
          { beat: 6.0, durationBeats: 0.5, stringNumber: 2, fret: 11 },
          { beat: 6.5, durationBeats: 1.5, stringNumber: 3, fret: 12, vibrato: 'wide', annotation: '太空余韵' },
        ],
      },
      {
        id: 'gilmour-time-lyrical',
        title: 'Time 式 F♯m 预推弦释放与高音叹息',
        subtitle: 'F♯m → A → E → F♯m · 14–17 品高区歌唱',
        shapeRootId: 'F#',
        scaleId: 'aeolian',
        bpm: 66,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '14–17 品 (高把位自然小调)',
        theoryBreakdown:
          '高把位 F♯ 自然小调的诗意表达：先以 C♯5、F♯5、A5 勾勒 F♯m 与 A 和弦内音，随后使用标志性的「预推弦释放」（预先将 1 弦 14 品推至 G♯5 拨响后优雅释放回 F♯5），宛如时间流逝的沉痛叹息。',
        backingChords: [
          { rootPcStandard: 6, quality: 'min', roman: 'i', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: '♭III', beats: 2 },
          { rootPcStandard: 4, quality: 'maj', roman: '♭VII', beats: 2 },
          { rootPcStandard: 6, quality: 'min', roman: 'i', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 1.5, stringNumber: 2, fret: 14, articulation: 'slide-in', slideFromSemitones: -2, vibrato: 'wide', annotation: '滑入五音 C♯5' },
          { beat: 1.5, durationBeats: 0.5, stringNumber: 1, fret: 14 },
          { beat: 2.0, durationBeats: 1.5, stringNumber: 1, fret: 17, vibrato: 'wide', annotation: 'A 和弦高音根音' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 1, fret: 16, annotation: '自然小调大九度' },
          { beat: 4.0, durationBeats: 1.5, stringNumber: 1, fret: 14, articulation: 'pre-bend', bendSemitones: 2, vibrato: 'wide', annotation: '预推弦释放!' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 17, annotation: 'E 和弦根音' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 2, fret: 14, vibrato: 'wide', annotation: '五音深远收尾' },
        ],
      },
      {
        id: 'gilmour-major-arpeggio',
        title: '大调三和弦琶音与双步推弦升华',
        subtitle: 'D → A → G → D 史诗大调进行 · 10–12 品',
        shapeRootId: 'D',
        scaleId: 'ionian',
        bpm: 70,
        totalBeats: 8,
        feel: 'straight',
        positionLabel: '10–12 品 (D 大调)',
        theoryBreakdown:
          '示范 Gilmour 大调主音如何化繁为简：开篇直截了当弹奏 D-F♯-A 大三和弦分解，和弦转 A 时用 2 弦 12 品推至 C♯5（A 的大三度），转 G 时于 1 弦 10 品推放 E5 接回 B4（G 的大三度），最后明澈归于 D5。',
        backingChords: [
          { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
          { rootPcStandard: 9, quality: 'maj', roman: 'V', beats: 2 },
          { rootPcStandard: 7, quality: 'maj', roman: 'IV', beats: 2 },
          { rootPcStandard: 2, quality: 'maj', roman: 'I', beats: 2 },
        ],
        notes: [
          { beat: 0.0, durationBeats: 0.5, stringNumber: 4, fret: 12, annotation: 'D 大三和弦琶音' },
          { beat: 0.5, durationBeats: 0.5, stringNumber: 3, fret: 11 },
          { beat: 1.0, durationBeats: 1.0, stringNumber: 2, fret: 10, vibrato: 'wide' },
          { beat: 2.0, durationBeats: 1.5, stringNumber: 2, fret: 12, articulation: 'bend', bendSemitones: 2, vibrato: 'wide', annotation: '推→C♯5 (A的三音!)' },
          { beat: 3.5, durationBeats: 0.5, stringNumber: 2, fret: 10 },
          { beat: 4.0, durationBeats: 1.5, stringNumber: 1, fret: 10, articulation: 'bend-release', bendSemitones: 2, vibrato: 'wide', annotation: '挂留九度推放' },
          { beat: 5.5, durationBeats: 0.5, stringNumber: 2, fret: 12, annotation: 'G 大三度 B4' },
          { beat: 6.0, durationBeats: 2.0, stringNumber: 1, fret: 10, vibrato: 'wide', annotation: '明澈主音归宿' },
        ],
      },
    ],
  },
] as const;

export function getMasterById(id: MasterId): MasterProfile {
  return MASTER_PROFILES.find((m) => m.id === id) ?? MASTER_PROFILES[0];
}
