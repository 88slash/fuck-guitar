<div align="center">

<h1>🎸 fuck-guitar · FRETSTUDIO 吉他臻境</h1>

<p>
  <strong>别再被指板和乐理按在地上摩擦——纯前端录音室级吉他乐理、真实多采样音源与八大传奇大师风格训练工坊。</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=0B0C0F" alt="React 19.3" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 7.0" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8.4" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4.3" />
  <img src="https://img.shields.io/badge/Web_Audio_API-100_Real_Samples-D9A05B?style=for-the-badge&logo=audiomack&logoColor=0B0C0F" alt="Web Audio API" />
  <img src="https://img.shields.io/badge/Pitch_Engine-YIN_%C2%B11%C2%A2-4E9A7E?style=for-the-badge" alt="YIN Pitch Detection" />
</p>

<p>
  <a href="#-核心亮点">核心亮点</a> ·
  <a href="#-七大核心实战工坊">七大工坊</a> ·
  <a href="#-八大传奇大师曲库总览">八大师曲库</a> ·
  <a href="#-音色调弦与音阶全景">音色与音阶</a> ·
  <a href="#-系统架构与音频管线">系统架构</a> ·
  <a href="#-快速开始">快速开始</a> ·
  <a href="#-项目目录结构">目录结构</a>
</p>

</div>

---

## 🎯 项目简介

**FRETSTUDIO 吉他臻境**（仓库名：`fuck-guitar`）是一套面向吉他进阶玩家、乐理死磕党与即兴爱好者的**零后端、全本地 Web Audio 互动吉他工作室**。

市面上的吉他工具往往把「指板查音」「六线谱播放」「乐理百科」「调音器」「练习计划」割裂在不同软件里，还充斥着廉价 MIDI 合成音色和把 F 大调写成 `A#` 的低级乐理错误。本项目从底层声学算法与严格乐理数据结构出发，在一个暗金黑曜石录音室界面中完整打通：

> **精准乐理计算 × 100 份真实多采样发声 × 实时演奏技法合成 × YIN 麦克风校音 × 八大传奇大师全谱跟练**

---

## ✨ 核心亮点

- **🎙️ 100 份本地真实多采样，零后端离线级响应**
  内置 `15.4 MB` 真实录音多采样包（17 音电吉他 + 37 音半音级钢弦木吉他 + 29 音古典尼龙弦 + 17 音电贝斯），不依赖外部 CDN 或笨重的第三方音频框架；全指板 0–24 品按最近采样点 + $2^{\Delta\text{midi}/12}$ 精确重采样，并内置合成鼓组（Kick / Snare / Hi-Hat / Ride）与木鱼节拍器。
- **🔥 真实演奏技法与箱头效果链实时合成**
  基于原生 `Web Audio API` 与 4× 过采样软削波打造 9 套风格化箱头效果链；通过 `AudioBufferSourceNode.detune` 与独立 LFO 自动化实时还原 **推弦（Bend / Bend-Release / Pre-Bend）、击勾弦（H/P）、滑音（Slide-in）、护弦闷音（Palm Mute）、SRV 标志性拨片扫击瞬态（Rake）** 以及 **蝴蝶颤音（7.4 Hz）/ 摇滚颤音（5.8 Hz）/ 宽广歌唱颤音（5.1 Hz）**。
- **🎯 双场景 YIN 算法引擎（实时校音 + 音源基频自检）**
  - **麦克风实时校音器**：显式关闭浏览器语音降噪、回声消除与自动增益，保留完整吉他基频与泛音延音；4096 点 YIN 累积均值归一化差分 + 抛物线插值覆盖 `65 Hz – 1100 Hz`（兼容 Drop D 等低音调弦），指针指数平滑防抖，精度可达 **±1 音分**。
  - **多采样自动八度校准**：采样包首次解码时自动实测样本基频，自动补偿潜在记谱八度偏差，严格锚定 **A4 = 440.00 Hz / E2 = 82.41 Hz**。
