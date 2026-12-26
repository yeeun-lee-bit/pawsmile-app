@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-signing.ps1"
set CODE=%ERRORLEVEL%
if not defined CI pause
exit /b %CODE%
