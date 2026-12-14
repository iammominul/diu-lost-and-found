@echo off
rem Runs the site on this computer with the PHP of XAMPP.
cd /d "%~dp0"

set "PHP=C:\xampp\php\php.exe"
if not exist "%PHP%" (
    echo XAMPP was not found in C:\xampp. Install it, or change the PHP line in start.bat.
    pause
    exit /b 1
)
if not exist ".env" (
    echo The file .env is missing. README.md explains how to make it.
    pause
    exit /b 1
)

echo DIU Lost and Found: http://localhost:8000
echo Keep this window open. Press Ctrl+C to stop.
start "" http://localhost:8000
"%PHP%" -d extension=pdo_pgsql -S localhost:8000
