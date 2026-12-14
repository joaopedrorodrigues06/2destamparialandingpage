@echo off
cd /d "%~dp0"
call "%~dp0parar.bat" --quiet
timeout /t 1 >nul
call "%~dp0iniciar.bat"
