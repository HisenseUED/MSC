#!/usr/bin/env bash
# 素材中心：一键起「全部现有页面」的本地预览。
# 用法：preview.sh [目标目录] [端口]
#   目标目录默认 <工作区>/msc-material-center-demo（已存在则直接复用、不覆盖）
#   端口默认 5180，被占用时自动顺延
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TPL="$HERE/templates/global-website-workbench"
WS="$(cd "$HERE/../../../../.." && pwd)"
DEST="${1:-$WS/msc-material-center-demo}"
PORT="${2:-5180}"
if [ ! -f "$DEST/package.json" ]; then
  mkdir -p "$DEST"
  # 工程本体（不含参考资料与 demo 变更记录）
  (cd "$TPL" && tar --exclude=reference --exclude=demo-CHANGELOG.md -cf - .) | (cd "$DEST" && tar -xf -)
fi
cd "$DEST"
[ -d node_modules ] || npm install --no-audit --no-fund >/tmp/mc-npm.log 2>&1
while lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
nohup npx vite --host 127.0.0.1 --port "$PORT" --strictPort >/tmp/mc-preview.log 2>&1 &
for _ in $(seq 1 30); do curl -s -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 1; done
echo "工程目录：$DEST"
echo "预览链接：http://127.0.0.1:$PORT/#/workbench"
