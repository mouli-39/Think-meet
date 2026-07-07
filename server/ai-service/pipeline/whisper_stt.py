import whisper
from config import WHISPER_MODEL


class WhisperSTT:
    def __init__(self, model_size: str = None):
        size = model_size or WHISPER_MODEL
        self.model = whisper.load_model(size)

    def transcribe(self, audio_path: str) -> dict:
        result = self.model.transcribe(audio_path, fp16=False)
        return {
            "text": result["text"].strip(),
            "segments": [
                {"start": s["start"], "end": s["end"], "text": s["text"].strip()}
                for s in result.get("segments", [])
            ],
            "language": result.get("language", "en"),
        }
