#!/bin/zsh
# 三宽度截图自检：同一路由并排渲染 320 / 375 / 414 三个真实视口。
# 用法：scripts/shots.sh <输出目录> <dev 地址> <名称> <hash 路由> [高度]
#   例：scripts/shots.sh docs/figma-fidelity http://localhost:5173 fund /fund 1200
# 为什么用 iframe：headless Chrome 窗口最小 500px，直接 --window-size=375 实际视口仍是 500，
# 会触发桌面预览的 375 居中规则，截图被裁成左右错位，看不出真实移动端效果。
set -e
OUT=${1:?输出目录}; BASE=${2:?dev 地址}; NAME=${3:?名称}; ROUTE=${4:?路由}; H=${5:-812}
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p "$OUT"
TMP=$(mktemp -d)
cat > "$TMP/$NAME.html" <<HTML
<html><body style="margin:0;background:#888;display:flex;gap:16px;padding:16px;align-items:flex-start">
<iframe src="$BASE/#$ROUTE" style="width:320px;height:${H}px;border:0;background:#fff"></iframe>
<iframe src="$BASE/#$ROUTE" style="width:375px;height:${H}px;border:0;background:#fff"></iframe>
<iframe src="$BASE/#$ROUTE" style="width:414px;height:${H}px;border:0;background:#fff"></iframe>
</body></html>
HTML
"$CH" --headless=new --disable-gpu --hide-scrollbars --window-size=1210,$((H+32)) \
  --virtual-time-budget=9000 --screenshot="$OUT/qa-$NAME.png" "file://$TMP/$NAME.html" >/dev/null 2>&1
rm -rf "$TMP"
echo "$OUT/qa-$NAME.png"
