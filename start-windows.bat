@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo James 学习程序
echo 请不要关闭这个黑色窗口。练完后再关闭。
echo 如果浏览器没有自动打开，请打开 Chrome 或 Edge，地址栏输入：
echo http://127.0.0.1:8765/
echo.
start "" cmd /c "ping -n 3 127.0.0.1 >nul & start "" http://127.0.0.1:8765/"
where py >nul 2>&1 && (
  py -3 -m http.server 8765
  goto :done
)
where python >nul 2>&1 && (
  python -m http.server 8765
  goto :done
)
echo 这台电脑还没有 Python。
echo 请先在 Microsoft Store 安装 Python 3，然后再双击本文件。
pause
:done
pause
