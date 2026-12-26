@echo off
echo ============================================
echo  TalentForge TalentIQ — Full Stack Launch
echo ============================================
echo.

echo [1/2] Starting FastAPI Backend (port 8000)...
start "TalentForge API" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python main.py"

echo [2/2] Starting React Frontend (port 5173)...
start "TalentForge Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo ============================================
echo  Backend:  http://127.0.0.1:8000/docs
echo  Frontend: http://localhost:5173
echo ============================================
echo.
pause
