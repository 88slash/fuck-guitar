/**
 * 乐理与吉他指板绝对精准性自动化验算脚本
 * 覆盖：等音拼写、十二平均律频率、全部调弦品位音高、5-Box/3NPS 把位、
 * 全部 12 调顺阶和弦与指法校验、五度圈与四大传奇大师全部 16 条乐句逐音验算。
 */

import {
  getRootById,
  midiToFrequency,
  mod12,
  ROOT_OPTIONS,
} from '../src/core/music-theory.ts';
import {
  computeScaleFretboardPositions,
  getScaleById,
  resolveScaleTones,
  SCALE_LIBRARY,
} from '../src/core/scales.ts';
import {
  buildDiatonicChords,
  generateVerifiedVoicings,
  resolveChordTones,
} from '../src/core/chords.ts';
import { CIRCLE_OF_FIFTHS } from '../src/core/circle-of-fifths.ts';
import { getFretMidi, getTuningById, TUNING_PRESETS } from '../src/core/tunings.ts';
import {
  buildCagedShapeData,
  buildDiagonalPentatonicRoute,
  CAGED_ORDER,
} from '../src/core/positions.ts';
import { MASTER_PROFILES } from '../src/data/master-styles.ts';
import { MASTER_SONG_COLLECTIONS, type MasterFullSongStudy } from '../src/data/master-songs.ts';
import { PUBLIC_DOMAIN_FULL_SONGS } from '../src/data/public-domain-songs.ts';

let passed = 0;
function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
  passed++;
}

// 1. 十二平均律精确频率与标准调弦空弦音高验证
assert(Math.abs(midiToFrequency(69) - 440.0) < 1e-9, 'A4 (MIDI 69) 必须严格等于 440.00 Hz');
const std = getTuningById('standard');
assert(getFretMidi(std, 6, 0) === 40 && Math.abs(midiToFrequency(40) - 82.406889) < 0.001, '6弦空弦 E2 = MIDI 40 = 82.41 Hz');
assert(getFretMidi(std, 5, 0) === 45 && Math.abs(midiToFrequency(45) - 110.0) < 0.001, '5弦空弦 A2 = MIDI 45 = 110.00 Hz');
assert(getFretMidi(std, 1, 0) === 64 && Math.abs(midiToFrequency(64) - 329.627557) < 0.001, '1弦空弦 E4 = MIDI 64 = 329.63 Hz');
assert(getFretMidi(std, 1, 5) === 69, '1弦5品必须严格等于 A4 (MIDI 69)');
assert(getFretMidi(std, 2, 10) === 69, '2弦10品（A调 B.B. Box 锚点）必须严格等于 A4 (MIDI 69)');

const eb = getTuningById('eb-standard');
assert(getFretMidi(eb, 6, 0) === 39, '降半音调弦 6弦空弦必须等于 Eb2 (MIDI 39)');
assert(getFretMidi(eb, 1, 0) === 63, '降半音调弦 1弦空弦必须等于 Eb4 (MIDI 63)');

// 2. 严格自然音阶等音拼写校验（杜绝 A# 出现在 F 大调等低级乐理错误）
const fMajor = resolveScaleTones(getRootById('F'), getScaleById('ionian')).map((t) => t.spelled.name);
assert(fMajor.join(',') === 'F,G,A,Bb,C,D,E', `F大调必须拼写为 F,G,A,Bb,C,D,E，实得 ${fMajor.join(',')}`);

const fsMajor = resolveScaleTones(getRootById('F#'), getScaleById('ionian')).map((t) => t.spelled.name);
assert(fsMajor.join(',') === 'F#,G#,A#,B,C#,D#,E#', `F#大调必须含 E#，实得 ${fsMajor.join(',')}`);

const dbMajor = resolveScaleTones(getRootById('Db'), getScaleById('ionian')).map((t) => t.spelled.name);
assert(dbMajor.join(',') === 'Db,Eb,F,Gb,Ab,Bb,C', `Db大调拼写校验失败：${dbMajor.join(',')}`);

