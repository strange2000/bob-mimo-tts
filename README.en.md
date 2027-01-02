# Bob × MiMo TTS

<p align="center">
  <img src="assets/banner.svg" alt="A Bob plugin that brings Xiaomi MiMo TTS into Bob's speech synthesis" width="100%">
</p>

<p align="center">
  <a href="README.md"><img alt="用中文阅读" src="https://img.shields.io/badge/%E4%B8%AD%E6%96%87-30363d?style=for-the-badge&amp;logo=googletranslate&amp;logoColor=white"></a>
  <a href="README.en.md"><img alt="Read in English" src="https://img.shields.io/badge/ENGLISH-2f81f7?style=for-the-badge&amp;logo=googletranslate&amp;logoColor=white"></a>
</p>

<sub>中文版 (Chinese): [README.md](README.md) — use the button above, or this link.</sub>

<p align="center">
  <img alt="license MIT" src="https://img.shields.io/badge/license-MIT-3fb950?style=flat-square">
  <img alt="Bob 0.5.0 or newer" src="https://img.shields.io/badge/Bob-%E2%89%A50.5.0-2f81f7?style=flat-square">
  <img alt="zero dependencies" src="https://img.shields.io/badge/dependencies-0-2f81f7?style=flat-square">
  <img alt="platform macOS" src="https://img.shields.io/badge/platform-macOS-8b9498?style=flat-square">
  <img alt="version 0.1.5" src="https://img.shields.io/badge/version-0.1.5-d29922?style=flat-square">
</p>

**A Bob plugin that brings Xiaomi MiMo TTS into Bob's speech synthesis: put in your API Key, then read any text aloud from Bob.**

No Docker, no always-on local proxy, no middleman for your API Key — the plugin calls Xiaomi's official `api.xiaomimimo.com` directly and hands the audio base64 straight to Bob for playback.

> ⚠️ **The API Key is yours.** This plugin only reads `$option.apiKey` inside your local Bob process and sends the request to Xiaomi's official domain. No key is hard-coded in the source, and nothing is sent to a third party. Get a key from the official console and enter it in Bob's plugin settings.

📄 **Fully bilingual.** Every document exists twice — `README.md` (中文) and `README.en.md` (English) — with switchers at the top of both.

---

## 📦 What it is

| Item | Detail |
|---|---|
| Plugin type | Bob speech synthesis (TTS) plugin |
| Integration | Direct connection to the Xiaomi MiMo TTS official API |
| Bob compatibility | **0.5.0 and newer** (tested and confirmed audible on Bob 0.10.3) |
| Runtime dependencies | None. Only Bob's built-in `$http` / `$option` APIs |
| License | MIT |

The `plugin/` directory is the plugin itself (just `info.json` + `main.js`); `releases/` holds the packaged `.bobplugin`, ready to install.

---

## 📖 How to use

### 1. Get an API Key

Apply for a key in the Xiaomi MiMo open-platform console:

- Console: <https://platform.xiaomimimo.com>
- Official API docs: <https://mimo.mi.com/docs/zh-CN/api/audio/tts-post>

### 2. Install the plugin

Pick one:

- **Packaged build (recommended)**: download the latest `bob-mimo-tts.bobplugin` from [Releases](../../releases) and double-click to import it into Bob;
- **From source**: drag the whole `plugin/` directory into Bob's plugin manager, or choose "Import plugin from folder" in Bob.

### 3. Configure it

In Bob → Settings → Plugins → MiMo TTS, fill in:

