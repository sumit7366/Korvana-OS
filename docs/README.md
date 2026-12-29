# Korvana OS — Documentation Hub

Welcome to the official documentation for **Korvana OS** — a responsive, multi-device OS shell (macOS, iPadOS, iOS styles) with automated **Bootable Linux ISO** and **Android Launcher APK** builds.

---

## Quick Navigation

| Document | What It Covers |
| :--- | :--- |
| **[README.md](../README.md)** | Overview, features, local dev setup, releases & contributors |
| **[ROADMAP.md](../ROADMAP.md)** | Architecture diagrams, development timeline & release strategy |
| **[CONTRIBUTING.md](../CONTRIBUTING.md)** | How to contribute, code guidelines & CLA |
| **[iso/build.sh](../iso/build.sh)** | Debian Bookworm Minimal ISO build script |
| **[release-iso.yml](../.github/workflows/release-iso.yml)** | Automated ISO build & GitHub Release workflow |
| **[release-launcher.yml](../.github/workflows/release-launcher.yml)** | Automated Android Launcher APK build & release workflow |

---

## How Korvana OS Works (Point-by-Point)

1. **Responsive Device Switching (`src/hooks/useDeviceMode.ts`)**
   - Automatically detects screen width in real time:
     - **Desktop (`> 1024px`)** → Full macOS-style desktop (`MenuBar`, `Dock`, draggable `Window`s).
     - **Tablet (`768px – 1024px`)** → `IPadShell.tsx` (Clock/Weather/Battery widgets, 6-column grid, floating Dock, multitasking sheets).
     - **Mobile (`< 768px`)** → `IPhoneShell.tsx` (Dynamic Island, 4-digit passcode Lock Screen, swipeable pages, pull-down Control/Notification Center, top-left Back bar).

2. **macOS Dock & Settings (`Dock.tsx`, `Settings.tsx`)**
   - Continuous cosine wave magnification based on real cursor distance.
   - Full **Desktop & Dock** settings panel (Size presets Thin/Medium/Large, Magnification, Position, Minimize Effect, Stage Manager, Widgets, Windows, Mission Control).

3. **Real Apps & Tools**
   - **Korvana Browser (`KorvanaBrowser.tsx`)** — Default Google search engine (switchable to DuckDuckGo, Bing, Brave), URL bar, bookmarks, and real-tab launcher.
   - **DevCenter (`DevCenter.tsx`)** — Live Dashboard, JS Code Scratchpad, Storage Inspector, FileSystem browser, Logs, and Performance Monitor.
   - **Finder (`FileManager.tsx`)** — Includes **My Device** picker for browsing real laptop/mobile files.
   - **Direct Online Launchers** — VS Code (`vscode.dev`), WhatsApp Web, and MS Office Online.

4. **Bootable Linux ISO (`iso/` + GitHub Actions)**
   - Built on **Debian Bookworm Minimal** + **Openbox** (lightweight for old laptops).
   - Pre-bundles **Thunar** (real USB copy/paste/move), **GVFS/UDisks2** (auto-mount), **Flatpak** (Linux apps), and **Wine** (Windows `.exe` apps).
   - Triggered automatically by pushing a `v*` tag (e.g., `v1.0.0`).

5. **Android Launcher APK (`capacitor.config.ts` + GitHub Actions)**
   - Wraps Korvana OS via **Capacitor Android** with `HOME` + `DEFAULT` intent-filter so it can be set as your phone's **Default Home Launcher**.
   - Includes storage & package visibility permissions (`MANAGE_EXTERNAL_STORAGE`, `QUERY_ALL_PACKAGES`).
   - Triggered automatically by pushing a `launcher-v*` tag (e.g., `launcher-v1.0.0`).

---

## Tech Stack Summary

- **UI & State:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Desktop / ISO:** Electron, Debian Bookworm Minimal (`live-build`), Openbox, Thunar, Flatpak, Wine
- **Mobile:** Capacitor Android, `@capacitor/filesystem`
- **CI/CD:** GitHub Actions (`.github/workflows/`)

---

Copyright © 2026 **Sumit Kumar (`sumit7366`) — Korvana OS**.
