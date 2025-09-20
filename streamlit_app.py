import streamlit as st
import sounddevice as sd
from scipy.io.wavfile import write as write_wav
import numpy as np
import tempfile
import os
import time
from chatbot import TamilNaduGovtBot
from speech_to_text import WhisperSTT
from text_to_speech import GoogleTTS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize session state for chat history
if 'messages' not in st.session_state:
    st.session_state.messages = []

def initialize_components():
    """Initialize all the components"""
    if 'bot' not in st.session_state:
        st.session_state.bot = TamilNaduGovtBot()
    if 'stt' not in st.session_state:
        st.session_state.stt = WhisperSTT()
    if 'tts' not in st.session_state:
        st.session_state.tts = GoogleTTS()

def save_audio_file(audio_bytes):
    """Save audio bytes to a temporary file"""
    if audio_bytes:
        # Create a temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as fp:
            fp.write(audio_bytes)
            return fp.name
    return None

def main():
    st.title("Tamil Nadu Government Schemes Assistant")
    
    # Initialize components
    initialize_components()
    
    # Display chat history
    for idx, message in enumerate(st.session_state.messages):
        with st.chat_message(message["role"]):
            st.write(message["content"])
            if message["role"] == "assistant":
                if st.button("🔊 Play", key=f"play_message_{idx}"):
                    with st.spinner("Generating audio..."):
                        audio_data = st.session_state.tts.text_to_speech(message["content"])
                        st.audio(audio_data, format='audio/mp3')
    
    # Audio input
    st.subheader("Input Options")
    input_option = st.radio("Choose input method:", ["Text", "Voice"])
    
    if input_option == "Voice":
        if st.button("🎤 Start Recording"):
            with st.spinner("Recording for 5 seconds..."):
                # Record audio
                recording = sd.rec(
                    int(5 * st.session_state.stt.sampling_rate),
                    samplerate=st.session_state.stt.sampling_rate,
                    channels=1,
                    dtype=np.int16
                )
                sd.wait()
                
                # Save to temporary file
                with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as fp:
                    write_wav(fp.name, st.session_state.stt.sampling_rate, recording)
                    audio_file = fp.name
                
                # Convert to float32 for transcription
                audio_float = recording.astype(np.float32) / 32768.0
                
                # Show audio player
                st.audio(audio_file, format='audio/wav')
                
                # Convert speech to text
                text = st.session_state.stt.transcribe(audio_float.flatten())
                os.unlink(audio_file)  # Clean up temporary file
                
                # Add user message to chat
                st.session_state.messages.append({"role": "user", "content": text})
                with st.chat_message("user"):
                    st.write(text)
                
                # Get bot response
                response = st.session_state.bot.get_response(text)
                
                # Add assistant message to chat
                st.session_state.messages.append({"role": "assistant", "content": response})
                with st.chat_message("assistant"):
                    st.write(response)
                    timestamp = int(time.time() * 1000)  # Use timestamp for unique key
                    if st.button("🔊 Play", key=f"play_new_response_{timestamp}"):
                        with st.spinner("Generating audio..."):
                            audio_data = st.session_state.tts.text_to_speech(response)
                            st.audio(audio_data, format='audio/mp3')
    
    else:  # Text input
        user_input = st.chat_input("Type your message here...")
        if user_input:
            # Add user message to chat
            st.session_state.messages.append({"role": "user", "content": user_input})
            with st.chat_message("user"):
                st.write(user_input)
            
            # Get bot response
            response = st.session_state.bot.get_response(user_input)
            
            # Add assistant message to chat
            st.session_state.messages.append({"role": "assistant", "content": response})
            with st.chat_message("assistant"):
                st.write(response)
                if st.button("🔊 Play", key="play_latest"):
                    audio_data = st.session_state.tts.text_to_speech(response)
                    sd.play(audio_data, st.session_state.tts.sampling_rate)
                    sd.wait()

    # Add a clear chat button
    if st.sidebar.button("Clear Chat"):
        st.session_state.messages = []
        st.experimental_rerun()

if __name__ == "__main__":
    main()