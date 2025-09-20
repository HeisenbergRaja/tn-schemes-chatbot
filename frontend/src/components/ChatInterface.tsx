import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Container,
  Stack,
} from '@mui/material';
import { Send, Mic, Stop, VolumeUp } from '@mui/icons-material';
import { useReactMediaRecorder } from 'react-media-recorder';
import axios from 'axios';
import { Message, ChatResponse } from '../types/chat';

const API_URL = 'http://localhost:8000';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const {
    status,
    startRecording,
    stopRecording,
    mediaBlobUrl,
  } = useReactMediaRecorder({ audio: true });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: inputText,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await axios.post<ChatResponse>(`${API_URL}/chat`, {
        messages,
        newMessage: inputText,
      });

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.data.text,
        audioBase64: response.data.audioBase64,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleStopRecording = async () => {
    stopRecording();
    if (mediaBlobUrl) {
      const blob = await fetch(mediaBlobUrl).then(r => r.blob());
      const formData = new FormData();
      formData.append('file', blob, 'audio.wav');

      try {
        const response = await axios.post(`${API_URL}/transcribe`, formData);
        setInputText(response.data.text);
      } catch (error) {
        console.error('Error transcribing audio:', error);
      }
    }
  };

  const playAudio = (audioBase64: string) => {
    if (audioRef.current) {
      audioRef.current.src = `data:audio/mp3;base64,${audioBase64}`;
      audioRef.current.play();
    }
  };

  return (
    <Container maxWidth="md" sx={{ height: '100vh', py: 2 }}>
      <Typography variant="h4" component="h1" gutterBottom textAlign="center">
        Tamil Nadu Government Schemes Assistant
      </Typography>
      
      <Paper 
        elevation={3} 
        sx={{ 
          height: 'calc(100% - 100px)', 
          display: 'flex', 
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <Box sx={{ 
          flex: 1, 
          overflow: 'auto', 
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1
        }}>
          {messages.map((message, index) => (
            <Paper
              key={index}
              sx={{
                p: 1,
                maxWidth: '80%',
                alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
                backgroundColor: message.role === 'user' ? 'primary.light' : 'grey.100',
              }}
            >
              <Typography color={message.role === 'user' ? 'white' : 'text.primary'}>
                {message.content}
              </Typography>
              {message.audioBase64 && (
                <IconButton
                  size="small"
                  onClick={() => playAudio(message.audioBase64!)}
                  sx={{ ml: 1 }}
                >
                  <VolumeUp />
                </IconButton>
              )}
            </Paper>
          ))}
          <div ref={messagesEndRef} />
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}
        >
          <IconButton 
            onClick={status === 'recording' ? handleStopRecording : startRecording}
            color={status === 'recording' ? 'error' : 'default'}
          >
            {status === 'recording' ? <Stop /> : <Mic />}
          </IconButton>
          
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={isLoading}
          />
          
          <IconButton 
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            color="primary"
          >
            <Send />
          </IconButton>
        </Stack>
      </Paper>

      <audio ref={audioRef} hidden />
    </Container>
  );
};

export default ChatInterface;