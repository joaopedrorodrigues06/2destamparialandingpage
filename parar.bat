@echo off
chcp 65001 >nul
title 2D Estamparia - parar
cd /d "%~dp0"

if not exist "dev\.server.pid" goto :parado
set /p PID=<"dev\.server.pid"
set /p URL=<"dev\.server.url"

rem So encerra se o processo responder como o servidor deste projeto (nunca outro programa)
curl.exe -s -m 2 "%URL%/__status" 2>nul | find "pid=%PID%;" >nul
if errorlevel 1 goto :limpar
taskkill /PID %PID% /F >nul
echo Servidor parado.
goto :fim

:limpar
echo O servidor ja estava parado.
:fim
del /q "dev\.server.pid" "dev\.server.url" 2>nul
if not "%1"=="--quiet" timeout /t 3 >nul
exit /b 0

:parado
echo O servidor nao esta rodando.
if not "%1"=="--quiet" timeout /t 3 >nul
exit /b 0
