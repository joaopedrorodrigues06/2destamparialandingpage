@echo off
chcp 65001 >nul
title 2D Estamparia - iniciar
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto :sem_node

rem Ja esta rodando? Entao so abre o navegador.
if not exist "dev\.server.pid" goto :iniciar
set /p PID=<"dev\.server.pid"
set /p URL=<"dev\.server.url"
curl.exe -s -m 2 "%URL%/__status" 2>nul | find "pid=%PID%;" >nul
if errorlevel 1 goto :limpar
echo O servidor ja esta rodando em %URL%. Abrindo o navegador...
start "" "%URL%"
exit /b 0

:limpar
del /q "dev\.server.pid" "dev\.server.url" 2>nul

:iniciar
echo Iniciando o servidor local...
start "2D Estamparia - servidor (feche esta janela para parar)" cmd /k node dev\server.js %*
exit /b 0

:sem_node
echo.
echo ERRO: o Node.js nao foi encontrado neste computador.
echo Instale em https://nodejs.org (versao LTS) e tente de novo.
echo.
pause
exit /b 1
