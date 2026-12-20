# 微粒（Pulvis）—— CsModular 颗粒合成插件

<div align="center">

[English](README.md) · **简体中文** · [Русский](README.ru.md)

</div>

<p align="center"><a href="https://pulvis.cnquake.xyz/"><img src="assets/pulvis-header-zh-CN.png" width="760" alt="微粒颗粒合成，墨点绘成的声音山形"></a></p>

<p align="center"><strong>把时间停驻，让音色生长。</strong></p>

<p align="center"><strong>为 CsModular 打造的原创 Csound 颗粒合成插件库，包含三个独立模块。</strong></p>

## 安装与卸载

[Pulvis 0.0.7](release-notes/0.0.7.md) 开发版仅适用于 [CsModular 0.2.2](https://github.com/gleb812/csmodular/releases/tag/v0.2.2)。下方提供的是已发布的 Pulvis 0.0.6，仅适用于 CsModular 0.2.0。两个版本都无需给宿主打补丁。

请先下载并安装官方 CsModular 0.2.0 桌面版。点击图片打开宿主发布页。

<p align="center"><a href="https://github.com/gleb812/csmodular/releases/tag/v0.2.0"><img src="assets/downloads/csmodular-host.png" width="231" alt="CsModular 0.2.0 桌面版"></a></p>

安装完宿主后关闭 CsModular，再按系统和处理器选择 Pulvis 0.0.6 安装包。

<p align="center">
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-windows-x64.exe"><img src="assets/downloads/windows-x64.png" width="231" alt="下载 Pulvis 0.0.6 · Windows x64"></a>
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-windows-arm64.exe"><img src="assets/downloads/windows-arm64.png" width="231" alt="下载 Pulvis 0.0.6 · Windows ARM64"></a>
</p>

在 Windows 上双击下载的 `.exe` 并按提示安装。安装器会自动定位当前用户的“文档”模块库。Intel 或 AMD 电脑选 x64，Windows on Arm 设备选 ARM64。

<p align="center">
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-macos-arm64.pkg"><img src="assets/downloads/macos-arm64.png" width="231" alt="下载 Pulvis 0.0.6 · macOS Apple Silicon"></a>
  <a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-macos-x64.pkg"><img src="assets/downloads/macos-x64.png" width="231" alt="下载 Pulvis 0.0.6 · macOS Intel"></a>
</p>

在 macOS 上双击下载的 `.pkg` 并按提示安装。M 系列 Mac 选 Apple Silicon，Intel Mac 选 Intel。

<p align="center"><a href="https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-linux-x64.deb"><img src="assets/downloads/linux-x64.png" width="231" alt="下载 Pulvis 0.0.6 · Linux amd64"></a></p>

在 Linux 桌面上双击下载的 `.deb`，打开软件安装器后选择“安装”。如果桌面环境不支持打开本地 `.deb` 文件，Debian 或 Ubuntu 用户可在下载目录运行：`sudo apt install ./Pulvis-0.0.6-linux-x64.deb`。

Pulvis 0.0.6 安装器只接受 CsModular 0.2.0，并将面板、OLED、模块菜单运行时和 Sample WAV 加载器安装到当前用户系统解析的“文档/CsModular/libraries/pulvis”。安装不会修改 CsModular 应用包、源码或全局模块索引。宿主版本不符时，安装器会提供对应的 CsModular 或 Pulvis 下载按钮。运行时会预加载宿主固定版本的 Csound 模块以缩短首次播放等待；网络较慢或受限时，冷启动仍可能变慢。

兼容版本安装后，重新打开 CsModular 并按**空格键**，模块浏览器应在 **Pulvis** 下列出三个模块。载入模块后，Pulvis 面板和 OLED 会接入宿主，模块右键菜单中也会显示 Pulvis 的显示选项。

Pulvis 0.0.6 · [源码包](https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/Pulvis-0.0.6-source.zip) · [SHA256SUMS.txt](https://github.com/NJyutong/csmodular-pulvis/releases/download/v0.0.6/SHA256SUMS.txt) · [历史版本](https://github.com/NJyutong/csmodular-pulvis/releases)

<details>
<summary>卸载</summary>

卸载时，Windows 使用系统的“已安装的应用”，macOS 在终端运行 `sudo pulvis-install auto-uninstall`，Debian/Ubuntu 运行 `sudo apt remove pulvis`。

</details>

## 包含模块

- **微粒 · 颗粒冻结（Grain Freeze）** — 实时音频颗粒处理与声音冻结效果器。支持 8 秒实时环形录音、时间回看、干湿混音与反馈，并可将当前纹理捕捉为私有快照，同时继续录入新声音。
- **微粒 · 颗粒采样（Grain Sample）** — 独立 WAV 颗粒采样乐器，提供 8 个采样槽。导入自己的 WAV 音频后，可正向或反向自动扫描、自由移调、切碎节奏或拉出绵长氛围铺底。
- **微粒 · 颗粒振荡器（Grain Osc）** — 无需音频输入的独立颗粒合成器。内置正弦、三角、锯齿、方波四种抗混叠波形，支持相位扭曲、相位抖动与立体声颗粒云。

三个模块共用原创 64 声部 Csound 颗粒引擎，配备实时波形与频谱显示、可叠加控制率 CV 调制插孔，并支持简体中文、俄语和英语三种界面语言。

播放时，颗粒振荡器显示载波和输出波形，颗粒冻结显示录音或已捕捉的快照，颗粒采样显示所选槽位的 WAV。左图的光点和色带标出活动颗粒的读取位置与范围。振荡器左图下方的横条显示实际颗粒时长。

## 快速上手

1. 打开 **CsModular**，按空格键（或右键空白画布）打开模块列表，即可看到自动添加的 **Pulvis** 库（包含 `Pulvis Grain Freeze`、`Pulvis Grain Sample`、`Pulvis Grain Osc`）。
2. **立刻发声：** 放入 **微粒 · 颗粒振荡器**，将右下角 `左` / `右` 输出接到 **Outs2** 的左右输入，调低音量后点击 **▶** 播放。
3. **体验示例工程：** 通过宿主加载按钮打开 `Documents/CsModular/libraries/pulvis/examples/pulvis-demo.json`，即可直接试听 **颗粒振荡器 → 颗粒冻结 → Outs2**，旁边还放好了待导入 WAV 的 **颗粒采样**。
4. **冻结实时声音（颗粒冻结）：** 接入音频输入并录音后，将 `冻结` 切为 **冻结**，点击 **捕捉快照** 并将 `播放来源` 切至 **快照**，即可播放这段声音。将录音切回 **录入** 后，仍可播放之前的快照。
5. **导入自己的 WAV（颗粒采样）：** 点击顶部 `#1`–`#8` 槽位（或调节 `采样槽` 旋钮），在空槽中直接点击 **导入 WAV…** 按钮（已加载的槽位可通过右键菜单替换 WAV），再将左右输出接到 **Outs2**。

### 模块右键菜单（右键点击模块标题栏）

- 右键模块标题栏，选择 **显示左声道频谱**。要切回振荡器波形、冻结模块的录音或快照、或当前 WAV 的波形，再次右键选择 **显示音源**。每个模块可以单独切换。
- OLED 右侧使用固定 500 毫秒时间轴。密度决定相邻颗粒起点的间距，粒长决定每个窗的宽度，右上方依次显示间距和时长（毫秒）。播放时显示 Csound 生效的数值，包括 CV 和节拍同步。振荡器音高越高，同样时长内显示的周期越多。
- **语言：** 一键切换所有微粒面板与模块菜单为 **简体中文**、**Русский**、**English** 或 **默认（英语）**（偏好保存在本机）。CsModular 宿主界面仅支持英语，因此默认语言为英语；宿主主模块浏览器也保持英文。
- **面板颜色：** 提供 32 种哑光配色自定义模块外观，点击 **↺ 跟随主题** 即可立即恢复默认深灰配色。
- **便携工程：** 选择 **导出便携工程…**，将工程和使用到的 WAV 打包为一个 `.pulvispack` 文件。换电脑后选择 **打开便携工程…** 即可恢复。
- **关于：** 查看插件版本、项目网址、版权与 GPL-3.0 许可证。
- **0.0.6 底层引擎全面升级与右键扩展：** 后端 Csound 颗粒合成核心已全面升级（统一 128 槽位无分支声部池、预计算汉宁/布莱克曼窗查表、瞬时包络权重归一化、零谐波软膝反馈限幅，以及省电 Eco 档最高 `3.88×` 提速）。右键菜单支持音高量化（**相对音程**或**锁定到调**主音与音阶；颗粒采样支持按槽设置**采样原音与微调**）、宿主 **节拍同步**（`1/1`–`1/32`）、颗粒冻结独有的 **湿声音色**，以及 **性能模式**（默认按设备硬件 **自动** 选档，亦可手动切换均衡 / 省电 Eco / 录音室 HQ）。按住 `Alt` 点击旋钮或数值框可直接键盘输入精确数值。

### 在 CsModular 0.2.2 里使用 Pulvis 0.0.7

打开示例工程后，在宿主命令行输入 `get 1:*` 可查看 Grain Osc 的参数，`set 1:1 24` 可将密度设为 24，`lsio 1` 可查看端口别名。其他工程请把 1 换成实际模块编号。

**自定义波表**需要宿主提供 `ft` 和 `ftls` 命令。官方 v0.2.2 发布版仍使用四种内置波形。在具备波表接口的构建中，先停止播放，选一个空槽。例如第 3 槽为空时，输入 `ft 3 0 2048 10 1 0.5` 创建波表 1003。右键单击 Grain Osc 标题栏，选择 **工程波表 → WT 1003**。选择会随工程保存。转动 **波形（Wave）** 旋钮即可切回内置波形。

播放时可以直接切换已有波表。新建或修改波表可能让宿主重启 Csound，清空 Grain Freeze 的录音和快照，建议在录音前完成。

## 参数说明

旋钮和选择器旁的小插孔均为叠加型控制率 CV 输入。所有模块均可在 Voice 和 FX 层使用（注意相连模块需在同一层）。双击旋钮可恢复默认值，按住 **Shift** 拖动可微调。

| 参数 | 范围 / 作用 | CV = 1 叠加量 |
|---|---|---|
| **颗粒/秒** | 触发密度：冻结/采样 `0–24` 粒/秒，振荡器 `0–48` 粒/秒；为 `0` 时等待现有颗粒自然结束 | 满量程（`+24` 或 `+48`） |
| **粒长 ms** | 单个颗粒时长（`2–400 ms`） | `+200 ms` |
| **回看位置 / 采样位置 / 相位扭曲** | 冻结：回溯最多 8 秒录音 · 采样：WAV 读取位置 · 振荡器：波形周期相位扭曲（`0` 为纯净原波） | 满行程 / 满深度 |
| **回看抖动 / 位置抖动 / 相位抖动** | 每个颗粒起始位置的随机偏移（振荡器为起始相位随机偏移） | 满行程 / 1 周期 |
| **音高（半音） / 音高（0=A3）** | 移调范围 `−48` 至 `+48` 半音（振荡器 `0 = 220 Hz`） | `+12` 半音 |
| **音高抖动 st** | 每颗粒对称随机音高偏移（`0–24` 半音） | `+12` 半音 |
| **颗粒包络** | 颗粒窗函数：**汉宁窗**、**三角窗** 或 **布莱克曼窗** | `+2` |
| **播放方向** *（冻结 / 采样）* | **正向** 或 **反向** 播放颗粒 | 反向 |
| **声像 / 声像扩展** | 左右声像定位与随机立体声展宽（最大 `±0.5`） | 满行程 |
| **冻结 / 锁定位置 / 锁定扭曲** | 冻结：**录入 / 冻结** 环形缓冲 · 采样：**跟随 / 锁定** 位置与扫描 · 振荡器：**跟随 / 锁定** 扭曲深度 | 冻结 / 锁定 |
| **时间散布 %** | 触发时刻随机化（`0–100%`，最多偏移 `±45%` 间隔且平均粒速不变） | `+100%` |
| **随机种子** | 可复现的随机序列种子（`0–65534`，各实例独立） | — |
| **输出电平 dB** | 输出增益（`−24` 至 `+12 dB`；冻结默认 `−3 dB`，采样/振荡器默认 `−12 dB`） | `+12 dB` |
| **干湿比** *（颗粒冻结）* | 干声与颗粒湿声比例（`0–127`） | 100% 湿声 |
| **播放来源** *（颗粒冻结）* | 在 **实时** 环形缓冲与 **快照** 之间切换 | — |
| **捕捉快照** *（颗粒冻结）* | 将当前实时缓冲复制为该模块私有快照 | — |
| **反馈** *（颗粒冻结）* | 录音时将湿声颗粒回送缓冲（`0–0.95`，峰值限制在 `±1`） | `+0.25` |
| **采样槽** *（颗粒采样）* | 选择 1–8 号会话 WAV 采样槽 | — |
| **扫描 %/秒** *（颗粒采样）* | 自动遍历采样文件的速度（每秒 `−100%` 至 `+100%`） | `+100%/秒` |
| **波形** *（颗粒振荡器）* | 选择内置波形：**正弦**、**三角**、**锯齿**、**方波** | — |

## WAV 支持与使用提示

- 如果面板有波形却听不到声音，请启动播放、打开 **Outs2** 的输出开关，并沿连线检查左右输入。只接一路时，只有对应声道出声。颗粒采样需要选中已有 WAV 的槽位。颗粒冻结要先录入声音并 **捕捉快照**，才能播放快照。
- **支持格式：** 采样率 `8–192 kHz`，单声道或立体声（立体声读取左声道），PCM 8/16/24/32 位、IEEE float 32/64 位以及标准 `WAVE_FORMAT_EXTENSIBLE`。不支持 RF64 与大端序 WAV。
- **大小限制：** 单个 WAV 最大 **256 MiB**、最长 **5 分钟**；单次运行累计最多 **512 MiB** 源文件与 **4,800 万** 解码单声道帧。
- **会话机制：** 所有颗粒采样模块共享导入的 WAV；浏览器存储可用时，插件会将 WAV 保存在本机。工程保存内容哈希清单，在同一设备重开时自动恢复匹配的文件。若文件缺失，可用 **重新定位原 WAV…** 按哈希核对，也可选择 **替换缺失 WAV…** 明确改用其他文件。普通工程 JSON 不包含 WAV 音频；要带到另一台设备，请使用 **导出便携工程…**。插件不内置演示 WAV，空槽默认静音。
- **替换样本与快照：** 播放期间载入的 WAV 会先校验并等待停止播放后应用，因此不会因换样而重启音频。冻结快照会在当前播放期间保留，宿主音频引擎重启后清空。
- **性能建议：** 如复杂工程出现声音断续，可适当降低 **颗粒/秒**、**粒长 ms** 或减少同时运行的颗粒模块数量。

## 许可证

Copyright © 2026 Zhang Shengwei

Pulvis 采用 **[GNU 通用公共许可证第 3 版](LICENSE)**（仅限第 3 版，`GPL-3.0-only`）。上方的 0.0.6 安装包发布于此次许可变更之前，其许可条款见包内的 `LICENSE` 文件。

颗粒合成引擎由项目使用 Csound 独立编写，未使用第三方 DSP 代码或音频素材。Gleb Rogozinski 的 CsModular 界面代码、原安装器及其他组件的版权与许可声明见 [SOURCES.md](SOURCES.md)。
