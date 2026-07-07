class SpeakerDiarization:
    def __init__(self):
        self.pipeline = None

    async def load(self):
        if self.pipeline is None:
            try:
                from pyannote.audio import Pipeline
                self.pipeline = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
            except ImportError:
                self.pipeline = None

    async def diarize(self, audio_path: str) -> list[dict]:
        await self.load()
        if not self.pipeline:
            return []

        import torch
        diarization = self.pipeline(audio_path)
        speakers = []
        for turn, _, speaker in diarization.itertracks(yield_label=True):
            speakers.append({"start": turn.start, "end": turn.end, "speaker": speaker})
        return speakers
