@echo off
if exist "%~dp0index.html" (
  start "" "%~dp0index.html"
) else (
  start "" "D:\Nam34\farm_happy\index.html"
)
