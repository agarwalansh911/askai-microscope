#!/usr/bin/env bash
# Thermal / power / disk check with simple warnings.
set -uo pipefail
cd /home/nvidia/askai
echo "=== Power mode ==="; nvpmodel -q 2>/dev/null | head -2
echo "=== Temperatures (milli-C) ==="
MAXT=0
for t in /sys/devices/virtual/thermal/thermal_zone*/temp; do
  V=$(cat "$t" 2>/dev/null || echo 0)
  echo "$(basename "$t") $V"
  [ "$V" -gt "$MAXT" ] && MAXT=$V
done
echo "max_temp_c=$((MAXT/1000))"
echo "=== Disk ==="; df -h / | tail -1
PCT=$(df -P / | tail -1 | awk '{print $5}' | tr -d '%')
[ "$PCT" -ge 90 ] && echo "WARNING: disk usage ${PCT}% (>=90%)" || echo "disk OK (${PCT}%)"
echo "=== Memory ==="; grep MemAvailable /proc/meminfo
