# MeetGenius AI – Intelligent Meeting Assistant

> Final Year Project | AI-Powered Meeting Management with LLMs, RAG, and Speech Recognition

---

## 🚀 Overview

**MeetGenius AI** is an intelligent meeting assistant that leverages AI to:
- **Transcribe** audio/video recordings using OpenAI Whisper
- **Identify speakers** through diarization (Pyannote)
- **Generate summaries** with GPT-4o
- **Extract action items** automatically
- **Enable semantic search** over past meetings using RAG (Retrieval-Augmented Generation)
- **Send task reminders** via email

---

## 🛠️ Tech Stack

| Layer         | Technology                                      |
|---------------|-------------------------------------------------|
| **Frontend**  | Next.js 15, React 19, TypeScript, Tailwind CSS |
| **Backend**   | FastAPI, Python 3.11                            |
| **Database**  | PostgreSQL 15                                   |
| **Vector DB** | ChromaDB                                        |
| **AI**        | OpenAI Whisper, GPT-4o, Text Embeddings         |
| **Queue**     | Redis + Celery                                  |
| **Deploy**    | Docker, Vercel (frontend), Railway (backend)    |

---

## 📂 Project Structure

```
MeetGenius-AI/
├── frontend/          # Next.js app
│   ├── src/
│   │   ├── app/       # Pages (login, dashboard, meetings, tasks, search, analytics)
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── lib/
│   └── Dockerfile
├── backend/           # FastAPI app
│   ├── app/
│   │   ├── auth/
│   │   ├── meetings/
│   │   ├── transcription/
│   │   ├── summarization/
│   │   ├── rag/
│   │   ├── tasks/
│   │   ├── notifications/
│   │   └── analytics/
│   └── Dockerfile
├── database/
│   └── schema.sql
└── docker/
    └── docker-compose.yml
```

---

## ⚙️ Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/MeetGenius-AI.git
cd MeetGenius-AI
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

pip install -r requirements.txt

# Create .env from .env.example
cp .env.example .env
# Fill in: DATABASE_URL, SECRET_KEY, OPENAI_API_KEY, etc.
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Create .env.local from example
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 4. Docker Setup (Recommended)

```bash
cd docker
cp ../backend/.env.example ../backend/.env
cp ../frontend/.env.local.example ../frontend/.env.local

# Edit both .env files with your credentials

docker-compose up --build
```

This starts:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- PostgreSQL: localhost:5432
- ChromaDB: localhost:8001
- Redis: localhost:6379

---

## 🔑 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/meetgenius
SECRET_KEY=your-secret-key
OPENAI_API_KEY=sk-...
CHROMA_HOST=localhost
CHROMA_PORT=8001
REDIS_URL=redis://localhost:6379/0
EMAIL_USER=your@gmail.com
EMAIL_PASS=app-password
ALLOWED_ORIGINS=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 📖 Usage Guide

### Step 1: Register & Login
- Go to http://localhost:3000
- Create an account
- Login with credentials

### Step 2: Upload a Meeting
- Click **Upload Meeting**
- Drag/drop an audio file (MP3, WAV, M4A, MP4)
- Enter a title and upload

### Step 3: Process the Meeting
On the meeting detail page, click:
- **Transcribe** → converts audio to text with speaker labels
- **Generate Summary** → creates AI summary with key points, decisions, risks
- **Extract Tasks** → finds action items with deadlines
- **Index for Search** → enables semantic search via RAG

### Step 4: Explore Features
- **Dashboard** → overview stats and recent meetings
- **Meetings** → list of all meetings
- **Tasks** → action items with status tracking
- **AI Search** → ask natural language questions about past meetings
- **Analytics** → charts and statistics

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm run type-check
npm run lint
```

---

## 🚢 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

### Backend (Railway)
```bash
cd backend
# Connect Railway project and deploy
railway up
```

### Environment Variables in Production
Set all `.env` and `.env.local` variables in:
- Vercel: Project Settings → Environment Variables
- Railway: Project → Variables

---

## 📊 System Architecture

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────┐
│  Next.js Frontend           │
│  (Login, Dashboard, Upload) │
└──────────┬──────────────────┘
           │
           ▼ (API Calls)
┌────────────────────────────────────────────┐
│         FastAPI Backend                    │
│  ┌─────────────────────────────────────┐  │
│  │ /auth    → JWT Login/Register       │  │
│  │ /meetings → CRUD, Upload            │  │
│  │ /transcription → Whisper API        │  │
│  │ /summarization → GPT-4o             │  │
│  │ /tasks   → Extract & Track          │  │
│  │ /search  → RAG Query (ChromaDB)     │  │
│  │ /analytics → Statistics             │  │
│  └─────────────────────────────────────┘  │
└────────────────────────────────────────────┘
           │
           ▼
┌────────────────────────────┐
│   PostgreSQL (Data)        │
│   ChromaDB (Vectors)       │
│   Redis (Queue)            │
└────────────────────────────┘
           │
           ▼
┌────────────────────────────┐
│   Celery Worker            │
│   (Email Reminders)        │
└────────────────────────────┘
```

---

## 🧠 AI Pipeline

1. **Upload**: User uploads audio
2. **Whisper**: Transcribes audio → text
3. **Diarization**: Assigns speakers → Speaker 1, Speaker 2...
4. **GPT Summary**: Generates structured summary
5. **Task Extraction**: Finds action items with deadlines
6. **RAG Indexing**: Chunks transcript → embeddings → ChromaDB
7. **Search**: User queries → embeddings → retrieval → GPT answer

---

## 🛡️ Security Features

- JWT authentication (access + refresh tokens)
- Bcrypt password hashing
- File upload validation (type, size)
- Rate limiting (60 req/min)
- SQL injection prevention via ORM
- CORS restricted to frontend origin

---

## 📚 API Documentation

Once running, visit:
- Backend API Docs: http://localhost:8000/docs
- Interactive Swagger UI with all endpoints

---

## 🤝 Contributing

This is a final-year academic project. Contributions are not accepted, but feel free to fork and extend!

---

## 📄 License

MIT License

---

## 👨‍💻 Author

Developed by [Your Name] as a Final Year Project  
University: [Your University]  
Year: 2024-2025

---

## 🎯 Key Features Summary

✅ Audio/video upload (MP3, WAV, M4A, MP4)  
✅ Automatic speech-to-text transcription  
✅ Speaker identification (diarization)  
✅ AI-generated meeting summaries  
✅ Automatic action item extraction  
✅ Task deadline tracking  
✅ Email reminders for due tasks  
✅ Semantic search over all meetings (RAG)  
✅ Analytics dashboard  
✅ Responsive UI with Tailwind CSS  
✅ Production-ready Docker setup  

---

**MeetGenius AI** — Never miss a meeting detail again 🚀
