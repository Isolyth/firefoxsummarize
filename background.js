const MENU_ID = "summarize-selection";

const DEFAULTS = {
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  apiKey: "",
  systemPrompt:
    "You are a concise summarizer. Produce a tight summary of the user's text. Preserve key facts, drop filler. Plain text only, no preamble."
};

browser.runtime.onInstalled.addListener(() => {
  browser.contextMenus.create({
    id: MENU_ID,
    title: "Summarize selection",
    contexts: ["selection"]
  });
});

browser.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  const selection = (info.selectionText || "").trim();
  if (!selection) return;

  await sendToTab(tab.id, { type: "summarize:loading" });

  try {
    const cfg = await getConfig();
    if (!cfg.apiKey) {
      throw new Error("No API key set. Open the extension options to configure.");
    }
    const summary = await summarize(selection, cfg);
    await sendToTab(tab.id, { type: "summarize:result", summary });
  } catch (err) {
    await sendToTab(tab.id, {
      type: "summarize:error",
      error: err?.message || String(err)
    });
  }
});

async function getConfig() {
  const stored = await browser.storage.local.get(DEFAULTS);
  return { ...DEFAULTS, ...stored };
}

async function summarize(text, cfg) {
  const url = cfg.baseUrl.replace(/\/+$/, "") + "/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`
    },
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        { role: "system", content: cfg.systemPrompt },
        { role: "user", content: text }
      ],
      temperature: 0.3
    })
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body.slice(0, 300)}`);
  }
  const data = await res.json();
  const summary = data?.choices?.[0]?.message?.content?.trim();
  if (!summary) throw new Error("Empty response from API.");
  return summary;
}

function sendToTab(tabId, message) {
  return browser.tabs.sendMessage(tabId, message).catch(() => {});
}
