@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  Запуск панели организатора...
echo  Зрители смотрят: https://sintez-msk.github.io/gp/
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  Нужен Node.js: https://nodejs.org/
  pause
  exit /b 1
)
node server.js
pause
