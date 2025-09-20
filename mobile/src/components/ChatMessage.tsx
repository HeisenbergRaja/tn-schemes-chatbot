import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { Message } from '../types/chat';

interface ChatMessageProps {
  message: Message;
  onPlayAudio?: (audioBase64: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onPlayAudio }) => {
  const theme = useTheme();
  const isUser = message.role === 'user';

  return (
    <View style={[
      styles.messageContainer,
      isUser ? styles.userMessage : styles.assistantMessage
    ]}>
      <Card style={[
        styles.messageCard,
        { backgroundColor: isUser ? theme.colors.primary : theme.colors.surface }
      ]}>
        <Card.Content>
          <Text style={{ color: isUser ? 'white' : theme.colors.onSurface }}>
            {message.content}
          </Text>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    marginVertical: 4,
    marginHorizontal: 8,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
  },
  messageCard: {
    borderRadius: 12,
  },
});

export default ChatMessage;