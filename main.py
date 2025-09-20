from dotenv import load_dotenv
from chatbot import TamilNaduGovtBot
from speech_to_text import WhisperSTT
from text_to_speech import GoogleTTS
import os

def main():
    # Load environment variables
    load_dotenv()
    
    # Initialize components
    chatbot = TamilNaduGovtBot()
    stt = WhisperSTT()
    tts = GoogleTTS()
    
    print("Tamil Nadu Government Schemes Voice Assistant")
    print("-------------------------------------------")
    print("Speak your question or type 't' to use text input (press Ctrl+C to exit)")
    
    while True:
        try:
            mode = input("\nPress Enter to speak or 't' for text input: ").lower()
            
            # Get user input
            if mode == 't':
                user_input = input("You: ")
            else:
                print("Listening...")
                user_input = stt.transcribe()
                print(f"You said: {user_input}")
            
            # Get chatbot response
            response = chatbot.get_response(user_input)
            print(f"\nAssistant: {response}")
            
            # Convert response to speech
            print("Speaking...")
            audio = tts.text_to_speech(response)
            tts.play_audio(audio)
            
        except KeyboardInterrupt:
            print("\nGoodbye!")
            break
        except Exception as e:
            print(f"An error occurred: {str(e)}")

if __name__ == "__main__":
    main()
    cd mobile
    npx expo start