#!/bin/bash
cd "$(dirname "$0")"
PORT=8765
echo ""
echo "James 学习程序"
echo "请不要关闭这个窗口。练完后按 Control-C 关闭。"
echo "如果浏览器没有自动打开，请打开 Safari 或 Chrome，地址栏输入："
echo "http://127.0.0.1:${PORT}/"
echo ""
if ! command -v python3 >/dev/null 2>&1; then
  echo "这台 Mac 没有 python3。请先安装 Python 3，然后再试。"
  read -r -p "按回车键关闭..."
  exit 1
fi
python3 -m http.server "$PORT" >/tmp/james-learning-server.log 2>&1 &
SERVER_PID=$!
sleep 0.7
open "http://127.0.0.1:${PORT}/"
wait "$SERVER_PID"
