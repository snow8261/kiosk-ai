import { contextBridge, ipcRenderer } from "electron";

const IPC_CHANNELS = {
  OVERLAY_OPEN: "overlay:open",
  OVERLAY_CLOSE: "overlay:close",
  CAPTURE_REQUEST: "capture:request",
} as const;

type CaptureRequestPayload = {
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
    deviceScaleFactor: number;
  };
};

type CaptureResultPayload = {
  text: string;
  summary: {
    keyIssues: string[];
    focusPoints: string[];
    conclusion: string;
  };
  error?: string;
};

type OverlayApi = {
  open: () => void;
  close: () => void;
  requestCapture: (payload: CaptureRequestPayload) => Promise<CaptureResultPayload>;
  onOpen: (handler: () => void) => () => void;
  onClose: (handler: () => void) => () => void;
};

const overlayApi: OverlayApi = {
  open: () => ipcRenderer.send(IPC_CHANNELS.OVERLAY_OPEN),
  close: () => ipcRenderer.send(IPC_CHANNELS.OVERLAY_CLOSE),
  requestCapture: (payload) => ipcRenderer.invoke(IPC_CHANNELS.CAPTURE_REQUEST, payload),
  onOpen: (handler) => {
    const listener = () => handler();
    ipcRenderer.on(IPC_CHANNELS.OVERLAY_OPEN, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.OVERLAY_OPEN, listener);
  },
  onClose: (handler) => {
    const listener = () => handler();
    ipcRenderer.on(IPC_CHANNELS.OVERLAY_CLOSE, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.OVERLAY_CLOSE, listener);
  },
};

contextBridge.exposeInMainWorld("overlay", overlayApi);
console.log("[preload] overlay api exposed");