const ebMinPent = resolveScaleTones(getRootById('Eb'), getScaleById('minor-pentatonic')).map((t) => t.spelled.name);
assert(ebMinPent.join(',') === 'Eb,Gb,Ab,Bb,Db', `Eb小调五声必须为 Eb,Gb,Ab,Bb,Db，实得 ${ebMinPent.join(',')}`);

const cHarmMin = resolveScaleTones(getRootById('C'), getScaleById('harmonic-minor')).map((t) => t.spelled.name);
assert(cHarmMin.join(',') === 'C,D,Eb,F,G,Ab,B', `C和声小调必须为 C,D,Eb,F,G,Ab,B，实得 ${cHarmMin.join(',')}`);

// 3. 验证全部 24 种音阶 × 12 调均无空结果，且 A Minor Pentatonic Box 1..5 精确吻合教材
for (const scale of SCALE_LIBRARY) {
  for (const root of ROOT_OPTIONS) {
    const tones = resolveScaleTones(root, scale);
    assert(tones.length === scale.intervalKeys.length, `${root.name} ${scale.id} 音数不匹配`);
  }
}

const aMinPentBox1 = computeScaleFretboardPositions(std, getRootById('A'), getScaleById('minor-pentatonic'), 'box-1', 22);
const box1Summary = [6, 5, 4, 3, 2, 1]
  .map((s) =>
    aMinPentBox1
      .filter((p) => p.stringNumber === s)
      .map((p) => p.fret)
      .sort((a, b) => a - b)
      .join('-'),
  )
  .join('/');
assert(box1Summary === '5-8/5-7/5-7/5-7/5-8/5-8', `Am五声 Box 1 校验失败：${box1Summary}`);

const aMinPentBox2 = computeScaleFretboardPositions(std, getRootById('A'), getScaleById('minor-pentatonic'), 'box-2', 22);
const box2Summary = [6, 5, 4, 3, 2, 1]
  .map((s) =>
    aMinPentBox2
      .filter((p) => p.stringNumber === s)
      .map((p) => p.fret)
      .sort((a, b) => a - b)
      .join('-'),
  )
  .join('/');
assert(box2Summary === '8-10/7-10/7-10/7-9/8-10/8-10', `Am五声 Box 2 校验失败：${box2Summary}`);

// 验证 3NPS-1 G大调必须严格每弦 3 音共 18 音且音高严格递增
const gMaj3nps1 = computeScaleFretboardPositions(std, getRootById('G'), getScaleById('ionian'), '3nps-1', 22);
assert(gMaj3nps1.length === 18, `G大调 3NPS-1 应为 18 音，实得 ${gMaj3nps1.length}`);
for (let i = 1; i < gMaj3nps1.length; i++) {
  assert(gMaj3nps1[i].midi > gMaj3nps1[i - 1].midi, '3NPS-1 音高必须严格单调递增无重复音');
}

// 4. 校验全部 12 调 × 3 调式顺阶和弦与生成吉他按法
for (const root of ROOT_OPTIONS) {
  for (const mode of ['major', 'natural-minor', 'harmonic-minor'] as const) {
    const chords = buildDiatonicChords(root, mode);
    assert(chords.length === 7, `${root.name} ${mode} 必须生成 7 个顺阶和弦`);
    for (const ch of chords) {
      const vTriad = generateVerifiedVoicings(std, ch.root.pitchClass, ch.triadQuality);
      const vSeventh = generateVerifiedVoicings(std, ch.root.pitchClass, ch.seventhQuality);
      assert(vTriad.length >= 1, `${ch.triadSymbol} 缺少可用三和弦把位`);
      assert(vSeventh.length >= 1, `${ch.seventhSymbol} 缺少可用七和弦把位`);
    }
  }
}

// 4b. 验证 resolveChordTones 对外借/属七和弦的精准解析（如 C7 必含 Bb，E7 必含 G#）
const c7Tones = resolveChordTones(getRootById('C'), 'dom7').map((t) => t.name);
assert(c7Tones.join(',') === 'C,E,G,Bb', `C7 内音必须为 C,E,G,Bb，实得 ${c7Tones.join(',')}`);
const e7Tones = resolveChordTones(getRootById('E'), 'dom7').map((t) => t.name);
assert(e7Tones.join(',') === 'E,G#,B,D', `E7 内音必须为 E,G#,B,D，实得 ${e7Tones.join(',')}`);

