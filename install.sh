#!/usr/bin/env bash
set -euo pipefail
[[ $(id -un) == ubuntu ]]
cd "$HOME/plussixty-backend"
test -s .env
test -f dist-server/index.js
pm2 describe plussixty-backend >/dev/null
for tool in node npm git curl flock pm2; do command -v "$tool"; done
mkdir -p "$HOME/.plussixty-ci"
install -m 700 "$(dirname "$(realpath "$0")")/deploy.sh" "$HOME/.plussixty-ci/deploy.sh"
sudo tee /etc/systemd/system/plussixty-deploy.service >/dev/null <<'UNIT'
[Unit]
Description=Deploy successful Plus Sixty main builds
After=network-online.target pm2-ubuntu.service
[Service]
Type=oneshot
User=ubuntu
Environment=HOME=/home/ubuntu
Environment=GIT_TERMINAL_PROMPT=0
ExecStart=/bin/bash /home/ubuntu/.plussixty-ci/deploy.sh
TimeoutStartSec=15min
UNIT
sudo tee /etc/systemd/system/plussixty-deploy.timer >/dev/null <<'UNIT'
[Unit]
Description=Check Plus Sixty releases
[Timer]
OnBootSec=90s
OnUnitInactiveSec=3min
Unit=plussixty-deploy.service
[Install]
WantedBy=timers.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now plussixty-deploy.timer
sudo systemctl list-timers plussixty-deploy.timer