- **📐 严格乐理引擎与混合对数高精度指板**
  - 自然音阶与顺阶和弦严格遵守等音拼写规范（如 F 大调必为 `Bb`、F# 大调必含 `E#`），并配套自动化乐理验算脚本 [verify-theory.ts](scripts/verify-theory.ts)。
  - 互动指板 SVG 采用 **55% 物理十二平均律弦长比例 + 45% 线性可读补偿**，兼顾真实渐窄质感与 15–22 高把位点按体验，弦序严格与六线谱一致（上方 1 弦 → 下方 6 弦）。
- **⚡ 七大工坊按需懒加载 + 跨模块无缝联动**
  全部七大功能模块使用 `React.lazy` 动态分包；支持从五度圈一键同步跳转至音阶/级数模块，或带着顶层悬浮倒计时条切入任意工坊沉浸实战。

---

## 🏛️ 七大核心实战工坊

| 工坊模块 | 核心定位 | 关键能力一览 |
| :--- | :--- | :--- |
| **🎵 音阶工坊** | 全指板音阶构建与模进训练 | **5 大类共 24 种专业音阶** · 支持全指板 / CAGED 5-Box / 3NPS 每弦三音 / B.B. Box / 单弦纵向视图 · 鬼影音阶与特征音光环 · 音名 / 音程 / 唱名 / 频率 4 模切换 · 5 种节拍自动示范（上行 / 下行 / 往返 / 三度模进 / 四音模进） |
| **🔀 把位工坊** | 打破盒状思维的四维把位串联 | **① CAGED 和弦-音阶融合透视**（支持相邻把位重叠与琶音试听）· **② 2-3-2-3-2-3 五声斜向滑音桥**（打通 Box 5→1→2→3）· **③ 固定把位追和弦（Stay in One Box）**（6 组 5 品锁定窗口 × 4 套实时进行伴奏）· **④ CAGED 把位听音盲测** |
| **🔥 大师风格** | 八大传奇大师全谱与语汇精雕 | **8 位大师 × 8 首 12–16 小节完整实战全谱 + 32 条招牌短句** · Guitar Pro 风格多行交互六线谱 · A/B/C/D 分段 A-B 循环 · 点击任意小节跳播 · **50% / 75% / 100% 变速** · **三轨混音**（完整示范 / 纯独奏 / 纯伴奏即兴）· 标准/降半音自动实响移调 |
| **🎯 指板特训** | 打通耳朵与全指板瞬时反射 | **四大专项模式**：自由八度几何探索 / 指板识音全区寻宝 / 看位说音速答 / 音程形状与听音辨位 · 4 档品格范围（0–5 / 5–12 / 0–12 / 0–22）+ 单弦过滤 · 实时统计正确率、最高连击、平均反应耗时与 **6 根弦独立掌握度热力条** |
| **🎹 级数和声** | 顺阶和声矩阵、进行编排与耳训 | 12 调 × 大调 / 自然小调 / 和声小调完整 **I–VII 级三和弦与七和弦** · 主/下属/属功能分色标识 · 动态生成经乐理校验的真实吉他按法图（`ChordDiagram`）并联动指板高亮 `R/3/5/7` · 6 套经典和弦进行 + 自由拼接编排（Straight / Shuffle）+ 单音/和弦级数听辨盲测 |
| **🧭 五度圈** | 交互式双环调性罗盘与调号谱表 | 外环 12 大调 + 内环 12 关系小调高精度 SVG · 自动框选顺阶 6 和弦扇区与 VII° 减三和弦 · 可叠加 **`ii→V→I` 逆时针解决路径** 与 **`180°` 三全音代理轴线** · 联动标准高音谱表五线谱调号 SVG · 一键同步跳转音阶/级数模块 + 五度圈速答测验 |
| **⏱️ 练习日程** | 结构化每日精练与节拍引导 | 内置 **4 套职业级练习模板**（20–35 分钟覆盖蓝调摇滚、把位打通、抒情推弦、乐理耳力）· 可视化增删排序与目标 BPM 设定 · 独立录音室节拍器 · 近 7 日练习时长柱状趋势 · **跨模块悬浮倒计时微条** |