// 5. 校验五度圈 12 个调相邻关系是否严格间隔纯五度 (+7 半音)
for (let i = 0; i < 12; i++) {
  const cur = getRootById(CIRCLE_OF_FIFTHS[i].majorRootId).pitchClass;
  const next = getRootById(CIRCLE_OF_FIFTHS[(i + 1) % 12].majorRootId).pitchClass;
  assert(mod12(next - cur) === 7, `五度圈位置 ${i}→${(i + 1) % 12} 不是纯五度 (+7)`);

  const relMin = getRootById(CIRCLE_OF_FIFTHS[i].minorRootId).pitchClass;
  assert(mod12(cur - relMin) === 3, `五度圈位置 ${i} 关系小调不是下方小三度 (-3)`);
}

// 辅助校验：同一拍点不允许同一根弦同时按两个音（杜绝物理不可演奏的双音冲突）
function assertNoSameBeatSameStringConflict(
  pieceId: string,
  notes: readonly { beat: number; stringNumber: number; fret: number }[],
): void {
  const seen = new Map<string, number>();
  for (const n of notes) {
    const key = `${Math.round(n.beat * 100)}-${n.stringNumber}`;
    assert(
      !seen.has(key),
      `${pieceId} 在 beat=${n.beat} 的第 ${n.stringNumber} 弦同时出现冲突品位 (${seen.get(key)} 与 ${n.fret})`,
    );
    seen.set(key, n.fret);
  }
}

// 6. 校验八大传奇大师全部 48 条乐句（每人 6 条，含双音与 Riff）：确保所有音符弦品合法、无同弦冲突且落入合法音阶/和弦内音
assert(MASTER_PROFILES.length === 8, '必须完整包含 8 位传奇大师（Slash/SRV/B.B.King/GaryMoore/Hendrix/Clapton/Mayer/Gilmour）');
for (const master of MASTER_PROFILES) {
  assert(master.licks.length === 6, `${master.name} 必须包含 6 条招牌乐句，实得 ${master.licks.length}`);
  for (const lick of master.licks) {
    const totalBackingBeats = lick.backingChords.reduce((sum, c) => sum + c.beats, 0);
    assert(totalBackingBeats === lick.totalBeats, `${lick.id} 伴奏总拍数与乐句总拍数不匹配`);
    assertNoSameBeatSameStringConflict(lick.id, lick.notes);

    const rootOpt = getRootById(lick.shapeRootId);
    const scale = getScaleById(lick.scaleId);
    const scalePcs = new Set(resolveScaleTones(rootOpt, scale).map((t) => t.spelled.pitchClass));
    // 允许常见布鲁斯经过音及乐句内各伴奏和弦构成音（如 V7 导音或 IV/V 级大三度）
    scalePcs.add(mod12(rootOpt.pitchClass + 5)); // 4th
    scalePcs.add(mod12(rootOpt.pitchClass + 6)); // b5
    scalePcs.add(mod12(rootOpt.pitchClass + 3)); // b3
    scalePcs.add(mod12(rootOpt.pitchClass + 4)); // M3
    scalePcs.add(mod12(rootOpt.pitchClass + 10)); // b7
    for (const ch of lick.backingChords) {
      const chRoot = ROOT_OPTIONS.find((r) => r.pitchClass === ch.rootPcStandard);
      if (chRoot) {
        for (const t of resolveChordTones(chRoot, ch.quality)) {
          scalePcs.add(t.pitchClass);
        }
      }
    }

    let prevBeat = -1;
    for (const note of lick.notes) {
      assert(note.beat >= prevBeat, `${lick.id} 音符时间序倒退: ${note.beat} < ${prevBeat}`);
      prevBeat = note.beat;
      assert(note.stringNumber >= 1 && note.stringNumber <= 6, `${lick.id} 弦号越界`);
      assert(note.fret >= 0 && note.fret <= 22, `${lick.id} 品位越界`);
      const midi = getFretMidi(std, note.stringNumber, note.fret);
      assert(
        scalePcs.has(mod12(midi)),
        `${lick.id} 音符 beat=${note.beat} ${note.stringNumber}弦${note.fret}品 (MIDI ${midi}) 偏离调性与伴奏和声`,
      );
    }
  }
}

