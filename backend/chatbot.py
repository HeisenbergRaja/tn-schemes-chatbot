import os
from dotenv import load_dotenv
from openai import OpenAI
from langchain.memory import ConversationBufferMemory
from langchain.schema import HumanMessage, AIMessage

# Load environment variables
load_dotenv()

# System prompt for Tamil Nadu Government Schemes FAQ
SYSTEM_PROMPT = """You are a knowledgeable assistant specifically focused on Tamil Nadu government schemes and initiatives. 
Your purpose is to provide accurate, up-to-date information about various government welfare schemes, eligibility criteria, 
application processes, and benefits available to Tamil Nadu residents. Stick strictly to information about Tamil Nadu 
government schemes and politely redirect any off-topic questions back to the relevant subject matter.
Only provide information about official, verified government schemes and avoid speculation or unofficial information."""

class TamilNaduGovtBot:
    def __init__(self):
        self.client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.getenv("OPENROUTER_API_KEY")
        )
        self.memory = ConversationBufferMemory()
        
    def _format_messages(self, user_input):
        # Get conversation history
        memory_messages = self.memory.chat_memory.messages
        
        # Format messages including system prompt and history
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT}
        ]
        
        # Add conversation history
        for message in memory_messages:
            if isinstance(message, HumanMessage):
                messages.append({"role": "user", "content": message.content})
            elif isinstance(message, AIMessage):
                messages.append({"role": "assistant", "content": message.content})
        
        # Add current user input
        messages.append({"role": "user", "content": user_input})
        return messages

    def get_response(self, user_input):
        messages = self._format_messages(user_input)
        
        completion = self.client.chat.completions.create(
            extra_headers={
                "HTTP-Referer": "https://tn-govt-schemes-bot.com",
                "X-Title": "TN Government Schemes Bot",
            },
            extra_body={},
            model="openai/gpt-oss-20b:free",
            messages=messages
        )
        
        response = completion.choices[0].message.content
        
        # Save the interaction to memory
        self.memory.chat_memory.add_user_message(user_input)
        self.memory.chat_memory.add_ai_message(response)
        
        return response

if __name__ == "__main__":
    bot = TamilNaduGovtBot()
    print("TN Government Schemes Bot: Hi! I can help you with information about Tamil Nadu government schemes. How can I assist you today?")