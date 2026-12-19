@echo off
cd /d "%~dp0app"
node --disable-warning=ExperimentalWarning server.mjs
