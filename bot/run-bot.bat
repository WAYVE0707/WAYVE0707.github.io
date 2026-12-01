@echo off
chcp 65001 >nul
cd /d "%~dp0"
:loop
"C:\Program Files\Python314\python.exe" "%~dp0jiva_bot.py" >> "%~dp0bot.log" 2>&1
timeout /t 10 /nobreak >nul
goto loop
