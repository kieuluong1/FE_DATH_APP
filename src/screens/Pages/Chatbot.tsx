import React, { useState, useEffect, useRef } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, 
    Platform, ScrollView, ActivityIndicator, Animated 
} from 'react-native';
import Color from '../../Color';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../utils/Api';
import ChatbotIcon from './ChatbotIcon';

const link_user = require('../../assets/images/user.png');

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

interface QuickReply {
    id: string;
    text: string;
    icon: string;
}

const QUICK_REPLIES: QuickReply[] = [
    { id: '1', text: 'Tìm phòng', icon: 'search' },
    { id: '2', text: 'Giá phòng', icon: 'pricetag' },
    { id: '3', text: 'Đặt phòng', icon: 'bed' },
    { id: '4', text: 'Tiện ích', icon: 'grid' },
    { id: '5', text: 'Liên hệ', icon: 'call' },
];

const Chatbot = ({ navigation }: any) => {
    const scrollViewRef = useRef<ScrollView>(null);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isSending, setIsSending] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [message, setMessage] = useState('');

    // Animation for typing indicator
    const [dotAnimation, setDotAnimation] = useState(0);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isTyping) {
            interval = setInterval(() => {
                setDotAnimation(prev => (prev + 1) % 4);
            }, 400);
        }
        return () => clearInterval(interval);
    }, [isTyping]);

    useEffect(() => {
        if (scrollViewRef.current) {
            setTimeout(() => {
                scrollViewRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [chatHistory, isTyping]);

    useEffect(() => {
        loadChatHistory();
    }, []);

    const loadChatHistory = async () => {
        try {
            const response = await api.get('/tu-van-ai/history');
            if (response.data.success && response.data.history) {
                const formattedHistory = response.data.history.map((item: any) => ({
                    role: item.role === 'user' ? 'user' : 'assistant',
                    content: item.content
                }));
                setChatHistory(formattedHistory);
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
        }
    };

    const generateBotResponse = async (history: ChatMessage[]) => {
        try {
            const userMessage = history[history.length - 1].content;
            
            setIsTyping(true);

            const response = await api.post('/tu-van-ai', { message: userMessage });
            
            setIsTyping(false);

            if (response.data.success && response.data.history) {
                // Kiểm tra nếu là fallback response
                if (response.data.is_fallback) {
                    // Hiển thị message từ backend
                    const formattedHistory = response.data.history.map((item: any) => ({
                        role: item.role === 'user' ? 'user' : 'assistant',
                        content: item.content
                    }));
                    setChatHistory(formattedHistory);
                } else {
                    const formattedHistory = response.data.history.map((item: any) => ({
                        role: item.role === 'user' ? 'user' : 'assistant',
                        content: item.content
                    }));
                    setChatHistory(formattedHistory);
                }
            } else {
                const errorMsg = response.data.message || 'Xin lỗi, tôi đang gặp sự cố. Vui lòng thử lại sau.';
                setChatHistory(prev => [
                    ...prev.filter(msg => msg.content !== 'Đang trả lời...'),
                    { role: 'assistant', content: errorMsg }
                ]);
            }
        } catch (error: any) {
            setIsTyping(false);
            console.error('Error generating bot response:', error);
            
            // Xử lý debounce từ backend
            if (error?.response?.status === 429 || error?.response?.data?.is_debounce) {
                setChatHistory(prev => [
                    ...prev.filter(msg => msg.content !== 'Đang trả lời...'),
                    { role: 'assistant', content: '⏳ Vui lòng chờ vài giây trước khi gửi tin nhắn tiếp theo.' }
                ]);
                return;
            }
            
            const errorMessage = 'Xin lỗi, tôi đang gặp sự cố. Vui lòng thử lại sau.';
            
            setChatHistory(prev => [
                ...prev.filter(msg => msg.content !== 'Đang trả lời...'),
                { role: 'assistant', content: errorMessage }
            ]);
        } finally {
            setIsSending(false);
        }
    };

    const handleSendMessage = async () => {
        const userMessage = message.trim();
        if (!userMessage || isSending) return;

        setMessage('');
        setIsSending(true);

        const newHistory = [...chatHistory, { role: 'user' as const, content: userMessage }];
        setChatHistory(newHistory);

        // Add typing indicator
        setTimeout(() => {
            setChatHistory(prev => [...prev, { role: 'assistant' as const, content: 'Đang trả lời...' }]);
        }, 300);

        await generateBotResponse(newHistory);
    };

    const handleQuickReply = (text: string) => {
        setMessage(text);
        setIsSending(true);

        const newHistory = [...chatHistory, { role: 'user' as const, content: text }];
        setChatHistory(newHistory);

        setTimeout(() => {
            setChatHistory(prev => [...prev, { role: 'assistant' as const, content: 'Đang trả lời...' }]);
        }, 300);

        generateBotResponse([...newHistory, { role: 'user', content: text }]);
    };

    const getTypingDots = () => {
        return '.'.repeat(dotAnimation);
    };

    return (
        <KeyboardAvoidingView 
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
        >
            {/* Header */}
            <View style={styles.headerContainer}>
                <View style={styles.headerContent}>
                    <View style={styles.avatarContainer}>
                        <ChatbotIcon width={36} height={36} />
                    </View>
                    <View style={styles.headerInfo}>
                        <Text style={styles.headerTitle}>DZHOME AI</Text>
                        <View style={styles.statusContainer}>
                            <View style={styles.onlineDot} />
                            <Text style={styles.headerStatus}>Đang hoạt động</Text>
                        </View>
                    </View>
                </View>
                <TouchableOpacity style={styles.clearButton} onPress={() => setChatHistory([])}>
                    <Icon name="trash-outline" size={22} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Chat Body */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.chatBodyContainer}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.chatContent}
            >
                {/* Welcome Message */}
                <View style={styles.welcomeContainer}>
                    <View style={styles.welcomeBotAvatar}>
                        <ChatbotIcon width={32} height={32} />
                    </View>
                    <View style={styles.welcomeBubble}>
                        <Text style={styles.welcomeText}>
                            Xin chào! 👋{'\n'}Tôi là **DZHOME AI**, trợ lý tư vấn homestay.{'\n\n'}
                            Tôi có thể giúp bạn:{'\n'}
                            🔍 Tìm phòng phù hợp{'\n'}
                            💰 Xem giá và khuyến mãi{'\n'}
                            📅 Hướng dẫn đặt phòng
                        </Text>
                    </View>
                </View>

                {/* Chat History */}
                {chatHistory.length === 1 && chatHistory[0].role === 'user' && (
                    <View style={styles.singleMessageContainer}>
                        <Text style={styles.singleMessageHint}>
                            Đang trả lời...
                        </Text>
                    </View>
                )}

                {chatHistory.map((chat, index) => (
                    <View key={index} style={chat.role === 'user' ? styles.userMessageWrapper : styles.botMessageWrapper}>
                        {chat.role === 'assistant' && (
                            <View style={styles.botAvatarSmall}>
                                <ChatbotIcon width={28} height={28} />
                            </View>
                        )}
                        <View style={[
                            styles.messageBubble,
                            chat.role === 'user' ? styles.userBubble : styles.botBubble
                        ]}>
                            <Text style={[
                                styles.messageText,
                                chat.role === 'user' ? styles.userMessageText : styles.botMessageText
                            ]}>
                                {chat.content === 'Đang trả lời...' 
                                    ? `Đang trả lời${getTypingDots()}`
                                    : chat.content
                                }
                            </Text>
                            <Text style={[
                                styles.messageTime,
                                chat.role === 'user' ? styles.userTimeText : styles.botTimeText
                            ]}>
                                {new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                        </View>
                        {chat.role === 'user' && (
                            <View style={styles.userAvatarSmall}>
                                <Icon name="person" size={20} color="#fff" />
                            </View>
                        )}
                    </View>
                ))}

                {/* Typing Animation */}
                {isTyping && (
                    <View style={styles.botMessageWrapper}>
                        <View style={styles.botAvatarSmall}>
                            <ChatbotIcon width={28} height={28} />
                        </View>
                        <View style={[styles.messageBubble, styles.botBubble]}>
                            <View style={styles.typingContainer}>
                                <ActivityIndicator size="small" color={Color.tabBar} />
                                <Text style={styles.typingText}>AI đang trả lời...</Text>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Quick Replies */}
            {chatHistory.length <= 1 && (
                <View style={styles.quickRepliesContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRepliesContent}>
                        {QUICK_REPLIES.map((reply) => (
                            <TouchableOpacity 
                                key={reply.id}
                                style={styles.quickReplyButton}
                                onPress={() => handleQuickReply(reply.text)}
                                disabled={isSending}
                            >
                                <Icon name={reply.icon} size={16} color={Color.tabBar} />
                                <Text style={styles.quickReplyText}>{reply.text}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Chat Footer */}
            <View style={styles.footerContainer}>
                <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.messageInput}
                            placeholder="Nhập tin nhắn..."
                            placeholderTextColor="#999"
                            multiline
                            maxLength={500}
                            value={message}
                            onChangeText={setMessage}
                        />
                    </View>
                    <TouchableOpacity 
                        onPress={handleSendMessage}
                        disabled={!message.trim() || isSending}
                        style={[
                            styles.sendButton,
                            (!message.trim() || isSending) && styles.sendButtonDisabled
                        ]}
                    >
                        {isSending ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Icon name="send" size={22} color="#fff" />
                        )}
                    </TouchableOpacity>
                </View>
                <Text style={styles.footerHint}>DZHOME AI có thể mắc lỗi. Hãy kiểm tra thông tin quan trọng.</Text>
            </View>
        </KeyboardAvoidingView>
    );
};

import { TextInput } from 'react-native';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    headerContainer: {
        backgroundColor: Color.tabBar,
        paddingTop: 50,
        paddingBottom: 16,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerInfo: {
        marginLeft: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    onlineDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#22c55e',
        marginRight: 6,
    },
    headerStatus: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.9)',
    },
    clearButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    chatBodyContainer: {
        flex: 1,
    },
    chatContent: {
        paddingHorizontal: 16,
        paddingVertical: 20,
    },
    welcomeContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        alignItems: 'flex-start',
    },
    welcomeBotAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    welcomeBubble: {
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 12,
        maxWidth: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
    },
    welcomeText: {
        color: '#333',
        fontSize: 14,
        lineHeight: 22,
    },
    userMessageWrapper: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 12,
        alignItems: 'flex-end',
    },
    botMessageWrapper: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginBottom: 12,
        alignItems: 'flex-end',
    },
    botAvatarSmall: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    userAvatarSmall: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Color.tabBar,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
    },
    messageBubble: {
        maxWidth: '75%',
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    userBubble: {
        backgroundColor: Color.tabBar,
        borderBottomRightRadius: 4,
    },
    botBubble: {
        backgroundColor: '#fff',
        borderBottomLeftRadius: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
    },
    messageText: {
        fontSize: 14,
        lineHeight: 20,
    },
    userMessageText: {
        color: '#fff',
    },
    botMessageText: {
        color: '#333',
    },
    messageTime: {
        fontSize: 10,
        marginTop: 4,
    },
    userTimeText: {
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'right',
    },
    botTimeText: {
        color: '#999',
    },
    singleMessageContainer: {
        alignItems: 'center',
        marginVertical: 10,
    },
    singleMessageHint: {
        fontSize: 13,
        color: '#666',
    },
    typingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    typingText: {
        fontSize: 13,
        color: '#999',
    },
    quickRepliesContainer: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    quickRepliesContent: {
        gap: 10,
        paddingRight: 16,
    },
    quickReplyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#fef2f2',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Color.tabBar + '30',
    },
    quickReplyText: {
        fontSize: 13,
        color: Color.tabBar,
        fontWeight: '600',
    },
    footerContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
    },
    inputWrapper: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        maxHeight: 100,
    },
    messageInput: {
        fontSize: 15,
        color: '#333',
        maxHeight: 80,
    },
    sendButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Color.tabBar,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Color.tabBar,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    sendButtonDisabled: {
        backgroundColor: '#ccc',
        shadowOpacity: 0,
        elevation: 0,
    },
    footerHint: {
        fontSize: 11,
        color: '#999',
        textAlign: 'center',
        marginTop: 8,
    },
});

export default Chatbot;