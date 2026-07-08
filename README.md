# ThinkMeet 🚀

ThinkMeet is an advanced, AI-powered meeting intelligence platform. It automatically joins and records virtual meetings, transcribes audio/video conversations, performs speaker diarization, and generates smart summaries, action items, and downloadable reports.

---

## 🏗️ System Architecture

The project consists of three main components:
1. **Frontend**: A modern React application built with Vite and Tailwind CSS.
2. **Backend**: A Node.js Express server acting as the orchestrator, using Drizzle ORM for PostgreSQL and BullMQ/Redis for task queues.
3. **AI Service**: A Python FastAPI service that handles heavy audio/video processing, including Whisper transcription, Pyannote speaker diarization, and Groq-powered summary generation.

```mermaid
graph TD
    subgraph Client [Client-Side]
        React[React + Vite Frontend]
    end
    
    subgraph Services [Service Layer]
        Node[Node.js Express Server]
        Redis[(Redis Queue - BullMQ)]
        FastAPI[FastAPI Python AI Service]
    end
    
    subgraph Database [Storage & DB]
        Postgres[(PostgreSQL Database)]
    end

    React -- HTTP / Socket.io --> Node
    Node -- BullMQ Tasks --> Redis
    Node -- HTTP / WebSockets --> FastAPI
    Node -- Drizzle ORM --> Postgres
    FastAPI -- asyncpg --> Postgres
```

---

## ✨ Features

- **Automated Meeting Transcription**: Converts speech to text with high accuracy using OpenAI Whisper.
- **Speaker Diarization**: Detects and tags different speakers throughout the meeting using Pyannote.audio.
- **Smart Summaries**: Extracts key takeaways, action items, and decisions using Llama 3.3 via Groq.
- **Interactive Dashboard**: Track meeting analytics, view past logs, and upload files manually.
- **Report Generation**: Export transcripts and smart summaries directly to G-mail,PDF and DOCX (MS Word) formats.
- **Real-Time Progress**: Monitors heavy AI jobs in real time via Websockets.

---

## 📋 Prerequisites

Ensure you have the following installed on your system:
- **Node.js** (v18 or higher)
- **Python** (v3.10 or higher)
- **PostgreSQL** (running locally or a cloud database like Neon)
- **Redis** (running locally or a cloud instance for background queue management)
- **FFmpeg**: Required on the system PATH for audio/video media extraction.

---

## ⚙️ Getting Started & Setup

### 1. Database Setup
Ensure PostgreSQL is running and create a database named `thinkmeet`.

### 2. Environment Configuration
Create a `.env` file in the `server` directory by copying `server/.env.example`:
```bash
cp server/.env.example server/.env
```
Update the following keys in `server/.env`:
- `DATABASE_URL`: Your PostgreSQL connection string.
- `REDIS_URL`: Redis URL (`redis://localhost:6379`).
- `GROQ_API_KEY`: API Key for LLM summarization.
- `HF_TOKEN`: HuggingFace token (required to load the Pyannote speaker diarization models).

---

### 3. Backend Setup (Node.js)

Navigate to the `server` directory, install dependencies, and run database migrations:

```bash
cd server
npm install

# Generate and apply migrations using Drizzle Kit
npm run db:generate
npm run db:migrate

# Seed database with initial structure (optional)
npm run db:seed

# Start the Express server
npm run dev
```
The backend server will run on `http://localhost:4000`.

---

### 4. AI Service Setup (Python)

Navigate to `server/ai-service`, set up a virtual environment, and install dependencies:

```bash
cd server/ai-service

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Start the FastAPI service
python main.py
```
The AI service will run on `http://localhost:5001`.

---

### 5. Frontend Setup (React)

Go back to the project root directory, install frontend dependencies, and launch the development server:

```bash
# From project root
npm install

# Run the frontend
npm run dev
```
The frontend application will open on `http://localhost:5173`.

---

## 🧪 Testing

Both the frontend and the Express backend use **Vitest** for unit/integration testing:

- **Frontend tests**: Run `npm run test` in the root directory.
- **Backend tests**: Run `npm run test` in the `server` directory.