---

## 🔥 八大传奇大师曲库总览

每位大师均提供 **「完整实战全谱（12–16 小节带全曲鼓贝斯和弦伴奏）」** 与 **「4 条招牌核心短句拆解」** 双维度训练（总计 **8 首完整全谱 + 32 条大师级乐句**）：

| 大师 | 风格定位 | 标志性设备与音色特征 | 完整实战全谱曲目 | BPM |
| :--- | :--- | :--- | :--- | :---: |
| **Slash** | 硬摇滚布鲁斯抒情大师 | Gibson Les Paul + Marshall JCM800（降半音 E♭） | 《日落大道史诗独奏》（16 小节） | `96` |
| **Stevie Ray Vaughan** | 德州电布鲁斯之王 | Fender Stratocaster (.013 粗弦) + TS808 + Super Reverb | 《奥斯汀午夜 12 小节德州布鲁斯》 | `114` |
| **B.B. King** | 现代布鲁斯之王 · Lucille 歌者 | Gibson ES-335 "Lucille" + 温暖清音 | 《比尔街午夜 12 小节 B.B. Box》 | `82` |
| **Gary Moore** | 蓝调摇滚旋律与爆发力大师 | 1959 Gibson Les Paul "Greeny" + Marshall Guv'nor / JTM45 | 《都柏林夜雨》（16 小节小调五度圈史诗） | `72` |
| **Jimi Hendrix** | 迷幻电吉他革命与律动双音之神 | Stratocaster + Fuzz Face + Uni-Vibe + Marshall Plexi（降半音 E♭） | 《迷幻港湾》（12 小节双音装饰与法兹） | `78` |
| **Eric Clapton** | “Slowhand” 英伦蓝调摇滚宗师 | Gibson Les Paul / Stratocaster + Marshall Bluesbreaker | 《十字路口慢手》（12 小节英伦蓝调摇滚） | `96` |
| **John Mayer** | 现代灵魂布鲁斯与琴颈律动大师 | Stratocaster / Silver Sky 琴颈拾音器 + Two-Rock / Dumble 清音 | 《燃烧房间》（12 小节现代灵魂蓝调） | `68` |
| **David Gilmour** | 太空史诗与极精准推弦宗师 | Black Stratocaster + Big Muff + Hiwatt + 模拟延迟回声 | 《月蚀深空》（16 小节太空史诗独奏） | `64` |

---

## 🎛️ 音色、调弦与音阶全景

<details>
<summary><strong>🔊 9 套内置吉他音色预设（点击展开）</strong></summary>

| 音色预设 | 风格与模拟原型 | 底层多采样源 |
| :--- | :--- | :--- |
| **温暖清音 (`clean`)** | ES-335 爵士 / B.B. King 清澈箱琴感 | 电吉他 17 音多采样 |
| **琴颈微过载 (`glassy-neck`)** | Strat 琴颈玻璃感 / John Mayer & Eric Clapton | 电吉他 17 音多采样 |
| **德州过载 (`texas-crunch`)** | Strat + TS808 / SRV 颗粒感微失真 | 电吉他 17 音多采样 |
| **复古法兹 (`fuzz-vintage`)** | Strat + Fuzz Face / Jimi Hendrix 迷幻饱和 | 电吉他 17 音多采样 |
| **英伦摇滚 (`rock-lead`)** | Les Paul + Marshall / Slash 饱满主音 | 电吉他 17 音多采样 |
| **蓝调延音 (`blues-sustain`)** | Les Paul 歌唱性长延音 / Gary Moore 主音 | 电吉他 17 音多采样 |
| **空间主音 (`gilmour-space`)** | Hiwatt + 立体声回声 / David Gilmour 太空延音 | 电吉他 17 音多采样 |
| **钢弦木吉他 (`acoustic-steel`)** | 37 音半音级真实原声采样 | 钢弦木吉他 37 音采样 |
| **古典尼龙弦 (`nylon-classical`)** | 29 音温和圆润尼龙弦采样 | 古典尼龙弦 29 音采样 |

