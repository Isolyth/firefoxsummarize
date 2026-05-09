(() => {
  const POPUP_ID = "__summarize_selection_popup__";
  let lastClick = { x: 0, y: 0 };

  document.addEventListener(
    "contextmenu",
    (e) => {
      lastClick = { x: e.clientX, y: e.clientY };
    },
    true
  );

  browser.runtime.onMessage.addListener((msg) => {
    if (!msg?.type) return;
    if (msg.type === "summarize:loading") {
      showPopup({ state: "loading" });
    } else if (msg.type === "summarize:result") {
      showPopup({ state: "result", text: msg.summary });
    } else if (msg.type === "summarize:error") {
      showPopup({ state: "error", text: msg.error });
    }
  });

  function ensurePopup() {
    let host = document.getElementById(POPUP_ID);
    if (host) return host;

    host = document.createElement("div");
    host.id = POPUP_ID;
    host.style.all = "initial";
    host.style.position = "fixed";
    host.style.zIndex = "2147483647";
    const shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = `
      .box {
        font: 13px/1.45 -apple-system, system-ui, "Segoe UI", Roboto, sans-serif;
        max-width: 360px;
        min-width: 180px;
        background: #1f1f23;
        color: #f3f3f5;
        border: 1px solid #3a3a40;
        border-radius: 8px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.35);
        padding: 10px 12px 12px;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 6px;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #9aa0a6;
      }
      .close {
        cursor: pointer;
        color: #9aa0a6;
        padding: 0 4px;
        border-radius: 4px;
        user-select: none;
      }
      .close:hover { background: #2c2c32; color: #fff; }
      .body { white-space: pre-wrap; word-wrap: break-word; }
      .body.error { color: #ff8a8a; }
      .spinner {
        width: 14px; height: 14px;
        border: 2px solid #555;
        border-top-color: #f3f3f5;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
        display: inline-block;
        vertical-align: -2px;
        margin-right: 6px;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    `;
    shadow.appendChild(style);

    const box = document.createElement("div");
    box.className = "box";
    box.innerHTML = `
      <div class="header">
        <span class="title">Summary</span>
        <span class="close" title="Close">×</span>
      </div>
      <div class="body"></div>
    `;
    shadow.appendChild(box);

    box.querySelector(".close").addEventListener("click", () => host.remove());

    document.documentElement.appendChild(host);
    return host;
  }

  function showPopup({ state, text }) {
    const host = ensurePopup();
    const shadow = host.shadowRoot;
    const body = shadow.querySelector(".body");
    const title = shadow.querySelector(".title");

    body.classList.remove("error");
    if (state === "loading") {
      title.textContent = "Summarizing…";
      body.innerHTML = `<span class="spinner"></span>Calling API…`;
    } else if (state === "result") {
      title.textContent = "Summary";
      body.textContent = text;
    } else if (state === "error") {
      title.textContent = "Error";
      body.classList.add("error");
      body.textContent = text;
    }

    positionPopup(host);
  }

  function positionPopup(host) {
    host.style.left = "0px";
    host.style.top = "0px";
    const rect = host.getBoundingClientRect();
    const w = rect.width || 320;
    const h = rect.height || 80;
    const margin = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let x = lastClick.x + 12;
    let y = lastClick.y + 12;
    if (x + w + margin > vw) x = Math.max(margin, lastClick.x - w - 12);
    if (y + h + margin > vh) y = Math.max(margin, lastClick.y - h - 12);

    host.style.left = `${x}px`;
    host.style.top = `${y}px`;
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const host = document.getElementById(POPUP_ID);
      if (host) host.remove();
    }
  });
})();
