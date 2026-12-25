@echo off
cd /d "%~dp0"
dotnet run --project src\App\PyloneerTeams.csproj -- --dev "%~dp0src\App\ui"
if errorlevel 1 pause