</details>

<details>
<summary><strong>🔧 5 套吉他调弦预设（点击展开）</strong></summary>

| 调弦名称 | 空弦音高（6 弦 → 1 弦） | 适用场景 |
| :--- | :--- | :--- |
| **标准调弦 (`Standard E`)** | `E A D G B E` | 现代吉他最通用基准调弦（B.B. King / Gary Moore 常用） |
| **降半音调弦 (`E♭ Standard`)** | `E♭ A♭ D♭ G♭ B♭ E♭` | 张力更柔和、推弦极具表现力（Slash / SRV / Hendrix 招牌） |
| **降 D 调弦 (`Drop D`)** | `D A D G B E` | 6 弦降至 D2，低音浑厚，强力和弦一指成型 |
| **开放 G 调弦 (`Open G`)** | `D G D G B D` | 空弦即 G 大三和弦，蓝调滑棒与摇滚节奏经典 |
| **DADGAD 调弦 (`DADGAD`)** | `D A D G A D` | 空弦构成 Dsus4，指弹与凯尔特摇滚常用 |

</details>

<details>
<summary><strong>🎼 24 种专业音阶库（5 大分类，点击展开）</strong></summary>

- **五声与布鲁斯（5 种）**：小调五声音阶 · 大调五声音阶 · 小调布鲁斯 · 大调布鲁斯 · 大小调混合布鲁斯
- **自然与七大调式（7 种）**：Ionian（自然大调）· Dorian · Phrygian · Lydian · Mixolydian · Aeolian（自然小调）· Locrian
- **和声与旋律小调族（6 种）**：和声小调 · 爵士旋律小调 · 弗里吉亚属音阶（HM Mode 5）· 利底亚属音阶（MM Mode 4）· 变化音阶 Altered（MM Mode 7）· 和声大调
- **对称与爵士进阶（3 种）**：全音音阶（Whole Tone）· 半全减音阶（Half-Whole Diminished）· 全半减音阶（Whole-Half Diminished）
- **世界特色音阶（3 种）**：双重和声大调（Double Harmonic Major）· 日本平调子（Hirajoshi）· 阴旋法（In-Sen）

</details>

---

## 🏗️ 系统架构与音频管线

```mermaid
flowchart TB
    subgraph UI["🎨 表现层 · React 19 + Tailwind CSS 4（暗金黑曜石录音室美学）"]
        direction LR
        AppShell["App 顶层壳体<br/>音色 / 调弦 / 悬浮计时器"]
        LazyViews["7 大 React.lazy 懒加载工坊<br/>音阶 · 把位 · 八大师 · 指板 · 级数 · 五度圈 · 日程"]
        SVGKit["高精度交互可视化组件<br/>Fretboard · FullSongTablature · ChordDiagram · TunerModal"]
        AppShell --> LazyViews
        LazyViews --> SVGKit
    end

    subgraph Core["📐 纯函数乐理与数据内核 · TypeScript"]
        direction LR
        Theory["music-theory & tunings<br/>十二平均律 A4=440Hz · 严格等音拼写"]
        Harmony["scales · chords · positions · circle-of-fifths<br/>24 音阶 · CAGED/3NPS · 顺阶指法校验"]
        Masters["master-styles & master-songs<br/>8 位传奇大师 · 8 首完整全谱 · 32 条乐句"]
    end

    subgraph Audio["🔊 零后端 Web Audio DSP 与采样引擎"]
        direction LR
        Samples["public/samples/*.mp3<br/>100 份本地真实多采样 15.4 MB"]
        Sampler["GuitarAudioEngine<br/>重采样 · 推弦/滑音/Rake/LFO 颤音"]
        AmpFX["9 路箱头效果链 & 混响总线<br/>4x 过采样软削波 + 鼓组/贝斯伴奏"]
        Samples --> Sampler --> AmpFX
    end

    subgraph Tuner["🎙️ 实时麦克风拾音校音管线"]
        direction LR
        MicStream["getUserMedia 原生无降噪流"]
        YIN["4096 点 YIN CMNDF + 抛物线插值<br/>65 Hz - 1100 Hz · ±1¢ 精度"]
        MicStream --> YIN
    end

    UI --> Core
    UI --> Audio
    UI --> Tuner
    Core --> Audio
```

