import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Color from "../../Color";
import Icon from 'react-native-vector-icons/Ionicons';
import api from "../../utils/Api";
import { useCallback, useEffect, useRef, useState } from "react";
import Toast from "react-native-toast-message";
import { useFocusEffect } from "@react-navigation/native";
import Echo from "laravel-echo";
import Pusher from "pusher-js/react-native";


const ChatDetail = ({ route, navigation }: { route: any; navigation: any }) => {
    window.Pusher = Pusher;
    const echo = useRef(new Echo({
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
    })).current;

    // receiver_id từ navigation params - đây là ID của người đang chat
    const { id: receiver_id } = route.params;
    const [banBe, setBanbe] = useState({});
    const [dataChat, setDataChat] = useState([]);
    const [message, setMessage] = useState('');
    const [currentUserId, setCurrentUserId] = useState(0);
    const channelRef = useRef<any>(null);

    const getData = async () => {
        try {
            const res = await api.get('nguoi-dung/chat/' + receiver_id);
            if (res.data.status) {
                setBanbe(res.data.ban_be);
                // Sort by created_at ASC để đảm bảo thứ tự đúng
                const sortedMessages = [...res.data.data].sort((a, b) => {
                    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
                });
                setDataChat(sortedMessages);
                setCurrentUserId(res.data.id_nhan);
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Thông báo',
                    text2: res.data.message,
                });
            }
        } catch (err: any) {
            console.log('Lỗi getData:', err.response?.data);
        }
    }

    const SendTinNhan = async () => {
        if (!message.trim()) return;

        var payload = {
            message         : message,
            id_nguoi_nhan:   receiver_id,
        }
        try {
            const res = await api.post('nguoi-dung/action-chat', payload);
            setMessage('');
            if (res.data.status) {
                // Append đúng vào cuộc trò chuyện hiện tại với created_at
                const newMsg = {
                    ...res.data.data,
                    created_at: new Date().toISOString()
                };
                setDataChat(prev => [...prev, newMsg].sort((a, b) =>
                    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                ));
            }
        } catch (err: any) {
            console.log('Lỗi gửi tin nhắn:', err.response?.data);
        }
    }

    useEffect(() => {
        // Cleanup channel cũ
        if (channelRef.current) {
            echo.leaveChannel(`chat_ban_be_${receiver_id}`);
            channelRef.current = null;
        }

        if (receiver_id) {
            // Listen trên channel của receiver_id (người nhận tin nhắn)
            channelRef.current = echo.channel(`chat_ban_be_${receiver_id}`)
                .listen(".chatBanBe", (e: any) => {
                    // Khi có tin nhắn mới, reload đúng cuộc trò chuyện hiện tại
                    if (e.nguoi_gui === receiver_id || e.nguoi_nhan === receiver_id) {
                        getData();
                    }
                });
        }

        return () => {
            if (channelRef.current) {
                echo.leaveChannel(`chat_ban_be_${receiver_id}`);
                channelRef.current = null;
            }
        };
    }, [receiver_id]);

    // Reload khi quay lại màn hình hoặc khi receiver_id thay đổi
    useFocusEffect(
        useCallback(() => {
            // Reset data trước khi fetch mới
            setDataChat([]);
            getData();
        }, [receiver_id])
    );

    // Scroll to bottom when messages change
    const scrollViewRef = useRef<ScrollView>(null);
    useEffect(() => {
        if (dataChat.length > 0 && scrollViewRef.current) {
            setTimeout(() => {
                scrollViewRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [dataChat]);


    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.itemsAva}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="chevron-back" size={20}></Icon>
                    </TouchableOpacity>
                    
                    <Image style={styles.image} source={{ uri: banBe.anh_dai_dien ?? "https://i.pinimg.com/736x/4f/8a/1d/4f8a1d0e0730b4f3d51bd141d60ba433.jpg" }} />
                    <Text style={styles.name}>
                        {banBe && banBe.ho_ten}
                    </Text>

                </View>
                <View style={styles.groupIcon}>
                    <Icon name="call" size={20} style={styles.icon} />
                    <Icon name="videocam" size={20} style={styles.icon} />
                    <Icon name="ellipsis-vertical-sharp" size={20} style={styles.icon} />
                </View>
            </View>
            <View style={styles.body}>
                <ScrollView ref={scrollViewRef} style={styles.bodyChatbotContainer} showsVerticalScrollIndicator={false}>
                    <View style={styles.content}>
                        {dataChat.length > 0 && dataChat.map((item: any, index: number) => {
                            // So sánh với currentUserId thay vì banBe.id
                            const isMe = item.nguoi_gui === currentUserId;
                            if (!isMe) {
                                return (
                                    <View style={styles.itemsChat} key={item.id || index}>
                                        <Image style={styles.image} source={{ uri: banBe.anh_dai_dien ?? "https://i.pinimg.com/736x/4f/8a/1d/4f8a1d0e0730b4f3d51bd141d60ba433.jpg" }} />
                                        <View style={styles.otherUser}>
                                            <Text style={styles.text}>{item.noi_dung}</Text>
                                        </View>
                                    </View>
                                )
                            } else {
                                return (
                                    <View key={item.id || index} style={{ width: '95%', alignItems: 'flex-end', marginBottom: 15, marginRight: 10 }}>
                                        <View style={[styles.otherUser, { backgroundColor: Color.chatbot }]}>
                                            <Text style={[styles.text, { color: Color.dark }]}>{item.noi_dung}</Text>
                                        </View>
                                    </View>
                                )
                            }
                        })}
                    </View>

                </ScrollView>

            </View >
            <View style={styles.footer}>
                <View style={styles.contentFooter}>
                    <View style={styles.iconFooter}>
                        <View style={styles.groupIcon}>
                            <Icon name="camera" size={21} style={styles.icon} />
                            <Icon name="image" size={21} style={styles.icon} />
                            <Icon name="mic-sharp" size={21} style={styles.icon} />
                        </View>
                    </View>
                    <View style={styles.groupInput}>
                        <TextInput onChangeText={(text) => setMessage(text)} value={message} style={styles.textInput} placeholder="Tìm kiếm"></TextInput>
                        <TouchableOpacity onPress={() => SendTinNhan()} style={styles.iconSend}>
                            <Icon name="send" size={20} color={Color.danger}/>
                        </TouchableOpacity>
                    </View>
                </View>

            </View>
        </View >
    )
}
const styles = StyleSheet.create({
    container: {
        height: '100%',
    },
    header: {
        height: '10%',
        backgroundColor: Color.light,
        padding: 15,
        paddingHorizontal: 15,

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 1,
        shadowRadius: 4,
        elevation: 7,

        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    itemsAva: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    // imageAva: {
    //     width:
    // },
    name: {
        fontWeight: 'bold',
        fontSize: 16,
        color: Color.danger,

    },
    groupIcon: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        color: Color.danger,
    },
    body: {
        height: '78%',
        marginTop: 15,
    },
    bodyChatbotContainer: {
        marginHorizontal: 10,

    },
    content: {
        width: '100%',
        flexDirection: 'column',
    },
    itemsChat: {
        flexDirection: 'row',
        gap: 5,
        width: '65%',
        marginBottom: 15,
        paddingHorizontal: 5,
    },

    image: {
        width: 40,
        height: 40,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: Color.danger,
    },
    otherUser: {
        backgroundColor: Color.tabBar,
        // backgroundColor: Color.chatbot,
        padding: 10,
        color: Color.light,
        borderRadius: 5,

        shadowColor: '#000',
        shadowOffset: { width: 0, height: -7 },
        shadowOpacity: 4,
        shadowRadius: 4,
        elevation: 8,

    },
    text: {
        fontSize: 13,
        color: Color.light,

    },
    footer: {
        height: '12%',
        width: '100%',

        padding: 10,
        backgroundColor: Color.light,
        alignContent: 'center',
        justifyContent: 'space-between',
        // backgroundColor: Color.success,

        shadowColor: '#000',
        shadowOffset: { width: 0, height: -7 },
        shadowOpacity: 4,
        shadowRadius: 4,
        elevation: 8,
    },
    contentFooter: {
        width: '100%',
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
    },
    iconFooter: {
        width: '25%',

    },
    groupInput: {
        width: '70%',
        position: 'relative',
        flexDirection: 'row',
        // justifyContent:'center',
        alignItems: 'center',
    },
    textInput: {
        width: '100%',
        backgroundColor: Color.light,
        paddingHorizontal: 10,
        paddingVertical: 7,
        // paddingLeft: 40,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: Color.danger,
        fontSize: 13,
        paddingRight: 35,


    },
    iconSend: {
        position: 'absolute',
        right: 10,
        color: Color.danger,
    }

})
export default ChatDetail;