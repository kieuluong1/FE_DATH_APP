import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    SafeAreaView,
    StatusBar,
    ActivityIndicator,
    RefreshControl,
    Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import Color from '../../Color';
import { getNotifications, markAsRead, markAllAsRead, deleteNotification, subscribeNotifications, NotificationItem } from '../../utils/NotificationService';

const Notifications = ({ navigation }: any) => {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchNotifications = () => {
        setIsLoading(true);
        const data = getNotifications();
        setNotifications(data);
        setIsLoading(false);
        setIsRefreshing(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [])
    );

    useEffect(() => {
        // Subscribe vào notification changes
        const unsubscribe = subscribeNotifications((data) => {
            setNotifications(data);
            setIsLoading(false);
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Vừa xong';
        if (minutes < 60) return `${minutes} phút trước`;
        if (hours < 24) return `${hours} giờ trước`;
        if (days < 7) return `${days} ngày trước`;
        return date.toLocaleDateString('vi-VN');
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        fetchNotifications();
    };

    const handleMarkAllRead = () => {
        markAllAsRead();
    };

    const handleMarkAsRead = (id: string) => {
        markAsRead(id);
    };

    const handleDelete = (id: string) => {
        Alert.alert(
            'Xóa thông báo',
            'Bạn có chắc muốn xóa thông báo này?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: () => {
                        deleteNotification(id);
                    },
                },
            ]
        );
    };

    const handleNotificationPress = (item: NotificationItem) => {
        markAsRead(item.id);

        if (item.data?.booking_id) {
            navigation.navigate('BookingDetail', { bookingId: item.data.booking_id });
        } else if (item.type === 'payment' || item.type === 'wallet') {
            navigation.navigate('Wallet');
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'booking':
                return 'bed-outline';
            case 'payment':
                return 'wallet-outline';
            case 'friend':
                return 'people-outline';
            default:
                return 'notifications-outline';
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'booking':
                return '#2563eb';
            case 'payment':
                return '#22c55e';
            case 'friend':
                return '#8b5cf6';
            default:
                return Color.tabBar;
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [])
    );

    const renderItem = ({ item }: { item: NotificationItem }) => (
        <TouchableOpacity
            style={[
                styles.notificationCard,
                !item.is_read && styles.notificationCardUnread,
            ]}
            onPress={() => handleNotificationPress(item)}
            activeOpacity={0.7}
        >
            <View style={[styles.iconContainer, { backgroundColor: getTypeColor(item.type) + '20' }]}>
                <Icon name={getTypeIcon(item.type)} size={24} color={getTypeColor(item.type)} />
            </View>

            <View style={styles.contentContainer}>
                <Text style={[styles.title, !item.is_read && styles.titleUnread]} numberOfLines={1}>
                    {item.title}
                </Text>
                <Text style={styles.body} numberOfLines={2}>
                    {item.body}
                </Text>
                <Text style={styles.time}>
                    {formatTime(item.created_at)}
                </Text>
            </View>

            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item.id)}
            >
                <Icon name="trash-outline" size={20} color="#94a3b8" />
            </TouchableOpacity>

            {!item.is_read && <View style={styles.unreadDot} />}
        </TouchableOpacity>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <Icon name="notifications-off-outline" size={80} color="#e2e8f0" />
            <Text style={styles.emptyTitle}>Không có thông báo</Text>
            <Text style={styles.emptySubtitle}>
                Các thông báo sẽ xuất hiện ở đây
            </Text>
        </View>
    );

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Color.tabBar} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="arrow-back" size={22} color="#1e293b" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Thông báo</Text>
                {notifications.some(n => !n.is_read) && (
                    <TouchableOpacity
                        style={styles.markAllButton}
                        onPress={handleMarkAllRead}
                    >
                        <Text style={styles.markAllText}>Đánh dấu đã đọc</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Notification List */}
            <FlatList
                data={notifications}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmpty}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        colors={[Color.tabBar]}
                    />
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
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
        flex: 1,
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
        marginLeft: 12,
    },
    markAllButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    markAllText: {
        fontSize: 13,
        color: Color.tabBar,
        fontWeight: '600',
    },
    listContent: {
        paddingVertical: 12,
        flexGrow: 1,
    },
    notificationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginVertical: 6,
        padding: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    notificationCardUnread: {
        backgroundColor: '#f0f9ff',
        borderLeftWidth: 3,
        borderLeftColor: Color.tabBar,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    contentContainer: {
        flex: 1,
        marginLeft: 12,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 4,
    },
    titleUnread: {
        fontWeight: '700',
    },
    body: {
        fontSize: 13,
        color: '#64748b',
        lineHeight: 18,
    },
    time: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 6,
    },
    deleteButton: {
        padding: 8,
        marginLeft: 8,
    },
    unreadDot: {
        position: 'absolute',
        top: 16,
        right: 16,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Color.tabBar,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingTop: 80,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#64748b',
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#94a3b8',
        textAlign: 'center',
        marginTop: 8,
    },
});

export default Notifications;
