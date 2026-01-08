# Worklog

## 2026-01-08
- Designed and implemented a transparent, frameless Electron window with two modes: bottom-left mini icon and centered assistant panel.
- Wired global shortcuts (Cmd/Ctrl + O to open, Cmd/Ctrl + P to hide) through main process handlers.
- Built renderer UI in Shadow DOM with isolated styles and minimal assistant panel layout.
- Split TypeScript build into main/preload (CommonJS) and renderer (ES module) to fix preload and renderer runtime errors.
- Added prompt template directory scaffolding under `prompts/`.
