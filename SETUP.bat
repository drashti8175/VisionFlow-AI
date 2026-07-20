@echo off
echo ========================================
echo MeetGenius AI - Quick Setup for Windows
echo ========================================
echo.

echo Step 1: Checking Python...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.11 or higher from python.org
    pause
    exit
)
echo.

echo Step 2: Checking Node.js...
node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 20 or higher from nodejs.org
    pause
    exit
)
echo.

echo Step 3: Setting up Backend...
cd backend
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)
echo.

echo Activating virtual environment...
call venv\Scripts\activate.bat
echo.

echo Installing backend dependencies...
pip install -r requirements.txt
echo.

echo Copying environment file...
if not exist .env (
    copy .env.example .env
    echo.
    echo IMPORTANT: Please edit backend\.env and add your credentials:
    echo - DATABASE_URL
    echo - SECRET_KEY
    echo - OPENAI_API_KEY
    echo.
)
cd ..
echo.

echo Step 4: Setting up Frontend...
cd frontend
echo.

echo Installing frontend dependencies...
call npm install
echo.

echo Copying environment file...
if not exist .env.local (
    copy .env.local.example .env.local
)
cd ..
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Edit backend\.env with your credentials
echo 2. Edit frontend\.env.local if needed
echo 3. Run START_BACKEND.bat to start the backend
echo 4. Run START_FRONTEND.bat to start the frontend
echo.
pause