// 7. 校验把位引擎：全部 12 调 × 大小调 × CAGED 五把位骨架精确度 + 斜向跨把位严格递增校验
for (const root of ROOT_OPTIONS) {
  for (const qual of ['major', 'minor'] as const) {
    const allowedTriad = new Set([
      root.pitchClass,
      mod12(root.pitchClass + (qual === 'major' ? 4 : 3)),
      mod12(root.pitchClass + 7),
    ]);
    for (const shape of CAGED_ORDER) {
      const data = buildCagedShapeData(std, root, shape, qual, 'pentatonic');
      assert(data.chordSkeleton.length >= 4, `${root.name} ${qual} ${shape} 型骨架音数不足`);
      for (const node of data.chordSkeleton) {
        assert(
          allowedTriad.has(mod12(node.midi)),
          `${root.name} ${qual} ${shape} 型骨架音 MIDI ${node.midi} 不属于和弦内音`,
        );
      }
      assert(data.scalePositions.length >= 10, `${root.name} ${qual} ${shape} 型音阶把位节点过少`);
    }

    const diag = buildDiagonalPentatonicRoute(std, root, qual, 22);
    assert(diag.length === 15, `${root.name} ${qual} 斜向五声路径应严格包含 15 音，实得 ${diag.length}`);
    for (let i = 1; i < diag.length; i++) {
      assert(diag[i].midi > diag[i - 1].midi, `${root.name} ${qual} 斜向路径音高必须严格递增`);
    }
  }
}

// 8. 校验八大传奇大师全部 16 首完整实战曲谱（每人 2 首）与 5 首公版经典 1:1 完整名曲全谱
function verifyFullSong(song: MasterFullSongStudy, allowedSemis: readonly number[]): void {
  const bpb = song.beatsPerBar ?? 4;
  assert(song.totalBars >= 12, `${song.id} 总小节数不足 12`);
  assert(
    song.totalBeats === song.totalBars * bpb,
    `${song.id} 总拍数 (${song.totalBeats}) !== totalBars (${song.totalBars}) × beatsPerBar (${bpb})`,
  );

  const sumBacking = song.backingChords.reduce((acc, c) => acc + c.beats, 0);
  assert(
    sumBacking === song.totalBeats,
    `${song.id} 伴奏总拍数 (${sumBacking}) !== 全曲总拍数 (${song.totalBeats})`,
  );

  // 校验段落完整覆盖 1..totalBars
  assert(song.sections.length >= 3, `${song.id} 至少包含 3 个完整段落`);
  assert(song.sections[0].startBar === 1, `${song.id} 首段必须从第 1 小节开始`);
  assert(
    song.sections[song.sections.length - 1].endBar === song.totalBars,
    `${song.id} 尾段必须覆盖至第 ${song.totalBars} 小节`,
  );

  assertNoSameBeatSameStringConflict(song.id, song.notes);

  const rootOpt = getRootById(song.shapeRootId);
  const strictPcs = new Set(allowedSemis.map((semi) => mod12(rootOpt.pitchClass + semi)));

  let prevBeat = -1;
  assert(song.notes.length >= 32, `${song.id} 完整全谱音符过少 (${song.notes.length})`);
  for (const n of song.notes) {
    assert(n.beat >= 0 && n.beat < song.totalBeats, `${song.id} 拍点越界: ${n.beat}`);
    assert(n.beat >= prevBeat, `${song.id} 音符时间序倒退: ${n.beat} < ${prevBeat}`);
    prevBeat = n.beat;
    assert(n.stringNumber >= 1 && n.stringNumber <= 6, `${song.id} 弦号越界`);
    assert(n.fret >= 0 && n.fret <= 22, `${song.id} 品位越界`);
    const midi = getFretMidi(std, n.stringNumber, n.fret);
    const relSemi = mod12(midi - rootOpt.pitchClass);
    assert(
      strictPcs.has(mod12(midi)),
      `${song.id} 音符 beat=${n.beat} ${n.stringNumber}弦${n.fret}品 (相对主音 +${relSemi} 半音) 偏离该曲严格调性集合！`,
    );
  }
}

