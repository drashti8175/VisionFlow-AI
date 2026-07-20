# MeetGenius AI — Quick Commands Reference

## 🐳 Docker Commands (Recommended)

### Start Everything
```bash
cd docker
docker-compose up --build
```

### Start in Background
```bash
docker-compose up -d
```

### Stop All Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Restart a Service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Clean Everything
```bash
docker-compose down -v  # Removes volumes too
```

---

## 💻 Local Development Commands

### Backend

**Activate environment:**
```bash
cd backend
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux
```

**Start server:**
```bash
uvicorn app.main:app --reload --port 8000
```

**Start Celery worker:**
```bash
celery -A app.notifications.celery_app worker --loglevel=info
```

**Start Celery beat:**
```bash
celery -A app.notifications.celery_app beat --loglevel=info
```

**Run migrations (if needed):**
```bash
alembic upgrade head
```

**Install new package:**
```bash
pip install <package>
pip freeze > requirements.txt
```

---

### Frontend

**Start dev server:**
```bash
cd frontend
npm run dev
```

**Build for production:**
```bash
npm run build
npm start
```

**Lint:**
```bash
npm run lint
```

**Type check:**
```bash
npm run type-check
```

**Install new package:**
```bash
npm install <package>
```

---

## 🗄️ Database Commands

### PostgreSQL

**Connect to database:**
```bash
psql -U user -d meetgenius
```

**Create database:**
```sql
CREATE DATABASE meetgenius;
```

**Drop database:**
```sql
DROP DATABASE meetgenius;
```

**View tables:**
```sql
\dt
```

**Describe table:**
```sql
\d users
```

### Using Docker PostgreSQL
```bash
docker-compose exec db psql -U user -d meetgenius
```

---

## 🔍 ChromaDB Commands

**Start ChromaDB standalone:**
```bash
chroma run --path ./chroma_data --port 8001
```

**Check ChromaDB status:**
```bash
curl http://localhost:8001/api/v1/heartbeat
```

---

## 🧪 Testing Commands

### Backend Tests
```bash
cd backend
pytest
pytest -v  # Verbose
pytest tests/test_auth.py  # Specific file
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:watch
```

---

## 🚀 Deployment Commands

### Deploy Frontend to Vercel
```bash
cd frontend
vercel --prod
```

### Deploy Backend to Railway
```bash
cd backend
railway up
```

### Build Docker Images
```bash
# Backend
docker build -t meetgenius-backend:latest ./backend

# Frontend
docker build -t meetgenius-frontend:latest ./frontend
```

---

## 🛠️ Maintenance Commands

### Clear uploads folder
```bash
cd backend
rm -rf uploads/*  # Linux/Mac
del /q uploads\*  # Windows
```

### Reset database (Docker)
```bash
docker-compose down -v
docker-compose up -d db
# Wait for DB to start
docker-compose up backend
```

### View running processes
```bash
docker-compose ps
```

### Check disk usage
```bash
docker system df
docker volume ls
```

---

## 📊 Monitoring Commands

### Check backend logs
```bash
tail -f backend/logs/app.log  # If logging to file
docker-compose logs -f backend
```

### Check Celery tasks
```bash
celery -A app.notifications.celery_app inspect active
celery -A app.notifications.celery_app inspect stats
```

### Check Redis
```bash
redis-cli ping
redis-cli info
redis-cli keys "*"
```

---

## 🐛 Debugging Commands

### Python debugger
Add to code:
```python
import pdb; pdb.set_trace()
```

### Check Python dependencies
```bash
pip list
pip check
```

### Check Node dependencies
```bash
npm list
npm outdated
```

### Test OpenAI connection
```python
from openai import OpenAI
client = OpenAI(api_key="your-key")
print(client.models.list())
```

---

## 🔄 Git Commands

### Initial commit
```bash
git init
git add .
git commit -m "Initial commit: MeetGenius AI complete implementation"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

### Daily workflow
```bash
git status
git add .
git commit -m "feat: add feature X"
git push
```

---

## 📦 Environment Setup

### Create .env files
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.local.example frontend/.env.local
```

### Update requirements
```bash
cd backend
pip freeze > requirements.txt
```

### Update package.json
```bash
cd frontend
npm install --save <package>
```

---

## 🔐 Security Commands

### Generate SECRET_KEY
```python
import secrets
print(secrets.token_urlsafe(32))
```

### Check for outdated packages
```bash
pip list --outdated
npm audit
```

---

## 🎯 Quick Start Command

### Everything in one go (Docker)
```bash
cd docker
cp ../backend/.env.example ../backend/.env
cp ../frontend/.env.local.example ../frontend/.env.local
# Edit .env files
docker-compose up --build
```

### Access Points
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- ChromaDB: http://localhost:8001
- PostgreSQL: localhost:5432
- Redis: localhost:6379

---

## 💡 Pro Tips

1. **Use Docker for consistency** across environments
2. **Keep .env files updated** but never commit them
3. **Check logs first** when debugging
4. **Test with small files** initially (< 5MB audio)
5. **Use API docs** at `/docs` for testing endpoints

---

**Keep this reference handy while developing!**
