import { app, BrowserWindow, Menu, globalShortcut, ipcMain, screen } from "electron";
import path from "path";
import { IPC_CHANNELS } from "../shared/constants/ipc";
import type { CaptureRequestPayload, CaptureResultPayload } from "../shared/types/ipc";

let mainWindow: BrowserWindow | null = null;

const MINI_SIZE = 56;
const MINI_MARGIN = 16;
const ASSISTANT_SIZE = { width: 720, height: 520 };
let rendererReady = false;

const setMiniMode = () => {
  if (!mainWindow) {
    return;
  }
  const { workArea } = screen.getPrimaryDisplay();
  const x = workArea.x + MINI_MARGIN;
  const y = workArea.y + workArea.height - MINI_SIZE - MINI_MARGIN;
  mainWindow.setAlwaysOnTop(true);
  mainWindow.setResizable(false);
  mainWindow.setSkipTaskbar(true);
  mainWindow.setBounds({ x, y, width: MINI_SIZE, height: MINI_SIZE });
  if (rendererReady) {
    mainWindow.webContents.send(IPC_CHANNELS.OVERLAY_CLOSE);
  }
};

const setAssistantMode = () => {
  if (!mainWindow) {
    return;
  }
  const { workArea } = screen.getPrimaryDisplay();
  const x = Math.round(workArea.x + (workArea.width - ASSISTANT_SIZE.width) / 2);
  const y = Math.round(workArea.y + (workArea.height - ASSISTANT_SIZE.height) / 2);
  mainWindow.setAlwaysOnTop(true);
  mainWindow.setResizable(false);
  mainWindow.setSkipTaskbar(true);
  mainWindow.setBounds({ x, y, ...ASSISTANT_SIZE });
  mainWindow.show();
  mainWindow.focus();
  if (rendererReady) {
    mainWindow.webContents.send(IPC_CHANNELS.OVERLAY_OPEN);
  }
};

const createMainWindow = () => {
  mainWindow = new BrowserWindow({
    kiosk: false,
    fullscreen: false,
    width: MINI_SIZE,
    height: MINI_SIZE,
    resizable: false,
    alwaysOnTop: true,
    transparent: true,
    frame: false,
    backgroundColor: "#00000000",
    show: true,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, "../preload/index.js"),
    },
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  mainWindow.webContents.on("did-finish-load", () => {
    console.log("[main] did-finish-load");
    mainWindow?.webContents.openDevTools({ mode: "detach" });
    rendererReady = true;
    setMiniMode();
  });
  mainWindow.webContents.on("console-message", (_event, _level, message, line, sourceId) => {
    console.log(`[renderer] ${message} (${sourceId}:${line})`);
  });
  mainWindow.webContents.on("before-input-event", (event, input) => {
    const isShortcut = (input.control || input.meta) && !input.shift && !input.alt;
    const key = input.key.toLowerCase();

    if (isShortcut && key === "o") {
      console.log("[main] shortcut open");
      event.preventDefault();
      setAssistantMode();
      return;
    }

    if (isShortcut && key === "p") {
      console.log("[main] shortcut close");
      event.preventDefault();
      setMiniMode();
      return;
    }

    if (input.control || input.meta || input.alt) {
      event.preventDefault();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
};

const registerShortcuts = () => {
  globalShortcut.register("CommandOrControl+O", () => {
    setAssistantMode();
  });

  globalShortcut.register("CommandOrControl+P", () => {
    setMiniMode();
  });
};

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createMainWindow();
  registerShortcuts();
  console.log("[main] app ready");

  ipcMain.on(IPC_CHANNELS.OVERLAY_OPEN, () => {
    console.log("[main] ipc open");
    setAssistantMode();
  });

  ipcMain.on(IPC_CHANNELS.OVERLAY_CLOSE, () => {
    console.log("[main] ipc close");
    setMiniMode();
  });

  ipcMain.handle(
    IPC_CHANNELS.CAPTURE_REQUEST,
    async (_event, payload: CaptureRequestPayload): Promise<CaptureResultPayload> => {
      const { rect } = payload;

      if (!mainWindow) {
        return {
          text: "",
          summary: { keyIssues: [], focusPoints: [], conclusion: "" },
          error: "window_not_ready",
        };
      }

      const captureRect = {
        x: Math.round(rect.x * rect.deviceScaleFactor),
        y: Math.round(rect.y * rect.deviceScaleFactor),
        width: Math.max(1, Math.round(rect.width * rect.deviceScaleFactor)),
        height: Math.max(1, Math.round(rect.height * rect.deviceScaleFactor)),
      };

      try {
        await mainWindow.webContents.capturePage(captureRect);
      } catch (error) {
        return {
          text: "",
          summary: { keyIssues: [], focusPoints: [], conclusion: "" },
          error: error instanceof Error ? error.message : "capture_failed",
        };
      }

      return {
        text: "OCR 尚未接入。",
        summary: {
          keyIssues: ["等待 OCR/LLM 管道接入"],
          focusPoints: ["当前仅验证截屏流程与 IPC"],
          conclusion: "截屏成功，分析功能待实现。",
        },
      };
    }
  );
});

app.on("window-all-closed", () => {
  globalShortcut.unregisterAll();
  if (process.platform !== "darwin") {
    app.quit();
  }
});
