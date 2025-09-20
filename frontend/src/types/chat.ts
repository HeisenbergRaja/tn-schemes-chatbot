export interface Message {
  role: 'user' | 'assistant';
  content: string;
  audioBase64?: string;
}

export interface ChatResponse {
  text: string;
  audioBase64: string;
}

export interface ChatRequest {
  messages: Message[];
  newMessage: string;
}