const MASTER_STRICT_SEMIS: Record<string, readonly number[]> = {
  'song-slash-sunset': [0, 2, 3, 5, 6, 7, 8, 10, 11],
  'song-slash-november-elegy': [0, 2, 3, 5, 7, 8, 10, 11],
  'song-srv-austin-shuffle': [0, 2, 3, 4, 5, 6, 7, 9, 10],
  'song-srv-flood-slow': [0, 2, 3, 4, 5, 6, 7, 9, 10],
  'song-bb-beale-street': [0, 2, 3, 4, 5, 6, 7, 9, 10],
  'song-bb-thrill-minor': [0, 2, 3, 5, 6, 7, 8, 10, 11],
  'song-gm-dublin-rain': [0, 2, 3, 5, 7, 8, 10, 11],
  'song-gm-parisian-sustain': [0, 2, 3, 5, 7, 8, 10, 11],
  'song-hendrix-electric-harbor': [0, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  'song-hendrix-wind-double-stops': [0, 2, 4, 5, 7, 9, 11],
  'song-clapton-crossroads-study': [0, 2, 3, 4, 5, 6, 7, 9, 10],
  'song-clapton-layla-fire': [0, 2, 3, 5, 6, 7, 8, 10],
  'song-mayer-neon-gravity': [0, 2, 3, 5, 7, 8, 10],
  'song-mayer-gravity-soul': [0, 2, 4, 5, 7, 9, 11],
  'song-gilmour-lunar-eclipse': [0, 2, 3, 5, 7, 8, 10],
  'song-gilmour-time-echo': [0, 2, 3, 5, 7, 8, 10],
};

for (const master of MASTER_PROFILES) {
  const songs = MASTER_SONG_COLLECTIONS[master.id];
  assert(songs.length === 2, `${master.name} 必须配备 2 首完整实战全谱，实得 ${songs.length}`);
  for (const song of songs) {
    verifyFullSong(song, MASTER_STRICT_SEMIS[song.id] ?? [0, 2, 3, 5, 7, 8, 10]);
  }
}

const PUBLIC_DOMAIN_STRICT_SEMIS: Record<string, readonly number[]> = {
  // 爱的罗曼史 Em: 自然小调 + 和声小调导音 D# (11)
  'classic-spanish-romance': [0, 2, 3, 5, 7, 8, 10, 11],
  // 卡农 D 大调: 纯正自然大调
  'classic-canon-in-d': [0, 2, 4, 5, 7, 9, 11],
  // 日出之屋 Am: 自然小调 + 多利亚 F# (9) + 和声小调导音 G# (11)
  'classic-house-rising-sun': [0, 2, 3, 5, 7, 8, 9, 10, 11],
  // 绿袖子 Am: 自然小调 + 旋律/多利亚 F# (9) + 导音 G# (11)
  'classic-greensleeves': [0, 2, 3, 5, 7, 8, 9, 10, 11],
  // 巴赫 E 小调布列舞曲 BWV 996: 自然/旋律/和声小调完整集合 (含 C# 9 与 D# 11)
  'classic-bach-bourree': [0, 2, 3, 5, 7, 8, 9, 10, 11],
};

assert(PUBLIC_DOMAIN_FULL_SONGS.length === 5, '公版名曲 1:1 完整全谱库必须包含 5 首经典曲目');
for (const classic of PUBLIC_DOMAIN_FULL_SONGS) {
  verifyFullSong(classic, PUBLIC_DOMAIN_STRICT_SEMIS[classic.id] ?? [0, 2, 3, 5, 7, 8, 10, 11]);
}

// 验证所有调弦空弦长度
for (const tp of TUNING_PRESETS) {
  assert(tp.openMidisHighToLow.length === 6, `${tp.id} 必须为 6 弦`);
}

console.log(`ALL ${passed} MUSIC THEORY & GUITAR ACCURACY ASSERTIONS PASSED 100%!`);
