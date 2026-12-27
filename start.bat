@echo off
cd /d "%~dp0"
python -m pip install -r backend/requirements.txt -q
if errorlevel 1 exit /b 1
call npm run dev
if errorlevel 1 pause