---

## 🚀 快速开始

### 环境要求

- **Node.js** `>= 20`（推荐 `22+` / `24+`）
- **包管理器**：`npm`（项目附带 `package-lock.json`）
- **浏览器**：推荐最新版 Chrome / Edge / Safari / Firefox（使用麦克风实时校音需允许浏览器麦克风权限）

### 本地运行

```bash
# 1. 克隆仓库
git clone https://github.com/88slash/fuck-guitar.git
cd fuck-guitar

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器（Vite HMR）
npm run dev
```

启动后在浏览器访问终端打印的本地地址（默认 `http://localhost:5173`）即可开始练琴。

### 常用开发命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动 Vite 本地开发服务器（毫秒级热更新） |
| `npm run build` | 执行 TypeScript 类型检查（`tsc -b`）并构建生产包至 `dist/` |
| `npm run preview` | 本地预览生产构建产物 |
| `npm run lint` | 使用 Oxlint 执行极速静态代码与 Hooks 规范检查 |

---

## 📂 项目目录结构

```text
fuck-guitar/
├── public/
│   └── samples/                    # 100 份本地真实多采样 MP3（15.4 MB）
│       ├── acoustic/               # 37 音半音级钢弦木吉他采样
│       ├── bass/                   # 17 音电贝斯采样
│       ├── electric/               # 17 音电吉他采样
│       └── nylon/                  # 29 音古典尼龙弦采样
├── scripts/
│   └── verify-theory.ts            # 乐理、指板、顺阶和弦与全谱自动化验算脚本
├── src/
│   ├── components/                 # 高精度通用可视化组件
│   │   ├── Fretboard.tsx           # 混合对数品距 0-22 品交互指板 SVG
│   │   ├── FullSongTablature.tsx   # Guitar Pro 风格多行全曲六线谱
│   │   ├── InteractiveTablature.tsx# 经典短句逐音精雕交互六线谱
│   │   ├── ChordDiagram.tsx        # 动态校验吉他和弦指法图
│   │   └── TunerCalibrationModal.tsx # 实时麦克风校音 / 标准音 / YIN 自检弹窗
│   ├── core/                       # 乐理内核与 DSP 音频引擎
│   │   ├── audio-engine.ts         # 多采样、箱头效果链、技法合成、鼓贝斯伴奏引擎
│   │   ├── music-theory.ts         # 十二平均律频率、MIDI 与严格等音拼写
│   │   ├── scales.ts               # 24 种音阶、5-Box / 3NPS / 模进生成器
│   │   ├── chords.ts               # 12 调顺阶和弦与验证把位生成器
│   │   ├── positions.ts            # CAGED 骨架与五声斜向串联算法
│   │   ├── circle-of-fifths.ts     # 五度圈拓扑与高音谱表调号坐标
│   │   └── tunings.ts              # 5 套标准及特殊调弦物理参数
│   ├── data/
│   │   ├── master-styles.ts        # 8 位传奇大师档案与 32 条招牌短句数据
│   │   └── master-songs.ts         # 8 首 12-16 小节完整实战全谱与伴奏轨
│   ├── features/                   # 七大懒加载工坊模块视图
│   │   ├── scales/                 # 音阶工坊
│   │   ├── positions/              # 把位工坊
│   │   ├── styles/                 # 八大传奇大师风格工坊
│   │   ├── fretboard/              # 指板四维特训
│   │   ├── degrees/                # 级数和声与相对音感耳训
│   │   ├── circle-of-fifths/       # 交互式五度圈大师工坊
│   │   └── routine/                # 自定义练习日程与 7 日统计
│   ├── hooks/
│   │   ├── useAudioEngine.ts       # 音频状态与采样包就绪订阅 Hook
│   │   ├── useMicTuner.ts          # 4096 点 YIN 实时麦克风基频拾音 Hook
│   │   └── usePracticeRoutine.ts   # 练习日程持久化、模板与跨模块计时 Hook
│   └── App.tsx                     # 顶层录音室壳体与懒加载路由编排
├── index.html
├── package.json
└── vite.config.ts
```