| Option | What to enter |
|---|---|
| Provider (`provider`) | Default **Xiaomi MiMo Cloud**; switch in one click to **Local Compatible Server** (e.g. [Koe TTS Panel](https://github.com/strange2000/koe-tts-panel), no key needed) or **Custom Endpoint** while preserving your MiMo API Key (or add two Bob service instances of this plugin for simultaneous cloud + local) |
| API Key | The key from step 1 (optional in local mode). The field is masked; the eye icon toggles visibility |
| Local / Custom Endpoint | Optional. Defaults to `http://127.0.0.1:18765` in local mode (auto-appends `/v1/chat/completions`) |
| Model ID | Default `mimo-v2.5-tts`. If the console tells you to use another TTS model ID, change it here |
| Voice | Default `mimo_default`; also 冰糖 / 茉莉 / 苏打 / 白桦 / Mia / Chloe / Milo / Dean |
| Style instruction | Optional. E.g. "gentle, slow" or dialect names; leave blank to let the model infer the tone |
| Audio format | `mp3` (recommended default — Bob decodes base64 audio as MP3, and Koe TTS Panel v0.2.0+ natively encodes pure-Rust MP3) or `wav` |

### 4. Speak

Trigger speech synthesis in Bob as usual (query text → TTS). The plugin puts the text in an assistant message, the style instruction in a user message, and sends both to the MiMo TTS API.

---

## 🗺️ Ecosystem map

```
Your Mac
└── Bob 0.5.0+
    └── MiMo TTS plugin (plugin/)
        ├── info.json   option definitions: API Key / model / voice / style / format
        └── main.js     tts() POSTs the text to Xiaomi and gets base64 audio back
                              │
                              ▼
                  https://api.xiaomimimo.com/v1/chat/completions
                              │
                              ▼
                       Xiaomi MiMo TTS service
```

There are no third-party libraries, no network calls outside `fetch`, and no local file reads/writes in `main.js`; everything goes through Bob's `$http.request` and `$option`.

---

## 🎛️ Options at a glance

| Option | identifier | Default | Values |
|---|---|---|---|
| API Key | `apiKey` | empty | your MiMo key |
| Model ID | `model` | `mimo-v2.5-tts` | any string — use what the console actually supports |
| Voice | `voice` | `mimo_default` | `mimo_default` / 冰糖 / 茉莉 / 苏打 / 白桦 / Mia / Chloe / Milo / Dean |
| Style instruction | `style` | `自然、清晰的朗读语气` | any natural-language instruction |
| Audio format | `format` | `mp3` | `mp3` / `wav` |

---

## 🧭 Troubleshooting

- On Bob < 1.8.0 the API Key field is not masked (the `secure` field requires Bob 1.8.0+); functionality is unaffected. Upgrade Bob if you mind.

### 🩺 Symptom: "This plugin requires Bob 1.8.0 or newer" on install

- 🔍 **Check**: you are installing the old v0.1.0 package, whose `info.json` says `minBobVersion: 1.8.0`.
- 🛠️ **Minimal fix**: use the **v0.1.2+** package in `releases/`; `minBobVersion` is down to `0.5.0` and 1.8.0-only fields were removed.
- 📄 **Case**: Bob 0.10.3 refused v0.1.0; v0.1.1 and later install fine.

### 🩺 Symptom: "Please enter your MiMo API Key in the plugin settings first"

- 🔍 **Check**: `$option.apiKey` is empty or has leading/trailing spaces.
- 🛠️ **Minimal fix**: in Bob → Settings → Plugins → MiMo TTS, paste the key and trim the spaces.
- 📄 **Case**: a masked (dotted) input is normal; the eye icon toggles the plain text for verification.

### 🩺 Symptom: "MiMo TTS returned HTTP 401 / 403"

- 🔍 **Check**: the key is invalid/expired, or the current console cluster does not match the model ID.
- 🛠️ **Minimal fix**: verify the key status in the console; if told to switch models, change the "Model ID" option.
- 📄 **Case**: Xiaomi's docs previously announced the retirement of some V2.5 *text* models; use the TTS model ID that the console actually accepts.

### 🩺 Symptom: "MiMo TTS returned no audio base64"

- 🔍 **Check**: the API response shape changed, or streaming was accidentally enabled (this plugin uses `stream: false`).
- 🛠️ **Minimal fix**: upgrade to the latest plugin; inspect `$http`'s `rawData` in Bob's console and compare with the official docs at `choices[0].message.audio.data`.
- 📄 **Case**: the official non-streaming path is `choices[0].message.audio.data` (base64); streaming uses `choices[0].delta.audio.data`, which this plugin does not use.

### 🩺 Symptom: "Failed to request MiMo TTS" with a `code`

- 🔍 **Check**: Bob 0.10.3's `$http.error` is the legacy shape (`localizedDescription` etc.); newer versions use `message` etc. The plugin handles both.
- 🛠️ **Minimal fix**: check that `api.xiaomimimo.com` is reachable; if it still fails, paste the full error text into an Issue.
- 📄 **Case**: the plugin's `netErrorText()` reads `message / localizedDescription / localizedFailureReason / code` in order, so no version difference hides the message.

---

## ✅ Self-check

- [x] Installed and confirmed audible on Bob 0.10.3
- [x] Compatible with Bob 0.5.0+ (does not use `pluginTimeoutInterval()` from 1.6.0+, nor `textConfig` / `isKeyOption` from 1.8.0+)
- [x] Zero third-party dependencies; only Bob's built-in APIs
- [x] API Key is read only inside Bob's process, never written in cleartext in the source
- [x] API Key field is masked (Bob's native text field does this; the eye icon toggles it)
- [x] Actionable Chinese error messages

---

## 🤝 Links

- Official API docs: <https://mimo.mi.com/docs/zh-CN/api/audio/tts-post>
- Xiaomi MiMo open platform: <https://platform.xiaomimimo.com>
- Bob: <https://bobtranslate.com>
- Bob plugin dev docs: <https://bobtranslate.com/plugin/quickstart/tts.html>

Issues and PRs are welcome. When filing an Issue, include **your Bob version, macOS version, model ID, and the error text** (never your API Key).

---

## 🔨 Development

```bash
# After editing files under plugin/, rebuild the package
cd plugin
zip -j ../releases/bob-mimo-tts.bobplugin info.json main.js
```

A `.bobplugin` is just a zip; compress the files from *inside* `plugin/`, not the `plugin/` folder itself.

---

## 📄 License

MIT — see [LICENSE](LICENSE).
