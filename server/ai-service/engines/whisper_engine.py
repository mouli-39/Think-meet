import whisper
import time
import os


class WhisperEngine:
    def __init__(self, model_size="small"):
        self.model = whisper.load_model(model_size)
        self.predictions = []
        self.latencies = []

    def transcribe_file(self, audio_path: str) -> dict:
        if not os.path.exists(audio_path):
            raise FileNotFoundError(f"Audio file not found: {audio_path}")
        start = time.time()
        result = self.model.transcribe(audio_path, fp16=False)
        latency = time.time() - start
        text = result["text"].strip()
        self.predictions.append(text)
        self.latencies.append(latency)
        return {
            "text": text,
            "segments": [
                {
                    "start": seg["start"],
                    "end": seg["end"],
                    "text": seg["text"].strip()
                }
                for seg in result.get("segments", [])
            ],
            "language": result.get("language", "en"),
            "latency": round(latency, 3)
        }
