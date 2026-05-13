import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, SafeAreaView, ActivityIndicator } from "react-native";
import Color from "../../Color";
import { useCallback, useState } from "react";
import api from "../../utils/Api";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import Icon from "react-native-vector-icons/Ionicons";

const Friend = ({ navigation }: any) => {
    const [dataGoiY, setDataGoiY] = useState([]);
    const [dataLoiMoi, setDataLoiMoi] = useState([]);
    const [dataBanBe, setDataBanBe] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const getData = async () => {
        setIsLoading(true);
        await api.get('nguoi-dung/ban-be')
            .then(res => {
                setDataGoiY(res.data.data_goi_y || []);
                setDataLoiMoi(res.data.data_loi_moi || []);
                setDataBanBe(res.data.data_ban_be || []);
            })
            .catch((err) => {
                console.log(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }

    const actionKetBan = async (id: number) => {
        await api.post('nguoi-dung/ket-ban', { nguoi_dung_id: id })
            .then((res) => {
                Toast.show({
                    type: res.data.status == true ? 'success' : 'error',
                    text1: 'Thông báo',
                    text2: res.data.message,
                });
                getData();
            })
    }

    const actionChapNhanKetBan = async (id: number) => {
        await api.post('nguoi-dung/chap-nhan-ket-ban', { ban_be_id: id })
            .then((res) => {
                Toast.show({
                    type: res.data.status == true ? 'success' : 'error',
                    text1: 'Thông báo',
                    text2: res.data.message,
                });
                getData();
            })
    }

    const actionHuyKetBan = async (id: number) => {
        await api.post('nguoi-dung/huy-ket-ban', { nguoi_dung_id: id })
            .then((res) => {
                Toast.show({
                    type: res.data.status == true ? 'success' : 'error',
                    text1: 'Thông báo',
                    text2: res.data.message,
                });
                getData();
            })
    }

    useFocusEffect(
        useCallback(() => {
            getData();
        }, [])
    );

    const SectionHeader = ({ title, icon, count }: { title: string; icon: string; count: number }) => (
        <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
                <Icon name={icon} size={20} color="#2563eb" />
                <Text style={styles.sectionTitle}>{title}</Text>
                {count > 0 && (
                    <View style={styles.countBadge}>
                        <Text style={styles.countText}>{count}</Text>
                    </View>
                )}
            </View>
        </View>
    );

    const FriendCard = ({ item, type }: { item: any; type: 'friend' | 'suggest' | 'request' }) => {
        const defaultAvatar = "https://i.pinimg.com/736x/4f/8a/1d/4f8a1d0e0730b4f3d51bd141d60ba433.jpg";
        
        const getActionButton = () => {
            if (type === 'friend') {
                return (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity 
                            style={styles.chatButton}
                            onPress={() => {}}
                        >
                            <Icon name="chatbubble-ellipses-outline" size={16} color="#2563eb" />
                            <Text style={styles.chatButtonText}>Chat</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.removeButton}
                            onPress={() => actionHuyKetBan(item.id)}
                        >
                            <Text style={styles.removeButtonText}>Xóa</Text>
                        </TouchableOpacity>
                    </View>
                );
            } else if (type === 'suggest') {
                return (
                    <TouchableOpacity 
                        style={styles.addButton}
                        onPress={() => actionKetBan(item.id)}
                    >
                        <Icon name="person-add-outline" size={18} color="#fff" />
                        <Text style={styles.addButtonText}>Kết bạn</Text>
                    </TouchableOpacity>
                );
            } else {
                return (
                    <TouchableOpacity 
                        style={styles.acceptButton}
                        onPress={() => actionChapNhanKetBan(item.ban_be_id)}
                    >
                        <Icon name="checkmark" size={16} color="#fff" />
                        <Text style={styles.acceptButtonText}>Chấp nhận</Text>
                    </TouchableOpacity>
                );
            }
        };

        return (
            <View style={styles.friendCard}>
                <Image 
                    source={{ uri: item.anh_dai_dien || defaultAvatar }} 
                    style={styles.avatar}
                />
                <View style={styles.friendInfo}>
                    <Text style={styles.friendName} numberOfLines={1}>{item.ho_ten || 'Người dùng'}</Text>
                    <View style={styles.rankContainer}>
                        <Icon name="star" size={12} color="#f59e0b" />
                        <Text style={styles.rankText}>Khách hàng VIP</Text>
                    </View>
                </View>
                {getActionButton()}
            </View>
        );
    };

    const EmptyState = ({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) => (
        <View style={styles.emptyState}>
            <Icon name={icon} size={48} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>{title}</Text>
            <Text style={styles.emptySubtitle}>{subtitle}</Text>
        </View>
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
                <Text style={styles.headerTitle}>Bạn Bè</Text>
                <View style={styles.headerRight} />
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text style={styles.loadingText}>Đang tải danh sách bạn bè...</Text>
                </View>
            ) : (
                <ScrollView 
                    style={styles.scroll}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Friends List */}
                    <SectionHeader 
                        title="Danh sách bạn bè" 
                        icon="people" 
                        count={dataBanBe.length}
                    />
                    {dataBanBe.length > 0 ? (
                        <View style={styles.friendList}>
                            {dataBanBe.map((item, index) => (
                                <FriendCard key={index} item={item} type="friend" />
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyCard}>
                            <EmptyState 
                                icon="people-outline"
                                title="Chưa có bạn bè"
                                subtitle="Kết nối với người khác để mở rộng danh sách"
                            />
                        </View>
                    )}

                    {/* Friend Requests */}
                    <SectionHeader 
                        title="Lời mời kết bạn" 
                        icon="person-add" 
                        count={dataLoiMoi.filter(item => item.is_chap_nhan === 0).length}
                    />
                    {dataLoiMoi.filter(item => item.is_chap_nhan === 0).length > 0 ? (
                        <View style={styles.friendList}>
                            {dataLoiMoi.filter(item => item.is_chap_nhan === 0).map((item, index) => (
                                <FriendCard key={index} item={item} type="request" />
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyCard}>
                            <EmptyState 
                                icon="mail-open-outline"
                                title="Không có lời mời"
                                subtitle="Không có lời mời kết bạn nào"
                            />
                        </View>
                    )}

                    {/* Suggestions */}
                    <SectionHeader 
                        title="Gợi ý kết bạn" 
                        icon="sparkles" 
                        count={dataGoiY.length}
                    />
                    {dataGoiY.length > 0 ? (
                        <View style={styles.friendList}>
                            {dataGoiY.map((item, index) => (
                                <FriendCard key={index} item={item} type="suggest" />
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyCard}>
                            <EmptyState 
                                icon="search-outline"
                                title="Không có gợi ý"
                                subtitle="Không có người dùng phù hợp lúc này"
                            />
                        </View>
                    )}
                </ScrollView>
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
    headerRight: {
        width: 40,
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
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 40,
    },
    sectionHeader: {
        marginBottom: 12,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1e293b',
    },
    countBadge: {
        backgroundColor: '#2563eb',
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        minWidth: 24,
        alignItems: 'center',
    },
    countText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#fff',
    },
    friendList: {
        gap: 10,
        marginBottom: 24,
    },
    friendCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        borderWidth: 2,
        borderColor: '#e2e8f0',
    },
    friendInfo: {
        flex: 1,
        marginLeft: 12,
    },
    friendName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 4,
    },
    rankContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    rankText: {
        fontSize: 12,
        color: '#64748b',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    chatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 4,
    },
    chatButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#2563eb',
    },
    removeButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    removeButtonText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#64748b',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2563eb',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    addButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
    acceptButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#16a34a',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 4,
    },
    acceptButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
    emptyCard: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 24,
        marginBottom: 24,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748b',
        marginTop: 12,
    },
    emptySubtitle: {
        fontSize: 13,
        color: '#94a3b8',
        marginTop: 4,
        textAlign: 'center',
    },
});

export default Friend;