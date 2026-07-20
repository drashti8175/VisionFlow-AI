# Quick Start Guide for MeetGenius AI

## Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15
- Redis
- OpenAI API Key

## Setup Steps

### 1. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your credentials
uvicorn app.main:app --reload
```

### 2. Frontend Setup (new terminal)
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

### 3. Database Setup
```bash
# Create database
psql -U postgres
CREATE DATABASE meetgenius;
\q

# Run migrations (tables auto-created by SQLAlchemy on first run)
```

### 4. Start Celery (optional, for reminders)
```bash
cd backend
venv\Scripts\activate
celery -A app.notifications.celery_app worker --loglevel=info
# In another terminal:
celery -A app.notifications.celery_app beat --loglevel=info
```

### 5. Start ChromaDB (if not using Docker)
```bash
chroma run --path ./chroma_data --port 8001
```

## Docker Quick Start (Easiest)
```bash
cd docker
cp ../backend/.env.example ../backend/.env
cp ../frontend/.env.local.example ../frontend/.env.local
# Edit both .env files
docker-compose up --build
```

Access:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/docs

## First Time Usage
1. Go to http://localhost:3000
2. Register a new account
3. Upload a meeting audio file
4. Click "Transcribe" → "Generate Summary" → "Extract Tasks"
5. Go to "AI Search" to query your meetings

## Troubleshooting
- **Can't connect to backend**: Check if FastAPI is running on port 8000
- **Database errors**: Ensure PostgreSQL is running and DATABASE_URL is correct
- **OpenAI errors**: Verify OPENAI_API_KEY in backend/.env
- **ChromaDB errors**: Start ChromaDB or use Docker setup
