@echo off
cd /d "%~dp0"
call parar.bat --quiet
timeout /t 1 >nul
call iniciar.bat
