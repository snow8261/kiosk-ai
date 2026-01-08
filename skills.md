# Project Skills & Constraints
This project runs in a controlled / monitored environment
(e.g. duty room, exam terminal, kiosk).

## Core Principles
- Safety and compliance are more important than features
- No screen switching, no system UI triggering
- All interactions must stay within a single Electron window

## Allowed Technologies
- Electron (kiosk / fullscreen mode)
- IPC between main and renderer via preload
- webContents.capturePage for screenshots
- OCR via local libraries (e.g. tesseract.js)
- LLM access via local or internal service

## Strictly Forbidden
- System screenshot APIs or shortcuts
- Browser extensions
- window.open / new BrowserWindow
- Shell, external links, or OS dialogs
- Exposing Node.js or API keys to renderer

## Interaction Rules
- Mouse interaction only
- Keyboard shortcuts allowed:
  - Cmd/Ctrl + O (open overlay)
  - Cmd/Ctrl + P (close overlay)
- All other shortcuts should be ignored or blocked at browser level

## UI Rules
- Overlay UI must not modify the underlying page
- Use isolated DOM (e.g. Shadow DOM)
- High z-index, fixed positioning
- Mini launcher icon anchored to bottom-left when hidden
- Assistant panel centered on screen when shown

## Development Guidance
- Prefer clarity over cleverness
- Avoid introducing hidden system behaviors
- When in doubt, choose the safer / more restrictive approach
- Global shortcuts should work regardless of focus
