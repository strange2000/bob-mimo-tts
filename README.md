# Bob × MiMo TTS

<p align="center">
  <img src="assets/banner.svg" alt="Bob 插件：把小米 MiMo TTS 接进 Bob 的语音合成" width="100%">
</p>

<p align="center">
  <a href="README.md"><img alt="用中文阅读" src="https://img.shields.io/badge/%E4%B8%AD%E6%96%87-30363d?style=for-the-badge&amp;logo=googletranslate&amp;logoColor=white"></a>
  <a href="README.en.md"><img alt="Read in English" src="https://img.shields.io/badge/ENGLISH-2f81f7?style=for-the-badge&amp;logo=googletranslate&amp;logoColor=white"></a>
</p>

<sub>English: [README.en.md](README.en.md) — use the button above, or this link.</sub>

<p align="center">
  <img alt="license MIT" src="https://img.shields.io/badge/license-MIT-3fb950?style=flat-square">
  <img alt="Bob 0.5.0 or newer" src="https://img.shields.io/badge/Bob-%E2%89%A50.5.0-2f81f7?style=flat-square">
  <img alt="zero dependencies" src="https://img.shields.io/badge/dependencies-0-2f81f7?style=flat-square">
  <img alt="platform macOS" src="https://img.shields.io/badge/platform-macOS-8b9498?style=flat-square">
  <img alt="version 0.1.5" src="https://img.shields.io/badge/version-0.1.5-d29922?style=flat-square">
</p>

**一个 Bob 插件，把小米 MiMo TTS 接进 Bob 的语音合成：填上 API Key，直接在 Bob 里朗读任意文本。**

不需要 Docker，不需要常驻本地代理，不需要把 API Key 交给任何中间层——插件直连小米官方 `api.xiaomimimo.com`，音频 base64 原样交给 Bob 播放。

> ⚠️ **API Key 是你的。** 本插件只在你本机的 Bob 进程里读 `$option.apiKey`，然后发请求到小米官方域名。源码里没有写死任何 Key，也不会把 Key 发到第三方。请从官方控制台申请，并在 Bob 插件设置里填写。

📄 **全量中英双语。** 每份文档都有中英两版，`README.md` / `README.en.md` 顶部互相链接，正文逐节对译。

---

## 📦 它是什么

| 项目 | 说明 |
|---|---|
| 插件类型 | Bob 语音合成（TTS）插件 |
| 接入方式 | 直连小米 MiMo TTS 官方 API |
| 兼容 Bob | **0.5.0 及以上**（已在 Bob 0.10.3 实测出声） |
| 运行时依赖 | 无。仅用 Bob 自带的 `$http` / `$option` API |
| 许可证 | MIT |

仓库里 `plugin/` 目录就是插件本体（只有 `info.json` + `main.js` 两个文件），`releases/` 里是打包好的 `.bobplugin`，下载即可安装。

---

## 📖 怎么用

### 1. 拿到 API Key

到小米 MiMo 开放平台控制台申请 Key：

- 控制台：<https://platform.xiaomimimo.com>
- 官方 API 文档：<https://mimo.mi.com/docs/zh-CN/api/audio/tts-post>

### 2. 安装插件

二选一：

- **安装打包版（推荐）**：从 [Releases](../../releases) 下载最新的 `bob-mimo-tts.bobplugin`，双击导入 Bob；
- **源码安装**：把本仓库 `plugin/` 目录整个拖进 Bob 的插件管理窗口，或在 Bob 里选择「从文件夹导入插件」。

### 3. 配置

在 Bob → 设置 → 插件 → MiMo TTS 里填：

