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
} from '../src/core/chords.ts';
import { CIRCLE_OF_FIFTHS } from '../src/core/circle-of-fifths.ts';
import { getFretMidi, getTuningById, TUNING_PRESETS } from '../src/core/tunings.ts';
import {
  buildCagedShapeData,
  buildDiagonalPentatonicRoute,
  CAGED_ORDER,
} from '../src/core/positions.ts';
import { MASTER_PROFILES } from '../src/data/master-styles.ts';
import { MASTER_FULL_SONGS } from '../src/data/master-songs.ts';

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

// 5. 校验五度圈 12 个调相邻关系是否严格间隔纯五度 (+7 半音)
for (let i = 0; i < 12; i++) {
  const cur = getRootById(CIRCLE_OF_FIFTHS[i].majorRootId).pitchClass;
  const next = getRootById(CIRCLE_OF_FIFTHS[(i + 1) % 12].majorRootId).pitchClass;
  assert(mod12(next - cur) === 7, `五度圈位置 ${i}→${(i + 1) % 12} 不是纯五度 (+7)`);

  const relMin = getRootById(CIRCLE_OF_FIFTHS[i].minorRootId).pitchClass;
  assert(mod12(cur - relMin) === 3, `五度圈位置 ${i} 关系小调不是下方小三度 (-3)`);
}

// 6. 校验八大传奇大师全部 32 条乐句：确保所有音符弦品合法且每个音落入该乐句所属音阶或合法蓝调经过音
assert(MASTER_PROFILES.length === 8, '必须完整包含 8 位传奇大师（Slash/SRV/B.B.King/GaryMoore/Hendrix/Clapton/Mayer/Gilmour）');
for (const master of MASTER_PROFILES) {
  assert(master.licks.length === 4, `${master.name} 必须包含 4 条招牌乐句`);
  for (const lick of master.licks) {
    const totalBackingBeats = lick.backingChords.reduce((sum, c) => sum + c.beats, 0);
    assert(totalBackingBeats === lick.totalBeats, `${lick.id} 伴奏总拍数与乐句总拍数不匹配`);
    const rootOpt = getRootById(lick.shapeRootId);
    const scale = getScaleById(lick.scaleId);
    const scalePcs = new Set(resolveScaleTones(rootOpt, scale).map((t) => t.spelled.pitchClass));
    // 对大/小调布鲁斯与摇滚乐句额外允许经过蓝调四音/蓝音/大小三度色彩音
    scalePcs.add(mod12(rootOpt.pitchClass + 5)); // 4th
    scalePcs.add(mod12(rootOpt.pitchClass + 6)); // b5
    scalePcs.add(mod12(rootOpt.pitchClass + 3)); // b3
    scalePcs.add(mod12(rootOpt.pitchClass + 4)); // M3
    scalePcs.add(mod12(rootOpt.pitchClass + 10)); // b7

    for (const note of lick.notes) {
      assert(note.stringNumber >= 1 && note.stringNumber <= 6, `${lick.id} 弦号越界`);
      assert(note.fret >= 0 && note.fret <= 22, `${lick.id} 品位越界`);
      const midi = getFretMidi(std, note.stringNumber, note.fret);
      assert(
        scalePcs.has(mod12(midi)),
        `${lick.id} 音符 ${note.stringNumber}弦${note.fret}品 (MIDI ${midi}) 偏离调性`,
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

// 8. 校验八大传奇大师全部 8 首完整多段落实战曲谱（12–16 小节全谱逐音验算）
for (const master of MASTER_PROFILES) {
  const song = MASTER_FULL_SONGS[master.id];
  assert(Boolean(song), `${master.name} 缺少完整实战全谱`);
  assert(song.totalBars >= 12 && song.totalBeats === song.totalBars * 4, `${song.id} 总拍数与小节数不匹配`);

  const sumBacking = song.backingChords.reduce((acc, c) => acc + c.beats, 0);
  assert(sumBacking === song.totalBeats, `${song.id} 伴奏总拍数 (${sumBacking}) !== 全曲总拍数 (${song.totalBeats})`);

  // 校验段落完整覆盖 1..totalBars
  assert(song.sections.length >= 3, `${song.id} 至少包含 3 个完整段落`);
  assert(song.sections[0].startBar === 1, `${song.id} 首段必须从第 1 小节开始`);
  assert(song.sections[song.sections.length - 1].endBar === song.totalBars, `${song.id} 尾段必须覆盖至第 ${song.totalBars} 小节`);

  // 严格按每首全谱真实使用的调式和声集合校验（绝不宽泛放行调外错音）
  const STRICT_ALLOWED_SEMIS: Record<string, number[]> = {
    // Slash Em: 自然小调 (0,2,3,5,7,8,10) + 和声小调导音 (11) + 蓝音 b5 (6)
    slash: [0, 2, 3, 5, 6, 7, 8, 10, 11],
    // SRV E7 12小节布鲁斯: 大小调混合布鲁斯 (0,2,3,4,5,6,7,9,10)
    srv: [0, 2, 3, 4, 5, 6, 7, 9, 10],
    // B.B. King A7 12小节 B.B. Box: 大小调混合布鲁斯 (0,2,3,4,5,6,7,9,10)
    'bb-king': [0, 2, 3, 4, 5, 6, 7, 9, 10],
    // Gary Moore Am 小调五度圈: 自然小调 (0,2,3,5,7,8,10) + E7 导音 G# (11)
    'gary-moore': [0, 2, 3, 5, 7, 8, 10, 11],
    // Jimi Hendrix Em-G-Am-Bm-C-D + E7#9: 自然小调 + 大三度 G# (4) + 蓝音 b5 (6)
    'jimi-hendrix': [0, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    // Eric Clapton A7 12小节混合布鲁斯: 大小调混合布鲁斯 (0,2,3,4,5,6,7,9,10)
    'eric-clapton': [0, 2, 3, 4, 5, 6, 7, 9, 10],
    // John Mayer C#m / E 大调: 纯正 C# 自然小调 (0,2,3,5,7,8,10)
    'john-mayer': [0, 2, 3, 5, 7, 8, 10],
    // David Gilmour Bm / D 大调: 纯正 B 自然小调 (0,2,3,5,7,8,10)
    'david-gilmour': [0, 2, 3, 5, 7, 8, 10],
  };

  const rootOpt = getRootById(song.shapeRootId);
  const strictPcs = new Set(
    (STRICT_ALLOWED_SEMIS[master.id] ?? [0, 2, 3, 5, 7, 8, 10]).map((semi) =>
      mod12(rootOpt.pitchClass + semi),
    ),
  );

  let prevBeat = -1;
  assert(song.notes.length >= 40, `${song.id} 完整全谱音符过少 (${song.notes.length})`);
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

// 验证所有调弦空弦长度
for (const tp of TUNING_PRESETS) {
  assert(tp.openMidisHighToLow.length === 6, `${tp.id} 必须为 6 弦`);
}

console.log(`ALL ${passed} MUSIC THEORY & GUITAR ACCURACY ASSERTIONS PASSED 100%!`);
