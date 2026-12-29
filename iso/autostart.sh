#!/usr/bin/env bash
# Korvana OS Openbox Session Autostart
xset s off || true
xset -dpms || true
xset s noblank || true

# Start NetworkManager applet & audio
nm-applet &
pulseaudio --start &

# Launch Korvana OS fullscreen (kiosk mode)
if [ -x /opt/korvana-os/korvana-os ]; then
  /opt/korvana-os/korvana-os --no-sandbox --kiosk &
elif [ -f /opt/korvana-os/index.html ]; then
  chromium --kiosk --app="file:///opt/korvana-os/index.html" --disable-infobars --noerrdialogs &
fi
