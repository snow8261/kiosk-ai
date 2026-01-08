import { IPC_CHANNELS } from "../constants/ipc";

export type IpcChannel = typeof IPC_CHANNELS[keyof typeof IPC_CHANNELS];

export type OverlayOpenPayload = {
  source: "shortcut" | "ui";
};

export type OverlayClosePayload = {
  source: "shortcut" | "ui";
};

export type CaptureRequestPayload = {
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
    deviceScaleFactor: number;
  };
};

export type CaptureResultPayload = {
  text: string;
  summary: {
    keyIssues: string[];
    focusPoints: string[];
    conclusion: string;
  };
  error?: string;
};
