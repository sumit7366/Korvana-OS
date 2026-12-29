# Korvana OS

**Korvana OS** is a modern, lightweight, responsive operating system UI and bootable Linux ISO project built with **React, TypeScript, Vite, Tailwind CSS, and Electron**.

It provides dedicated, adaptive interfaces for every device:
- **Laptop / Desktop (`> 1024px`)** — macOS-style desktop with ultra-slim frosted glass Dock, continuous cosine wave magnification, full System Settings, and DevCenter.
- **Tablet (`768px – 1024px`)** — iPadOS-style Home Screen with glass widgets (Clock, Weather, Battery), 6-column app grid, floating Dock, and multitasking sheets.
- **Mobile (`< 768px`)** — iOS-style Home Screen with Dynamic Island, 4-digit passcode Lock Screen, swipeable pages, jiggle mode, pull-down Control/Notification Center, and top-left Back navigation.

---

## Features

- **macOS Dock & Magnification** — Ultra-slim frosted glass Dock with real-time cursor-distance wave magnification, active app dots, auto-hide, and size presets (Thin / Medium / Large).
- **Complete Settings App** — Full **Desktop & Dock** panel (Size, Magnification, Position, Minimize Effect, Stage Manager, Widgets, Windows, Mission Control) plus Connectivity, General, Accessibility, Menu Bar, Wallpaper, Sound, Focus, Screen Time, Lock Screen, Privacy, Touch ID, Keyboard, Trackpad, and About.
- **DevCenter** — Live Dashboard overview, JavaScript Code Scratchpad with output console, Storage Inspector, FileSystem browser, System Logs, and Performance Monitor.
- **Finder (`My Device`)** — Browse real files and folders from your laptop or mobile device via the **My Device** button.
- **Web App Shortcuts** — Direct browser launchers for **VS Code** (`vscode.dev`), **WhatsApp Web**, **MS Office Online** (Word, Excel, PowerPoint), and **Browser**.
- **Bootable Linux ISO Builder** — Debian Bookworm Minimal + `openbox` + `flatpak` (Linux apps) + `wine` (Windows `.exe` apps) + Korvana OS kiosk autostart.

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build
```

---

## Bootable Linux ISO & Auto-Release

This repository includes scripts to build a lightweight, bootable **Korvana OS** `.iso` image for laptops and PCs:

- `iso/build.sh` — Builds `korvana-os-<version>-amd64.iso` using Debian `live-build`.
- `iso/autostart.sh` — Starts NetworkManager, audio, and launches Korvana OS fullscreen via `openbox`.
- `.github/workflows/release-iso.yml` — GitHub Actions workflow that automatically builds the ISO and attaches it to a GitHub Release when a version tag (`v*`) is pushed.

### Push to a New Repository & Release an ISO

```bash
git remote set-url origin https://github.com/sumit7366/Korvana-OS.git
git add .
git commit -m "Fix: Browser UI fixes"
git push origin main

# Trigger automatic ISO build & GitHub Release
git tag v1.0.0
git push origin v1.0.0

# Launcher APK release karne ke liye:
git tag launcher-v1.0.0
git push origin launcher-v1.0.0
```

Once the tag is pushed, monitor the build in the **Actions** tab and download the `.iso` file from **Releases**.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Desktop / ISO:** Electron, Debian Bookworm Minimal (`live-build`), Openbox, Flatpak, Wine

## Links & Releases

- **Documentation Hub:** [docs/README.md](docs/README.md)
- **Roadmap & Architecture:** [ROADMAP.md](ROADMAP.md)
- **Repository:** https://github.com/sumit7366/Korvana-OS
- **Releases (ISO & Android APK):** https://github.com/sumit7366/Korvana-OS/releases
- **Issues & Feature Requests:** https://github.com/sumit7366/Korvana-OS/issues

## Contributors

Thanks to everyone who contributes to **Korvana OS**! Contributors are automatically displayed below:

[![Contributors](https://contrib.rocks/image?repo=sumit7366/Korvana-OS)](https://github.com/sumit7366/Korvana-OS/graphs/contributors)

## Copyright & License

Copyright © 2026 **Sumit Kumar (`sumit7366`) — Korvana OS**.  
This project is licensed under the **GNU AGPL-3.0** License. See [LICENSE](LICENSE) for full terms.
