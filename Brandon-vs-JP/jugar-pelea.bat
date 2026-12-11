@echo off
cd /d "%~dp0"
start "" http://localhost:8766/PELEA-Filo-Carmesi.html
python -m http.server 8766
