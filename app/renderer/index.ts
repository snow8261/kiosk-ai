export {};

type OverlayApi = {
  open: () => void;
  close: () => void;
  requestCapture: (payload: { rect: { x: number; y: number; width: number; height: number; deviceScaleFactor: number } }) => Promise<unknown>;
  onOpen: (handler: () => void) => () => void;
  onClose: (handler: () => void) => () => void;
};

declare global {
  interface Window {
    overlay?: OverlayApi;
  }
}

const overlayRoot = document.getElementById("overlay-root");

if (!overlayRoot) {
  throw new Error("overlay root not found");
}

const shadowRoot = overlayRoot.attachShadow({ mode: "closed" });
console.log("[renderer] overlay root ready");

const style = document.createElement("style");
style.textContent = `
  :host {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    pointer-events: none;
  }

  .launcher {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    display: none;
    align-items: center;
    justify-content: center;
    pointer-events: auto;
  }

  .launcher.is-visible {
    display: flex;
  }

  .launcher-button {
    width: 100%;
    height: 100%;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(10, 12, 16, 0.9);
    color: #f5f7fb;
    font-size: 24px;
    cursor: pointer;
  }

  .overlay {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 420px;
    max-height: 70vh;
    background: rgba(10, 12, 16, 0.92);
    color: #f5f7fb;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
    font-family: "SF Pro Text", "Helvetica Neue", Arial, sans-serif;
    display: none;
    pointer-events: auto;
  }

  .overlay.is-open {
    display: block;
  }

  .overlay-header {
    padding: 12px 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 14px;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    opacity: 0.85;
  }

  .overlay-body {
    padding: 16px;
    display: grid;
    gap: 12px;
    font-size: 14px;
    line-height: 1.5;
  }

  .overlay-section {
    padding: 10px 12px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.06);
  }

  .overlay-title {
    font-weight: 600;
    margin-bottom: 6px;
    font-size: 13px;
    letter-spacing: 0.2px;
  }

  .overlay-meta {
    font-size: 12px;
    opacity: 0.75;
  }
`;

const container = document.createElement("div");
container.className = "overlay";
container.setAttribute("role", "dialog");
container.setAttribute("aria-label", "AI Overlay");

const launcher = document.createElement("div");
launcher.className = "launcher";
const launcherButton = document.createElement("button");
launcherButton.className = "launcher-button";
launcherButton.type = "button";
launcherButton.textContent = "AI";
launcherButton.addEventListener("click", (event) => {
  event.stopPropagation();
  event.preventDefault();
  if (window.overlay) {
    window.overlay.open();
    return;
  }
  openOverlay();
});
launcher.appendChild(launcherButton);

const header = document.createElement("div");
header.className = "overlay-header";
header.textContent = "AI Assistant";

const body = document.createElement("div");
body.className = "overlay-body";

const statusSection = document.createElement("div");
statusSection.className = "overlay-section";
statusSection.innerHTML = `
  <div class="overlay-title">状态</div>
  <div data-overlay-status>等待快捷键打开。</div>
`;

const resultSection = document.createElement("div");
resultSection.className = "overlay-section";
resultSection.innerHTML = `
  <div class="overlay-title">分析结果</div>
  <div data-overlay-result>暂无结果。</div>
`;

const meta = document.createElement("div");
meta.className = "overlay-meta";
meta.textContent = "快捷键：Ctrl/Cmd + O 打开，Ctrl/Cmd + P 关闭";

body.appendChild(statusSection);
body.appendChild(resultSection);
body.appendChild(meta);
container.appendChild(header);
container.appendChild(body);
shadowRoot.appendChild(style);
shadowRoot.appendChild(container);
shadowRoot.appendChild(launcher);

const stopEvent = (event: Event) => {
  event.stopPropagation();
};

container.addEventListener("mousedown", stopEvent, true);
container.addEventListener("mouseup", stopEvent, true);
container.addEventListener("click", stopEvent, true);
container.addEventListener("dblclick", stopEvent, true);
container.addEventListener("contextmenu", stopEvent, true);
launcher.addEventListener("mousedown", stopEvent, true);
launcher.addEventListener("mouseup", stopEvent, true);
launcher.addEventListener("click", stopEvent, true);
launcher.addEventListener("contextmenu", stopEvent, true);

const openOverlay = () => {
  console.log("[renderer] open overlay");
  overlayRoot.style.pointerEvents = "auto";
  container.classList.add("is-open");
  launcher.classList.remove("is-visible");
};

const closeOverlay = () => {
  console.log("[renderer] close overlay");
  container.classList.remove("is-open");
  overlayRoot.style.pointerEvents = "none";
  launcher.classList.add("is-visible");
};

window.overlay?.onOpen(openOverlay);
window.overlay?.onClose(closeOverlay);
console.log("[renderer] overlay listeners attached", !!window.overlay);
closeOverlay();
