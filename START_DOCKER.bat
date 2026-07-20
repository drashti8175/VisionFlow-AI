@echo off
echo ========================================
echo Starting MeetGenius AI with Docker
echo ========================================
echo.

echo Checking if Docker is installed...
docker --version
if errorlevel 1 (
    echo ERROR: Docker is not installed
    echo Please install Docker Desktop from docker.com
    pause
    exit
)
echo.

echo Copying environment files...
cd docker
if not exist ..\backend\.env (
    copy ..\backend\.env.example ..\backend\.env
    echo.
    echo IMPORTANT: Please edit backend\.env with your credentials before continuing
    pause
)

if not exist ..\frontend\.env.local (
    copy ..\frontend\.env.local.example ..\frontend\.env.local
)
echo.

echo Starting all services...
echo This may take a few minutes on first run...
echo.
docker-compose up --build
