import React, { useRef, useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Color from '../../Color';

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatFormProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  generateBotResponse: (history: ChatMessage[]) => Promise<void>;
  isSending: boolean;
  setIsSending: React.Dispatch<React.SetStateAction<boolean>>;
}

const ChatForm: React.FC<ChatFormProps> = ({
  chatHistory,
  setChatHistory,
  generateBotResponse,
  isSending,
  setIsSending,
}) => {
  const inputRef = useRef<TextInput>(null);
  const [message, setMessage] = useState('');

  const handleFormSubmit = async () => {
    const userMessage = message.trim();
    
    if (!userMessage || isSending) return;

    // Clear input
    setMessage('');

    setIsSending(true);

    // Add user message to history
    const newHistory = [...chatHistory, { role: 'user' as const, content: userMessage }];
    setChatHistory(newHistory);

    // Add thinking message
    setTimeout(() => {
      setChatHistory((prev) => [...prev, { role: 'assistant' as const, content: 'Thinking...' }]);
    }, 600);

    // Generate bot response
    await generateBotResponse(newHistory);
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.inputContainer}>
        <TextInput
          ref={inputRef}
          style={styles.messageInput}
          placeholder="Nhập câu hỏi ..."
          placeholderTextColor="#999"
          editable={!isSending}
          multiline={true}
          value={message}
          onChangeText={setMessage}
        />
        <TouchableOpacity 
          onPress={handleFormSubmit}
          disabled={isSending}
          style={styles.sendButton}
        >
          <Icon 
            name="arrow-up-circle-sharp" 
            size={38} 
            color={isSending ? '#ccc' : Color.tabBar}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messageInput: {
    flex: 1,
    backgroundColor: Color.light,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: Color.tabBar,
    marginRight: 8,
    maxHeight: 100,
  },
  sendButton: {
    padding: 4,
  },
});

export default ChatForm;
