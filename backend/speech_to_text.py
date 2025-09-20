import torch
import sounddevice as sd
import numpy as np
from transformers import AutoProcessor, AutoModelForSpeechSeq2Seq
from scipy.io.wavfile import write as write_wav
import os
from huggingface_hub import login

# Login to Hugging Face
login(token=os.getenv("HUGGINGFACE_TOKEN"))

class WhisperSTT:
    def __init__(self):
        self.processor = AutoProcessor.from_pretrained("openai/whisper-large-v3-turbo")
        self.model = AutoModelForSpeechSeq2Seq.from_pretrained("openai/whisper-large-v3-turbo")
        self.sampling_rate = 16000
        self.seconds = 10

    def record_audio(self):
        """Record audio from microphone"""
        print("Recording... Speak now!")
        audio_data = sd.rec(
            int(self.seconds * self.sampling_rate),
            samplerate=self.sampling_rate,
            channels=1,
            dtype=np.float32
        )
        sd.wait()
        print("Recording finished!")
        return audio_data.flatten()

    def transcribe(self, audio_data=None):
        """Transcribe audio to text using Whisper"""
        if audio_data is None:
            audio_data = self.record_audio()

        # Process the audio
        inputs = self.processor(
            audio_data,
            sampling_rate=self.sampling_rate,
            return_tensors="pt"
        )

        # Generate transcription
        with torch.no_grad():
            generated_ids = self.model.generate(inputs=inputs.input_features)
            transcription = self.processor.batch_decode(
                generated_ids, skip_special_tokens=True
            )[0]

        return transcription

if __name__ == "__main__":
    stt = WhisperSTT()
    print("Testing STT... Say something!")