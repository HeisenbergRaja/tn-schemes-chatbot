import axios from 'axios';
import { ChatRequest, ChatResponse, AudioResponse } from '../types/chat';

const API_URL = 'http://192.168.1.101:8000'; // Your computer's local IP address

export const chatAPI = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    try {
      const response = await axios.post(`${API_URL}/api/chat`, request);
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  sendAudio: async (audioBase64: string): Promise<AudioResponse> => {
    try {
      const response = await axios.post(`${API_URL}/api/speech-to-text`, {
        audio: audioBase64,
      });
      return response.data;
    } catch (error) {
      console.error('Error sending audio:', error);
      throw error;
    }
  },
};