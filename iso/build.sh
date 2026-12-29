#!/usr/bin/env bash
set -euo pipefail

# Korvana OS Lightweight Bootable ISO Builder (Debian Minimal + Openbox + Electron + Flatpak + Wine)
VERSION="${1:-0.8.1}"
ARCH="${ARCH:-amd64}"
WORK_DIR="$(pwd)/iso-work"
DIST_DIR="$(pwd)/dist"

echo "==> Building Korvana OS v${VERSION} (${ARCH}) ISO..."

rm -rf "${WORK_DIR}"
mkdir -p "${WORK_DIR}"
cd "${WORK_DIR}"

lb config \
  --distribution bookworm \
  --architectures "${ARCH}" \
  --archive-areas "main contrib non-free-firmware" \
  --linux-flavours "${ARCH}" \
  --bootappend-live "boot=live components quiet splash username=korvana" \
  --iso-application "Korvana OS" \
  --iso-volume "KORVANA_OS"

# Minimal fast packages + Wine (Windows apps) + Flatpak (Linux apps)
mkdir -p config/package-lists
cat << 'EOF' > config/package-lists/korvana.list.chroot
xorg
openbox
lightdm
chromium
flatpak
wine
curl
network-manager
pulseaudio
pavucontrol
thunar
gvfs
udisks2
htop
git
EOF

# Include built Korvana OS UI inside the ISO
mkdir -p config/includes.chroot/opt/korvana-os
if [ -d "${DIST_DIR}" ]; then
  cp -r "${DIST_DIR}/." config/includes.chroot/opt/korvana-os/
fi

# Autostart script
mkdir -p config/includes.chroot/etc/xdg/openbox
cp "$(dirname "$0")/autostart.sh" config/includes.chroot/etc/xdg/openbox/autostart
chmod +x config/includes.chroot/etc/xdg/openbox/autostart

# Build ISO
lb build

mv live-image-*.hybrid.iso "../korvana-os-${VERSION}-${ARCH}.iso"
echo "==> Done: korvana-os-${VERSION}-${ARCH}.iso"
