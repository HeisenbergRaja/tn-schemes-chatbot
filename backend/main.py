from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import numpy as np
import base64
from chatbot import TamilNaduGovtBot
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize chatbot
bot = TamilNaduGovtBot()
# Initialize speech components lazily
stt = None
tts = None

# Serve static files from React build
static_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path and os.path.exists(os.path.join(static_path, path)):
        return send_from_directory(static_path, path)
    return send_from_directory(static_path, 'index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    """Process a chat message and return the response"""
    try:
        # Update chat history in bot's memory
        for msg in request.messages:
            if msg.role == "user":
                bot.memory.chat_memory.add_user_message(msg.content)
            else:
                bot.memory.chat_memory.add_ai_message(msg.content)
        
        # Get response for new message
        data = request.get_json()
        messages = data.get('messages', [])
        new_message = data.get('newMessage', '')
        
        # Process the message with the chatbot
        response = bot.get_response(new_message)
        
        # Generate audio if needed
        audio_data = tts.text_to_speech(response)
        audio_base64 = base64.b64encode(audio_data).decode('utf-8')
        
        return jsonify({
            'message': {
                'role': 'assistant',
                'content': response
            },
            'audioBase64': audio_base64
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/speech-to-text', methods=['POST'])
def speech_to_text():
    """Convert speech to text"""
    try:
        global stt
        if stt is None:
            from speech_to_text import WhisperSTT
            stt = WhisperSTT()
            
        data = request.get_json()
        audio_base64 = data.get('audio', '')
        
        # Convert base64 to audio and process
        text = stt.transcribe_audio(audio_base64)
        
        return jsonify({
            'text': text
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/text-to-speech', methods=['POST'])
def text_to_speech():
    """Convert text to speech"""
    try:
        global tts
        if tts is None:
            from text_to_speech import GoogleTTS
            tts = GoogleTTS()
            
        data = request.get_json()
        text = data.get('text', '')
        
        # Convert text to speech
        audio_base64 = tts.synthesize_speech(text)
        
        return jsonify({
            'audioBase64': audio_base64
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)