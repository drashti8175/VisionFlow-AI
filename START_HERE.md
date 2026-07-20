# 🎯 SUPER SIMPLE GUIDE - Just 3 Steps!

## What You Need First

1. **Python** - Download from: https://www.python.org/downloads/
   - ⚠️ **IMPORTANT**: Check "Add Python to PATH" during install!
   
2. **Node.js** - Download from: https://nodejs.org/
   - Choose the LTS version (left button)

3. **Your OpenAI API Key**
   - Sign up at: https://platform.openai.com/
   - Create an API key
   - Copy it somewhere safe

---

## 🚀 The 3 Steps

### Step 1: Install Everything (One Time Only)

1. Find the file named: **`SETUP.bat`**
2. **Right-click** on it
3. Click **"Run as administrator"**
4. Wait... (this takes 5-10 minutes)
5. When done, press any key

---

### Step 2: Add Your OpenAI Key

1. Open the folder: **`backend`**
2. Find the file: **`.env`** (might show as just "env")
3. **Right-click** → Open with → **Notepad**
4. Find this line:
   ```
   OPENAI_API_KEY=sk-your-openai-api-key
   ```
5. Replace `sk-your-openai-api-key` with YOUR actual key
6. Save and close

**Example:**
```
OPENAI_API_KEY=sk-proj-abc123xyz789...
```

---

### Step 3: Start the App

**You need TWO windows open:**

#### Window 1 - Backend
1. Find: **`START_BACKEND.bat`**
2. **Double-click** it
3. Wait until you see: `"Application startup complete"`
4. **Keep this window open!** ⚠️

#### Window 2 - Frontend  
1. Find: **`START_FRONTEND.bat`**
2. **Double-click** it
3. Wait until you see: `"ready - started server"`
4. **Keep this window open!** ⚠️

---

## ✅ You're Done!

Open Google Chrome (or any browser) and go to:

```
http://localhost:3000
```

You should see the MeetGenius AI login page!

---

## 🎬 First Time Using the App

1. Click **"Register"**
2. Enter your name, email, password
3. Click **"Sign In"**
4. Click **"Upload Meeting"**
5. Drag an MP3/WAV file (or click to browse)
6. Click **"Upload & Process"**
7. Click the buttons: **Transcribe** → **Generate Summary**
8. Done! 🎉

---

## 🚨 Common Problems

### "Python is not recognized"
→ You need to install Python (link above)  
→ Make sure to check "Add Python to PATH" during install  
→ **Restart your computer** after installing

### "Node is not recognized"  
→ You need to install Node.js (link above)  
→ **Restart your computer** after installing

### Backend window shows red errors
→ Check that you added your OpenAI API key in `backend\.env`  
→ Make sure the key starts with `sk-`

### Frontend shows "Connection Failed"
→ Make sure the **backend window is still open**  
→ The backend must be running first!

### Browser shows "This site can't be reached"
→ Make sure **both windows are open** (backend AND frontend)  
→ Wait until both say they're ready

---

## 📱 Quick Visual Check

**Both windows should look like this:**

**Backend Window ✅**
```
INFO:     Application startup complete
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Frontend Window ✅**
```
✓ Ready in 3.2s
Local: http://localhost:3000
```

---

## 🆘 Need Help?

**Before asking for help, try this:**

1. Close both windows (backend and frontend)
2. **Restart your computer**
3. Run `START_BACKEND.bat` again
4. Run `START_FRONTEND.bat` again
5. Try http://localhost:3000 again

**If still not working:**
- Make sure Python and Node.js are installed
- Make sure OpenAI key is in the `.env` file
- Check that both windows stay open
- Try running `SETUP.bat` again

---

## 🎯 Success = You Can See This

✅ Two windows open (backend + frontend)  
✅ No red error messages  
✅ Browser shows the login page  
✅ You can register and login  
✅ You can upload a file  

---

**That's it! You now have a working AI meeting assistant!** 🚀

**Remember:** Always keep both windows open while using the app!
