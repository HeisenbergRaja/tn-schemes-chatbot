from gtts import gTTS
import io
import base64

class GoogleTTS:
    def __init__(self):
        self.language = 'en'

    def text_to_speech(self, text):
        """Convert text to speech using Google Text-to-Speech"""
        # Create an in-memory bytes buffer
        mp3_fp = io.BytesIO()
        
        # Generate speech
        tts = gTTS(text=text, lang=self.language, slow=False)
        tts.write_to_fp(mp3_fp)
        
        # Get the audio data as base64
        mp3_fp.seek(0)
        audio_bytes = mp3_fp.getvalue()
        
        return audio_bytes

if __name__ == "__main__":
    tts = GoogleTTS()
    print("Testing TTS...")