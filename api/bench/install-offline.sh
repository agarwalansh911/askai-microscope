#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
base=$PWD
unit=thinkscope-gateway.service
if [[ ${1:-} == --remove ]]; then
    sudo systemctl disable --now "$unit"
    sudo rm -f "/etc/systemd/system/$unit"
    sudo systemctl daemon-reload
    exit 0
fi
if [[ $EUID == 0 ]]; then echo "Run as the Jetson user, without sudo." >&2; exit 1; fi
ip=$(python3 - <<'PY'
import ipaddress,subprocess
ips=subprocess.run(['hostname','-I'],capture_output=True,text=True).stdout.split()
print(next((a for a in ips if ipaddress.ip_address(a) in ipaddress.ip_network('192.168.0.0/24') and a!='192.168.0.23'),''))
PY
)
[[ -n "$ip" ]] || { echo "Connect the Jetson to the 192.168.0.x classroom network and retry." >&2; exit 1; }
python3 -B prepare-desktop.py
python3 -B gateway_test.py
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
cat > "$tmp" <<EOF
[Unit]
Description=ThinkScope classroom website
After=network-online.target
Wants=network-online.target
[Service]
User=$(id -un)
WorkingDirectory=$base
ExecStart=/usr/bin/python3 -B "$base/gateway.py" --bind 0.0.0.0 --port 5080
Restart=on-failure
RestartSec=4
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=read-only
[Install]
WantedBy=multi-user.target
EOF
sudo install -m 644 "$tmp" "/etc/systemd/system/$unit"
sudo systemctl daemon-reload
sudo systemctl enable "$unit"
sudo systemctl restart "$unit"
curl -fsS --retry 5 --retry-connrefused --noproxy '*' "http://$ip:5080/library" | grep -q 'bench.js'
curl -fsS --noproxy '*' -A 'Android Mobile' "http://$ip:5080/" | grep -q 'data-quick="true"'
echo "Classroom site    http://$ip:5080/"
echo "Automatic proxy   http://$ip:5080/thinkscope.pac"
echo "With that proxy   http://192.168.0.23:5000/"
