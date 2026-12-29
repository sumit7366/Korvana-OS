# Korvana OS — Architecture & Development Roadmap

A complete engineering and design roadmap detailing how **Korvana OS** evolves from a responsive, multi-device web desktop shell into a **lightweight, secure, bootable Linux OS** and **Android Launcher**.

---

## Architecture Overview

```mermaid
flowchart TD
    UI["Korvana OS UI (React + TypeScript + Vite + Tailwind)"]
    UI --> Desktop["Desktop / Laptop (> 1024px)\nmacOS-style Shell & Dock"]
    UI --> Tablet["Tablet (768px - 1024px)\niPadOS-style Shell & Widgets"]
    UI --> Mobile["Mobile (< 768px)\niOS-style Shell & Dynamic Island"]

    Desktop --> Web["Web Browser Deployment"]
    Desktop --> ISO["Bootable Linux ISO\nDebian Bookworm + Openbox + Electron"]
    ISO --> Apps["Real Linux & Windows Software\nFlatpak + Thunar + Wine"]
    Mobile --> APK["Android Launcher APK\nCapacitor + HOME Intent Filter"]
```

---

## Development Timeline

```mermaid
flowchart LR
    P1["Phase 1: Foundation\n(Completed)"] --> P2["Phase 2: Multi-Device UI\n(Completed)"]
    P2 --> P3["Phase 3: Real Tools & ISO\n(Completed)"]
    P3 --> P4["Phase 4: Native Integration\n(In Progress)"]
    P4 --> P5["Phase 5: Community Releases\n(Planned)"]
```

---

## Phase 1 — Core Foundation *(Completed)*
- Rebranded entire codebase, docs, and links from legacy template to **Korvana OS**.
- Fixed integrity checks (`src/utils/integrity.ts`), network latency ping (`src/utils/network.ts`), and inline favicon.
- Configured real GitHub repository: [`sumit7366/Korvana-OS`](https://github.com/sumit7366/Korvana-OS).
- Added proper **AGPL-3.0 Copyright** and automatic live **Contributors** tracking in `README.md`.

## Phase 2 — Multi-Device UI & Design System *(Completed)*
- **Desktop / Laptop (`macOS` feel):**
  - Ultra-slim frosted glass Dock with continuous cursor-distance **cosine wave magnification**.
  - Active app indicators, vertical divider before Trash, and smooth auto-hide.
  - Complete **Settings → Desktop & Dock** panel (Size slider + Thin/Medium/Large presets, Magnification, Position, Minimize Effect, Stage Manager, Widgets, Windows, Mission Control) plus full macOS sidebar sections.
- **Tablet (`iPadOS` feel — `IPadShell.tsx`):**
  - Glass Clock, Weather, and Battery widgets.
  - 6-column app grid, floating Dock with App Library, and rounded multitasking sheets (`•••` bar).
- **Mobile (`iOS` feel — `IPhoneShell.tsx`):**
  - Interactive **Dynamic Island** pill & real wallpaper backgrounds.
  - 4-digit passcode **Lock Screen**, swipeable pages with dots, jiggle mode, pull-down Control/Notification Center, and top-left **`< Back`** navigation.

## Phase 3 — Real Tools, ISO & Launcher CI *(Completed)*
- **Korvana Browser (`KorvanaBrowser.tsx`)** — Default **Google** search engine (switchable to DuckDuckGo, Bing, Brave), URL bar, navigation history, quick bookmarks, and external tab launch.
- **DevCenter (`DevCenter.tsx`)** — Live Dashboard overview, JavaScript Code Scratchpad with console output, Storage Inspector, FileSystem browser, Logs, and Performance Monitor.
- **Finder (`FileManager.tsx`)** — Added **`My Device`** picker to browse real laptop/mobile files and folders.
- **Direct Web App Launchers** — VS Code (`vscode.dev`), WhatsApp Web, and MS Office Online (Word, Excel, PowerPoint).
- **Bootable Linux ISO Builder (`iso/` + `.github/workflows/release-iso.yml`)** — Automated Debian Bookworm Minimal + `openbox` + `thunar` + `gvfs`/`udisks2` + `flatpak` + `wine` ISO generation on `v*` tags.
- **Android Launcher APK Builder (`capacitor.config.ts` + `.github/workflows/release-launcher.yml`)** — Automated APK generation on `launcher-v*` tags with `HOME`/`DEFAULT` launcher intent-filter and storage permissions.

## Phase 4 — Deep Native Integration *(In Progress)*
- Electron IPC bridge connecting the UI directly to local `fs` (zero-dialog USB copy/paste/move inside Finder).
- App Store integration running `flatpak` / `apt` / `wine` commands natively on the bootable ISO.
- Capacitor native Android plugin wiring for live installed-app listing and real phone storage browsing inside the Launcher APK.
- Persistent USB boot profile and guided OS installer (`calamares`) for one-click laptop installation.

## Phase 5 — Ecosystem & Community Releases *(Planned)*
- Automated multi-architecture ISO builds (`amd64` and lightweight profiles for older laptops).
- Signed Android Launcher releases for direct sideloading and easy updates.
- Theme marketplace (macOS, ChromeOS, ColorOS, HyperOS-inspired presets).
- Community documentation, bug triage, and contributor onboarding via GitHub Discussions & Issues.

---

## Release Strategy

| Artifact | Git Tag Pattern | Output | Where to Download |
| :--- | :--- | :--- | :--- |
| **Laptop Bootable ISO** | `v*` (e.g., `v1.0.0`) | `korvana-os-<version>-amd64.iso` | [GitHub Releases](https://github.com/sumit7366/Korvana-OS/releases) |
| **Android Launcher APK** | `launcher-v*` (e.g., `launcher-v1.0.0`) | `korvana-launcher-<version>.apk` | [GitHub Releases](https://github.com/sumit7366/Korvana-OS/releases) |

---

Copyright © 2026 **Sumit Kumar (`sumit7366`) — Korvana OS**.
