const DEFAULTS = {
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  apiKey: "",
  systemPrompt:
    "You are a concise summarizer. Produce a tight summary of the user's text. Preserve key facts, drop filler. Plain text only, no preamble."
};

const $ = (id) => document.getElementById(id);

async function load() {
  const cfg = { ...DEFAULTS, ...(await browser.storage.local.get(DEFAULTS)) };
  $("baseUrl").value = cfg.baseUrl;
  $("model").value = cfg.model;
  $("apiKey").value = cfg.apiKey;
  $("systemPrompt").value = cfg.systemPrompt;
}

async function save() {
  const data = {
    baseUrl: $("baseUrl").value.trim() || DEFAULTS.baseUrl,
    model: $("model").value.trim() || DEFAULTS.model,
    apiKey: $("apiKey").value,
    systemPrompt: $("systemPrompt").value.trim() || DEFAULTS.systemPrompt
  };
  await browser.storage.local.set(data);
  const status = $("status");
  status.textContent = "Saved.";
  setTimeout(() => (status.textContent = ""), 1500);
}

function toggleReveal() {
  const f = $("apiKey");
  const btn = $("reveal");
  if (f.type === "password") {
    f.type = "text";
    btn.textContent = "Hide";
  } else {
    f.type = "password";
    btn.textContent = "Show";
  }
}

async function clearKey() {
  $("apiKey").value = "";
  await browser.storage.local.remove("apiKey");
  const status = $("status");
  status.textContent = "Key cleared.";
  setTimeout(() => (status.textContent = ""), 1500);
}

document.addEventListener("DOMContentLoaded", () => {
  load();
  $("save").addEventListener("click", save);
  $("reveal").addEventListener("click", toggleReveal);
  $("clearKey").addEventListener("click", clearKey);
});
