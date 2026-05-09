# Summarize Selection (Firefox)

Right-click selected text → **Summarize selection** → popup appears next to your cursor with an OpenAI-generated summary.

## Install

### Option A: Signed `.xpi` (recommended)

Download the latest signed `.xpi` from [`dist/`](./dist/) and drag-drop it onto a Firefox window. Works on regular Firefox — the AMO signature is enough.

Then open the extension's preferences (`about:addons` → Summarize Selection → Preferences) and enter your API key.

### Option B: Temporary load (for development)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…**.
3. Pick `manifest.json`. The extension goes away when Firefox restarts.

## Configure

`about:addons` → **Summarize Selection** → **Preferences**:

- **API base URL** — `https://api.openai.com/v1`, or any OpenAI-compatible endpoint (Groq, local Ollama at `http://localhost:11434/v1`, etc.). The extension appends `/chat/completions`.
- **Model** — e.g. `gpt-4o-mini`.
- **API key** — your key. Stored in `browser.storage.local`, scoped to this extension.
- **System prompt** — tweak to control summary style.

## Build & sign (maintainer)

Requires Node and an [AMO API key pair](https://addons.mozilla.org/developers/addon/api/key/) (free, just log in with a Mozilla account).

```sh
npm install
export WEB_EXT_API_KEY="user:1234567:89"     # JWT issuer
export WEB_EXT_API_SECRET="abcdef..."         # JWT secret
npm run sign
```

`web-ext` uploads the extension to AMO, waits for automated review, downloads the signed `.xpi` into `web-ext-artifacts/`, then you can move it to `dist/` and commit.

The unlisted channel means it's signed-but-not-publicly-listed on AMO. Anyone can install the resulting `.xpi`.

## Files

- `manifest.json` — MV3 manifest.
- `background.js` — context menu wiring + API call.
- `content.js` — Shadow-DOM popup rendered at the click position.
- `options.html` / `options.js` — config UI.

## Security notes on the API key

WebExtensions has no OS keystore. The key is stored in `browser.storage.local`:

- Scoped to this extension; not exposed to web pages, content scripts, or other extensions.
- Not synced to any account (`storage.local`, not `storage.sync`).
- Read only by the background script when making the API request.

Anyone with read access to your Firefox profile directory can still recover it. Use a scoped/limited key and revoke it if your profile is compromised.
