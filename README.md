# Summarize Selection (Firefox)

Right-click selected text → **Summarize selection** → popup appears next to your cursor with an OpenAI-generated summary.

## Install (temporary, for development)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…**.
3. Pick `manifest.json` from this folder.
4. Open the extension's options (Add-ons Manager → Summarize Selection → Preferences) and set your API key, base URL, and model.

## Files

- `manifest.json` — MV3 manifest (event-page background script for Firefox).
- `background.js` — context-menu wiring + API call.
- `content.js` — renders the popup at the right-click position using a Shadow DOM.
- `options.html` / `options.js` — config UI.

## Security notes on the API key

WebExtensions has no OS keystore. The key is stored in `browser.storage.local`:

- Scoped to this extension; not exposed to web pages, content scripts, or other extensions.
- Not synced to any account (`storage.local`, not `storage.sync`).
- Read only by the background script when making the API request.
- The options input is a password field with reveal/clear controls.

Anyone with read access to your Firefox profile directory can still recover it. Use a scoped/limited key and revoke it if the profile is compromised.

## Configuring a non-OpenAI endpoint

Set "API base URL" to anything OpenAI-compatible (e.g. `https://api.groq.com/openai/v1`). The extension appends `/chat/completions`.
