@echo off
rem Private/class mode: password gate ON. Password is in app\dataccess-password.txt (created on first run) or set SS_PASSWORD.
cd /d "%~dp0app"
set SS_GATE=1
node --disable-warning=ExperimentalWarning server.mjs