| 选项 | 填什么 |
|---|---|
| 服务源 | 默认 **小米 MiMo 官方云端**；可一键切为 **本地离线兼容服务（如 [Koe TTS Panel](https://github.com/strange2000/koe-tts-panel)，免 Key）** 或 **自定义接口地址**，切换时不清空你的 MiMo API Key（也可在 Bob 中添加两个本插件实例分别跑云端与本地） |
| API Key | 第 1 步申请到的 Key（本地模式可留空或保留原 Key）。输入框是密文，右侧眼睛图标可切换显示 |
| 本地 / 自定义接口地址 | 可选。服务源选「本地离线」时留空默认 `http://127.0.0.1:18765`（自动补全 `/v1/chat/completions`） |
| 模型 ID | 默认 `mimo-v2.5-tts`。若控制台提示改用其它 TTS 模型 ID，直接改这里 |
| 音色 | 默认 `mimo_default`；可选 冰糖 / 茉莉 / 苏打 / 白桦 / Mia / Chloe / Milo / Dean |
| 风格指令 | 可选。如「温柔、慢速」「东北话」「粤语」；留空则由模型从文本自动判断语气 |
| 音频格式 | 推荐 `mp3`（默认；Bob 播放 base64 音频按 mp3 解码，本地 Koe TTS Panel v0.2.0+ 已原生支持 MP3 输出）；也提供 `wav` |

### 4. 朗读

Bob 里正常触发语音合成即可（查询文本 → TTS）。插件会把待合成文本放进 assistant 消息，风格指令放进 user 消息，再发给 MiMo TTS API。

---

## 🗺️ 生态地图

```
你的 Mac
└── Bob 0.5.0+
    └── MiMo TTS 插件 (plugin/)
        ├── info.json   选项定义：API Key / 模型 / 音色 / 风格 / 格式
        └── main.js     tts() 把文本 POST 到小米，取回 base64 音频
                              │
                              ▼
                  https://api.xiaomimimo.com/v1/chat/completions
                              │
                              ▼
                       小米 MiMo TTS 服务
```

`main.js` 里没有第三方库、`fetch` 之外的网络调用或本地文件读写；一切走 Bob 提供的 `$http.request` 和 `$option`。

---

## 🎛️ 选项速查

| 选项 | identifier | 默认值 | 可选值 |
|---|---|---|---|
| API Key | `apiKey` | 空 | 你的 MiMo Key |
| 模型 ID | `model` | `mimo-v2.5-tts` | 任意字符串，按控制台实际支持的填 |
| 音色 | `voice` | `mimo_default` | `mimo_default` / 冰糖 / 茉莉 / 苏打 / 白桦 / Mia / Chloe / Milo / Dean |
| 风格指令 | `style` | `自然、清晰的朗读语气` | 任意自然语言 |
| 音频格式 | `format` | `mp3` | `mp3` / `wav` |

---

## 🧭 排障

- Bob < 1.8.0 时 API Key 输入框不打码（`secure` 字段 1.8.0 才支持），功能不受影响；介意的话升级 Bob。

### 🩺 症状：安装时提示「该插件要求的最低 Bob 版本为 1.8.0」

- 🔍 **判据**：你装的是仓库里 v0.1.0 或更早的旧包，`info.json` 写了 `minBobVersion: 1.8.0`。
- 🛠️ **最小修法**：用 `releases/` 里的 **v0.1.2 及以上**包，`minBobVersion` 已降为 `0.5.0`，并去掉了 1.8.0 才有的字段。
- 📄 **案例**：Bob 0.10.3 装 v0.1.0 被拒；v0.1.1 起可装。

### 🩺 症状：报「请先在插件设置中填写 MiMo API Key」

- 🔍 **判据**：`$option.apiKey` 为空或前后带空格。
- 🛠️ **最小修法**：到 Bob → 设置 → 插件 → MiMo TTS，把 Key 粘进去，去掉首尾空格。
- 📄 **案例**：输入框是密文圆点属正常，右侧眼睛图标可切换明文核对。

### 🩺 症状：报「MiMo TTS 返回 HTTP 401 / 403」

- 🔍 **判据**：Key 无效、过期，或当前控制台集群与模型 ID 不匹配。
- 🛠️ **最小修法**：去控制台确认 Key 状态；若提示换模型，改「模型 ID」选项。
- 📄 **案例**：小米文档曾公告部分 V2.5 文本模型下线，TTS 模型 ID 以控制台实际可用为准。

### 🩺 症状：报「MiMo TTS 返回数据中没有音频 base64」

- 🔍 **判据**：API 返回结构变化，或误用了流式模式（本插件固定 `stream: false`）。
- 🛠️ **最小修法**：确认插件是最新版；看 Bob 控制台里 `$http` 返回的 `rawData`，对照官方文档检查 `choices[0].message.audio.data`。
- 📄 **案例**：官方非流式返回路径是 `choices[0].message.audio.data`（base64）；流式是 `choices[0].delta.audio.data`，本插件不用流式。

### 🩺 症状：报「请求 MiMo TTS 失败」且带 `code`

- 🔍 **判据**：Bob 0.10.3 的 `$http.error` 是旧结构（`localizedDescription` 等），新版是 `message` 等，插件已兼容两种。
- 🛠️ **最小修法**：检查网络能否访问 `api.xiaomimimo.com`；若仍失败，把完整错误文本贴到 Issue。
- 📄 **案例**：插件内 `netErrorText()` 依次读 `message / localizedDescription / localizedFailureReason / code`，不会因版本差异漏掉错误文本。

---

## ✅ 自查

- [x] Bob 0.10.3 实测安装成功、出声
- [x] 兼容 Bob 0.5.0+（不使用 1.6.0+ 的 `pluginTimeoutInterval()`，不使用 1.8.0+ 的 `textConfig` / `isKeyOption`）
- [x] 零第三方依赖，仅用 Bob 内置 API
- [x] API Key 只在 Bob 进程内读取，不明文写进源码
- [x] API Key 输入框为密文（Bob 原生 text 输入框自带，眼睛图标可切换）
- [x] 出错时给出可操作的中文提示

---

## 🤝 收录

- 官方 API 文档：<https://mimo.mi.com/docs/zh-CN/api/audio/tts-post>
- 小米 MiMo 开放平台：<https://platform.xiaomimimo.com>
- Bob 官网：<https://bobtranslate.com>
- Bob 插件开发文档：<https://bobtranslate.com/plugin/quickstart/tts.html>

欢迎 Issue 和 PR。提 Issue 时请附上 **Bob 版本、macOS 版本、模型 ID、错误文本**（不要贴 API Key）。

---

## 🔨 开发

```bash
# 改完 plugin/ 下的文件后重新打包
cd plugin
zip -j ../releases/bob-mimo-tts.bobplugin info.json main.js
```

`.bobplugin` 本质就是 zip；注意是进到 `plugin/` 目录里选文件压缩，不要直接压缩 `plugin/` 文件夹本身。

---

## 📄 许可证

MIT — 见 [LICENSE](LICENSE)。
