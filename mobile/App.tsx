import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { 
  Provider as PaperProvider,
  TextInput,
  Button,
  Card,
  Text,
  IconButton,
  MD3Colors,
} from 'react-native-paper';
import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import axios from 'axios';

const API_URL = 'http://192.168.1.X:8000'; // Replace X with your actual local IP address

interface Message {
  role: 'user' | 'assistant';
  content: string;
  audioBase64?: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    // Request audio permissions
    Audio.requestPermissionsAsync();
    
    // Cleanup function
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);

    if (uri) {
      const formData = new FormData();
      formData.append('file', {
        uri,
        type: 'audio/x-wav',
        name: 'speech.wav'
      } as any);

      try {
        const response = await axios.post(`${API_URL}/transcribe`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        
        if (response.data.text) {
          setInputText(response.data.text);
        }
      } catch (error) {
        console.error('Transcription error:', error);
      }
    }
  };

  const playAudio = async (audioBase64: string) => {
    try {
      if (sound) {
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: `data:audio/mp3;base64,${audioBase64}` }
      );
      setSound(newSound);
      await newSound.playAsync();
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: inputText,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        messages: messages,
        newMessage: userMessage.content,
      });

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.data.text,
        audioBase64: response.data.audioBase64,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  return (
    <PaperProvider>
      <View style={styles.container}>
        <StatusBar style="auto" />
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd()}
        >
          {messages.map((message, index) => (
            <Card
              key={index}
              style={[
                styles.messageCard,
                message.role === 'user' ? styles.userMessage : styles.botMessage,
              ]}
            >
              <Card.Content>
                <Text>{message.content}</Text>
              </Card.Content>
              {message.role === 'assistant' && message.audioBase64 && (
                <Card.Actions>
                  <IconButton
                    icon="play"
                    mode="contained"
                    onPress={() => playAudio(message.audioBase64!)}
                  />
                </Card.Actions>
              )}
            </Card>
          ))}
        </ScrollView>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.inputContainer}
        >
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type your message..."
            multiline
          />
          <IconButton
            icon={isRecording ? "stop" : "microphone"}
            mode="contained"
            onPress={isRecording ? stopRecording : startRecording}
            style={styles.recordButton}
          />
          <Button
            mode="contained"
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            Send
          </Button>
        </KeyboardAvoidingView>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
  },
  messagesContainer: {
    flex: 1,
    padding: 10,
  },
  messageCard: {
    marginVertical: 5,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#e3f2fd',
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    marginRight: 10,
    maxHeight: 100,
  },
  recordButton: {
    marginRight: 10,
  },
});