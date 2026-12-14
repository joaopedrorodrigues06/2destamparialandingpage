@echo off
rem Inicia o servidor liberando acesso de outros computadores da mesma rede
cd /d "%~dp0"
call "%~dp0parar.bat" --quiet
call "%~dp0iniciar.bat" --rede
