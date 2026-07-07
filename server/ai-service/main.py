import asyncio
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from config import STORAGE_DIR, WHISPER_MODEL
from database import connect_db, disconnect_db
from services.processing import processing_worker, active_jobs, _job_events
from routes.transcribe import init_engine as init_whisper_engine

from routes.upload import router as upload_router
from routes.meetings import router as meetings_router
from routes.transcripts import router as transcripts_router
from routes.summaries import router as summaries_router
from routes.downloads import router as downloads_router
from routes.status import router as status_router
from routes.analytics import router as analytics_router
from routes.n8n import router as n8n_router
from routes.transcribe import router as transcribe_router

websocket_clients: dict[str, list[WebSocket]] = {}


async def broadcast_progress(meeting_id: str, data: dict):
    if meeting_id in websocket_clients:
        dead = []
        for ws in websocket_clients[meeting_id]:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            websocket_clients[meeting_id].remove(ws)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    (STORAGE_DIR / "uploads").mkdir(exist_ok=True)
    (STORAGE_DIR / "reports").mkdir(exist_ok=True)
    (STORAGE_DIR / "archive").mkdir(exist_ok=True)
    (STORAGE_DIR / "temp").mkdir(exist_ok=True)
    worker_task = asyncio.create_task(processing_worker())

    init_whisper_engine(model_size=WHISPER_MODEL)

    yield
    worker_task.cancel()
    await disconnect_db()


app = FastAPI(title="ThinkMeet AI Service", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(meetings_router)
app.include_router(transcripts_router)
app.include_router(summaries_router)
app.include_router(downloads_router)
app.include_router(status_router)
app.include_router(analytics_router)
app.include_router(n8n_router)
app.include_router(transcribe_router)


@app.websocket("/ws/status/{meeting_id}")
async def websocket_status(ws: WebSocket, meeting_id: str):
    await ws.accept()
    if meeting_id not in websocket_clients:
        websocket_clients[meeting_id] = []
    websocket_clients[meeting_id].append(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        if meeting_id in websocket_clients and ws in websocket_clients[meeting_id]:
            websocket_clients[meeting_id].remove(ws)


@app.get("/health")
async def health():
    return {
        "success": True,
        "service": "ThinkMeet AI Service",
        "version": "2.0.0",
        "active_jobs": len(active_jobs),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5001, reload=True)
