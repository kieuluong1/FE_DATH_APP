import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, SafeAreaView, ActivityIndicator } from "react-native";
import Color from "../../Color";
import Icon from 'react-native-vector-icons/Ionicons';
import NameScreen from "../../NameScreen";
import { useCallback, useEffect, useState } from "react";
import api from "../../utils/Api";
import { useFocusEffect } from "@react-navigation/native";
import Echo from "laravel-echo";
import Pusher from "pusher-js/react-native";

const Chatting = ({ navigation }: any) => {
    window.Pusher = Pusher;
    const echo = new Echo({
        broadcaster: "pusher",
        cluster:    'mt1',
        key: "pf2vclqn8cierkinkqo5",
        wsHost: "homestaymobile.deloydz.com",
        wsPort: 8081,
        wssPort: 8081,
        forceTLS: false,
        encrypted: false,
        disableStats: true,
        enabledTransports: ["ws", "wss"],
    })

    const [dataBanBe, setDataBanBe] = useState([]);
    const [dataMessages, setDataMessages] = useState([]);
    const [id_nhan, setIdNhan]  = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const getData = async () => {
        setIsLoading(true);
        await api.get('nguoi-dung/ban-be')
            .then(res => {
                setDataBanBe(res.data.data_ban_be || []);
                setIdNhan(res.data.id_nhan);
            })
            .catch((err) => {
                console.log(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }

    const getDataMessages = async () => {
        await api.get('nguoi-dung/list-message')
            .then((res) => {
                setDataMessages(res.data.data || []);
            })
            .catch((err) => {
                console.log(err);
            });
    }

    useEffect(() => {
        if (id_nhan !== 0) {
            const channelName = `chat_ban_be_${id_nhan}`;
            echo.channel(channelName)
                .listen(".chatBanBe", (e: any) => {
                    getDataMessages();
                });
            return () => {
                echo.leaveChannel(channelName);
            };
        }
    }, [id_nhan]);

    useFocusEffect(
        useCallback(() => {
            getData();
            getDataMessages();
        }, [])
    );

    const formatTime = (timeString: any) => {
        if (!timeString || timeString === null || timeString === undefined) return '';
        try {
            const date = new Date(timeString);
            if (isNaN(date.getTime())) return '';
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${hours}:${minutes} ${day}/${month}/${year}`;
        } catch {
            return '';
        }
    };

    const defaultAvatar = "https://i.pinimg.com/736x/4f/8a/1d/4f8a1d0e0730b4f3d51bd141d60ba433.jpg";

    const filteredMessages = dataMessages.filter(item => 
        item.ho_ten?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Custom Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="arrow-back" size={22} color="#1e293b" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Tin Nhắn</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Icon name="search" size={20} color="#94a3b8" />
                    <TextInput 
                        style={styles.searchInput}
                        placeholder="Tìm kiếm tin nhắn"
                        placeholderTextColor="#94a3b8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Icon name="close-circle" size={20} color="#94a3b8" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Friends Horizontal Scroll */}
            {dataBanBe.length > 0 && (
                <View style={styles.friendsSection}>
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.friendsScroll}
                    >
                        {dataBanBe.map((item, index) => (
                            <TouchableOpacity 
                                key={index}
                                style={styles.friendItem}
                                onPress={() => navigation.navigate(NameScreen.ChatDetail, { id: item.id })}
                            >
                                <View style={styles.avatarContainer}>
                                    <Image 
                                        style={styles.friendAvatar}
                                        source={{ uri: item.anh_dai_dien || defaultAvatar }}
                                    />
                                    <View style={styles.onlineIndicator} />
                                </View>
                                <Text style={styles.friendName} numberOfLines={1}>
                                    {item.ho_ten?.split(' ').pop() || 'User'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Messages List */}
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text style={styles.loadingText}>Đang tải tin nhắn...</Text>
                </View>
            ) : filteredMessages.length > 0 ? (
                <ScrollView 
                    style={styles.messagesList}
                    contentContainerStyle={styles.messagesContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.sectionLabel}>
                        <Text style={styles.sectionLabelText}>Tin nhắn gần đây</Text>
                    </View>
                    {filteredMessages.map((item, index) => (
                        <TouchableOpacity 
                            key={index}
                            style={styles.messageCard}
                            onPress={() => navigation.navigate(NameScreen.ChatDetail, { id: item.id })}
                            activeOpacity={0.7}
                        >
                            <View style={styles.messageAvatarWrapper}>
                                <Image 
                                    style={styles.messageAvatar}
                                    source={{ uri: item.anh_dai_dien || defaultAvatar }}
                                />
                                {item.is_online && <View style={styles.messageOnlineIndicator} />}
                            </View>
                            
                            <View style={styles.messageContent}>
                                <View style={styles.messageHeader}>
                                    <Text style={styles.messageName} numberOfLines={1}>
                                        {item.ho_ten}
                                    </Text>
                                </View>
                                <View style={styles.messagePreview}>
                                    <Text
                                        style={[
                                            styles.messageText,
                                            item.is_minh_gui && styles.messageTextSent
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {item.is_minh_gui ? 'Bạn: ' : ''}{item.message_cuoi || 'Bắt đầu cuộc trò chuyện'}
                                    </Text>
                                    <Text style={styles.messageTimeFormat}>
                                        {formatTime(item.time_send)}
                                    </Text>
                                    {item.so_tin_chua_doc > 0 && (
                                        <View style={styles.unreadBadge}>
                                            <Text style={styles.unreadText}>{item.so_tin_chua_doc}</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            ) : (
                <View style={styles.emptyContainer}>
                    <View style={styles.emptyIconWrapper}>
                        <Icon name="chatbubbles-outline" size={64} color="#cbd5e1" />
                    </View>
                    <Text style={styles.emptyTitle}>Không có tin nhắn</Text>
                    <Text style={styles.emptySubtitle}>
                        {searchQuery 
                            ? 'Không tìm thấy tin nhắn phù hợp' 
                            : 'Bắt đầu trò chuyện với bạn bè của bạn'}
                    </Text>
                    {dataBanBe.length > 0 && (
                        <TouchableOpacity 
                            style={styles.startChatButton}
                            onPress={() => navigation.navigate(NameScreen.Friend)}
                        >
                            <Icon name="people-outline" size={18} color="#2563eb" />
                            <Text style={styles.startChatText}>Kết bạn để nhắn tin</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#1e293b',
    },
    friendsSection: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    friendsScroll: {
        paddingHorizontal: 16,
        gap: 16,
    },
    friendItem: {
        alignItems: 'center',
        width: 65,
    },
    avatarContainer: {
        position: 'relative',
    },
    friendAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        borderWidth: 2,
        borderColor: '#e2e8f0',
    },
    onlineIndicator: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#22c55e',
        borderWidth: 2,
        borderColor: '#fff',
    },
    friendName: {
        fontSize: 12,
        fontWeight: '500',
        color: '#64748b',
        marginTop: 6,
        textAlign: 'center',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748b',
    },
    messagesList: {
        flex: 1,
    },
    messagesContent: {
        paddingBottom: 20,
    },
    sectionLabel: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
    },
    sectionLabelText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748b',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    messageCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginVertical: 4,
        padding: 14,
        borderRadius: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    messageAvatarWrapper: {
        position: 'relative',
    },
    messageAvatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
    },
    messageOnlineIndicator: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#22c55e',
        borderWidth: 2,
        borderColor: '#fff',
    },
    messageContent: {
        flex: 1,
        marginLeft: 12,
    },
    messageHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    messageName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
        flex: 1,
    },
    messageTime: {
        fontSize: 12,
        color: '#94a3b8',
        marginLeft: 8,
    },
    messagePreview: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    messageText: {
        flex: 1,
        fontSize: 14,
        color: '#64748b',
    },
    messageTimeFormat: {
        fontSize: 11,
        color: '#94a3b8',
        marginLeft: 8,
    },
    messageTextSent: {
        color: '#2563eb',
        fontWeight: '500',
    },
    unreadBadge: {
        backgroundColor: '#2563eb',
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
        marginLeft: 8,
    },
    unreadText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#fff',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyIconWrapper: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#64748b',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#94a3b8',
        textAlign: 'center',
        lineHeight: 20,
    },
    startChatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginTop: 20,
        gap: 6,
    },
    startChatText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2563eb',
    },
});

export default Chatting;