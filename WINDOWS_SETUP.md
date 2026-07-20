# 🚀 Easy Setup for Windows (No Terminal Needed!)

## Prerequisites

Before running any scripts, make sure you have installed:

1. **Python 3.11 or higher**
   - Download: https://www.python.org/downloads/
   - ⚠️ During installation, CHECK "Add Python to PATH"

2. **Node.js 20 or higher**
   - Download: https://nodejs.org/
   - ⚠️ Choose the LTS version

3. **Docker Desktop** (Optional, for easier setup)
   - Download: https://www.docker.com/products/docker-desktop/

---

## 📝 Step-by-Step Instructions

### Method 1: Using Docker (Easiest)

1. **Install Docker Desktop**
2. **Double-click** `SETUP.bat`
3. **Edit** `backend\.env` file:
   - Add your OpenAI API key
   - Add database credentials
4. **Double-click** `START_DOCKER.bat`
5. **Open browser** → http://localhost:3000

### Method 2: Without Docker

#### Step 1: Setup
1. **Double-click** `SETUP.bat`
2. Wait for it to install everything
3. **Edit** `backend\.env` file with your credentials

#### Step 2: Start Backend
1. **Double-click** `START_BACKEND.bat`
2. Wait until you see "Application startup complete"
3. **Keep this window open**

#### Step 3: Start Frontend
1. **Open a NEW window**
2. **Double-click** `START_FRONTEND.bat`
3. Wait for "ready - started server on 0.0.0.0:3000"
4. **Keep this window open**

#### Step 4: Use the App
1. **Open browser** → http://localhost:3000
2. **Register** a new account
3. **Upload** a meeting file

---

## 🔑 Important: Edit Environment Files

### Backend Configuration (`backend\.env`)

Open `backend\.env` in Notepad and edit:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/meetgenius
SECRET_KEY=change-this-to-a-random-secret-key
OPENAI_API_KEY=sk-YOUR-OPENAI-API-KEY-HERE
```

**How to get OpenAI API Key:**
1. Go to https://platform.openai.com/
2. Sign up / Log in
3. Go to API Keys
4. Create new secret key
5. Copy and paste it in the .env file

### Frontend Configuration (`frontend\.env.local`)

Usually no changes needed. Default:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📁 Batch Files Explained

| File | What it does |
|------|--------------|
| `SETUP.bat` | Installs all dependencies (run once) |
| `START_BACKEND.bat` | Starts the FastAPI server |
| `START_FRONTEND.bat` | Starts the Next.js app |
| `START_DOCKER.bat` | Starts everything with Docker |

---

## ❓ Troubleshooting

### "Python is not recognized"
- Install Python from python.org
- During installation, CHECK "Add Python to PATH"
- Restart your computer

### "Node is not recognized"
- Install Node.js from nodejs.org
- Restart your computer

### Backend won't start
- Check if `backend\.env` file exists
- Make sure OPENAI_API_KEY is filled in
- Make sure PostgreSQL is running (or use Docker)

### Frontend shows "Failed to fetch"
- Make sure backend is running first
- Check `backend\.env` has correct values

### Docker Desktop issues
- Make sure Docker Desktop is running
- Check if virtualization is enabled in BIOS

---

## 🎯 Quick Test (Without Database)

If you don't have PostgreSQL:

1. Edit `backend\.env`
2. Change `DATABASE_URL` to:
   ```
   DATABASE_URL=sqlite:///./test.db
   ```
3. Run `START_BACKEND.bat`
4. Run `START_FRONTEND.bat`

This uses SQLite instead (good for testing, not production).

---

## 📞 Still Having Issues?

1. Make sure Python and Node.js are installed
2. Restart your computer after installing
3. Run `SETUP.bat` again
4. Check that all `.env` files are filled correctly

---

## 🎉 Success Checklist

- [ ] Installed Python 3.11+
- [ ] Installed Node.js 20+
- [ ] Ran SETUP.bat successfully
- [ ] Edited backend\.env with OpenAI key
- [ ] Started backend (green text showing "Application startup complete")
- [ ] Started frontend (shows "ready - started server")
- [ ] Opened http://localhost:3000 in browser
- [ ] Can register and login

---

**When both windows are running and showing no errors, you're ready to use MeetGenius AI!** 🚀
