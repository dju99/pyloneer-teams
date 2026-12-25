@echo off
cd /d "%~dp0src\Web"
if not exist node_modules call npm ci
node dev.mjs
if errorlevel 1 pause