---

## 🧪 声学与乐理硬核实现细节

<details>
<summary><strong>点击查看底层算法与声学工程设计</strong></summary>

1. **YIN 累积均值归一化差分算法（CMNDF）**
   - 实时拾音与采样自检均在时域计算差分函数 $d(\tau)$ 并进行累积均值归一化 $d'(\tau)$，搜索首个低于阈值的局部极小值，有效避免吉他强二次谐波导致的八度误判；
   - 通过三点抛物线插值将基频估计细化至亚采样级别，在标准 44.1 / 48 kHz 采样率下稳定达到 **±1 音分** 精度。
2. **混合对数品距模型**
   - 物理品距按十二平均律公式 $1 - 2^{-n/12}$ 递减，但在网页横屏下 18–22 品会过于拥挤；
   - `Fretboard.tsx` 将 **55% 物理对数比例** 与 **45% 线性均分比例** 融合，既保持视觉上的真实吉他透视感，又保证全指板每一品点击精准不误触。
3. **跨模块音频防重叠与即时静默**
   - `GuitarAudioEngine` 全量追踪所有在播 `AudioScheduledSourceNode`（含采样音符、LFO 颤音振荡器、鼓组与贝斯），切换模块或停止示范时瞬时释放资源，杜绝“串音鬼畜”。
4. **浏览器控制台声学自检接口**
   - 在运行页面打开 DevTools 控制台执行 `await window.__verifyGuitarAudioPacks()`，即可一键加载全部 4 套采样包并输出各包期望频率、YIN 实测基频与八度补偿报告。

</details>

---

## 🛠️ 技术栈

| 领域 | 选型 | 说明 |
| :--- | :--- | :--- |
| 前端框架 | **React 19.3** + **TypeScript 7** | 全函数组件、严格类型定义、`React.lazy` 模块级代码分割 |
| 构建与校验 | **Vite 8.4** + **Oxlint 1.97** | 极速冷启动、HMR 与 Rust 驱动的静态 lint 检查 |
| 样式与图标 | **Tailwind CSS 4.3** + **Lucide React** | 暗金黑曜石录音室视觉体系，零冗余 CSS |
| 音频与 DSP | **原生 Web Audio API** + 本地多采样 MP3 | 零后端依赖，自定义箱头失真/延迟/混响/技法自动化与 YIN 算法 |

---

## 🤝 参与贡献

欢迎吉他手、乐理爱好者与前端/音频工程师提交 Issue 或 Pull Request：

- 新增传奇大师风格档案、完整全谱或特色乐句（`src/data/`）
- 扩展特殊调弦（如 7 弦、Open D、Baritone 等）或新音阶体系（`src/core/`）
- 优化箱头脉冲响应（Cabinet IR）与移动端触控指板体验

---

<div align="center">

**如果这个项目帮你打通了指板的任督二脉，欢迎点一个 ⭐ Star！**

*Keep Practicing. Make Your Guitar Sing.* 🎸

</div>
