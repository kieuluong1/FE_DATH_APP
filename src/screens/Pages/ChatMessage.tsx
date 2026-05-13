import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import Color from '../../Color';
import ChatbotIcon from './ChatbotIcon';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatMessageProps {
  chat: ChatMessage;
  userImage: any;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ chat, userImage }) => {
  const isBot = chat.role === 'assistant';

  return (
    <View style={[
      styles.messageContainer,
      !isBot && styles.userMessageContainer
    ]}>
      {/* Avatar/Icon */}
      <View style={styles.avatarContainer}>
        {isBot ? (
          <ChatbotIcon width={35} height={35} />
        ) : (
          <Image source={userImage} style={styles.userAvatar} />
        )}
      </View>

      {/* Message Bubble */}
      <View style={[
        styles.messageBubble,
        isBot ? styles.botBubble : styles.userBubble
      ]}>
        <Text style={[
          styles.messageText,
          isBot && styles.botMessageText
        ]}>
          {chat.content}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
    flexDirection: 'row-reverse',
  },
  avatarContainer: {
    marginHorizontal: 8,
  },
  userAvatar: {
    width: 35,
    height: 35,
    borderRadius: 18,
  },
  messageBubble: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxWidth: '75%',
  },
  botBubble: {
    backgroundColor: Color.tabBar,
  },
  userBubble: {
    backgroundColor: '#e3f2fd',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
  },
  botMessageText: {
    color: Color.light,
  },
});

export default ChatMessage;
