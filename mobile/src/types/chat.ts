export interface Message {
  role: 'user' | 'assistant';
  content: string;
  audioBase64?: string;
}

export interface ChatRequest {
  messages: Message[];
  newMessage: string;
}

export interface ChatResponse {
  message: Message;
  audioBase64?: string;
}

export interface AudioResponse {
  text: string;
  audioBase64: string;
}