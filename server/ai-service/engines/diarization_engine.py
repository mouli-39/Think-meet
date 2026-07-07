import os
import torch
import whisper
import torchaudio
from dotenv import load_dotenv
from pyannote.audio import Pipeline

load_dotenv()


class DiarizationEngine:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        hf_token = os.getenv("HF_TOKEN")
        if not hf_token:
            raise ValueError("HF_TOKEN not found in .env file")
        self.pipeline = Pipeline.from_pretrained(
            "pyannote/speaker-diarization-3.1",
            token=hf_token
        )
        self.pipeline.to(torch.device(self.device))
        self.whisper_model = whisper.load_model("small")

    def transcribe(self, audio_path: str) -> list:
        result = self.whisper_model.transcribe(audio_path)
        return [
            {"start": seg["start"], "end": seg["end"], "text": seg["text"].strip()}
            for seg in result.get("segments", [])
        ]

    def diarize(self, audio_path: str) -> list:
        waveform, sample_rate = torchaudio.load(audio_path)
        if waveform.shape[0] > 1:
            waveform = torch.mean(waveform, dim=0, keepdim=True)
        diarization = self.pipeline({"waveform": waveform, "sample_rate": sample_rate})
        return [
            {"start": turn.start, "end": turn.end, "speaker": speaker}
            for turn, _, speaker in diarization.itertracks(yield_label=True)
        ]

    def match_speakers(self, stt_segments: list, speaker_segments: list) -> list:
        transcript = []
        speaker_map = {}
        speaker_count = 1
        for stt in stt_segments:
            best_speaker = None
            max_overlap = 0
            for spk in speaker_segments:
                overlap = min(stt["end"], spk["end"]) - max(stt["start"], spk["start"])
                if overlap > 0 and overlap > max_overlap:
                    max_overlap = overlap
                    best_speaker = spk["speaker"]
            if best_speaker:
                if best_speaker not in speaker_map:
                    speaker_map[best_speaker] = f"Speaker {speaker_count}"
                    speaker_count += 1
                transcript.append({
                    "speaker": speaker_map[best_speaker],
                    "text": stt["text"]
                })
        return transcript

    def merge_consecutive(self, transcript: list) -> list:
        if not transcript:
            return []
        merged = [transcript[0]]
        for entry in transcript[1:]:
            if entry["speaker"] == merged[-1]["speaker"]:
                merged[-1]["text"] += " " + entry["text"]
            else:
                merged.append(entry)
        return merged

    def process(self, audio_path: str) -> dict:
        stt = self.transcribe(audio_path)
        speakers = self.diarize(audio_path)
        matched = self.match_speakers(stt, speakers)
        merged = self.merge_consecutive(matched)
        transcript_lines = [f"[{entry['speaker']}]: {entry['text']}" for entry in merged]
        return {
            "segments": merged,
            "transcript": "\n".join(transcript_lines),
            "speaker_count": len(set(s["speaker"] for s in merged))
        }
