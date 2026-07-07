import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent.parent
AI_SERVICE_DIR = Path(__file__).resolve().parent

# Load environment variables — try server/.env first, then ai-service/.env as fallback
server_env = BASE_DIR / ".env"
ai_env = AI_SERVICE_DIR / ".env"

if server_env.exists():
    load_dotenv(dotenv_path=server_env)
    print(f"[config] Loaded {server_env}", flush=True)
elif ai_env.exists():
    load_dotenv(dotenv_path=ai_env)
    print(f"[config] Loaded {ai_env}", flush=True)
else:
    print("[config] No .env file found — using system environment", flush=True)

# Also load ai-service/.env for AI-specific overrides
if ai_env.exists():
    load_dotenv(dotenv_path=ai_env, override=False)

# Add FFmpeg path to PATH environment variable if not already present
user_home = os.path.expanduser("~")
ffmpeg_path = os.path.join(user_home, r"AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1.2-full_build\bin")
if os.path.exists(ffmpeg_path) and ffmpeg_path not in os.environ["PATH"]:
    os.environ["PATH"] += os.path.pathsep + ffmpeg_path

DATABASE_URL = os.getenv("DATABASE_URL", "")

# Diagnostic logging
parsed = urlparse(DATABASE_URL)
host = parsed.hostname or "NOT SET"
dbname = parsed.path.lstrip("/") if parsed.path else "NOT SET"
masked = DATABASE_URL
if parsed.password:
    masked = masked.replace(parsed.password, "****")
print(f"[config] DATABASE_URL loaded: host={host} dbname={dbname} url={masked}", flush=True)
if not DATABASE_URL:
    print("[config] FATAL: DATABASE_URL is empty or not set", flush=True)
    sys.exit(1)

STORAGE_DIR = BASE_DIR / "storage"
TEMP_DIR = STORAGE_DIR / "temp"

MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE", 2 * 1024 ** 3))
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", 8 * 1024 ** 2))
ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".mp4", ".mov", ".avi", ".webm", ".ogg", ".flac"}

WHISPER_MODEL = os.getenv("WHISPER_MODEL", "base")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

N8N_WEBHOOK_URL = os.getenv("N8N_WEBHOOK_URL", "")

RETENTION_KEEP = "keep"
RETENTION_DELETE_AFTER_PROCESS = "delete_after_process"
RETENTION_DELETE_AFTER_DOWNLOAD = "delete_after_download"
