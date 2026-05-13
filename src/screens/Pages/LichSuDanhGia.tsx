import { StyleSheet, Text, View, FlatList, Image, SafeAreaView, TouchableOpacity, ActivityIndicator } from "react-native";
import Color from "../../Color";
import { useEffect, useState } from "react";
import Icon from 'react-native-vector-icons/Ionicons';
import api from "../../utils/Api";

const LichSuDanhGia = ({ navigation }: any) => {
    const [dataReviews, setDataReviews] = useState<any>([]);
    const [isLoading, setIsLoading] = useState(true);

    const getData = async () => {
        setIsLoading(true);
        await api.get('phong/reviews/history')
            .then((res) => {
                setDataReviews(res.data.data || []);
            })
            .catch(() => {
                setDataReviews([]);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }

    useEffect(() => {
        getData();
    }, []);

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        // Nếu đã format sẵn dạng dd/mm/yyyy thì giữ nguyên
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) return dateString;
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const renderStars = (count: number, size: number = 18) => {
        return Array.from({ length: 5 }, (_, index) => (
            <Icon
                key={index}
                name={index < count ? "star" : "star-outline"}
                size={size}
                color={index < count ? '#f59e0b' : '#d1d5db'}
            />
        ));
    };

    const renderItem = ({ item }: { item: any }) => {
        return (
            <View style={styles.reviewCard}>
                {/* Room Image & Info */}
                <View style={styles.roomHeader}>
                    <View style={styles.imageWrapper}>
                        <Image 
                            source={{ uri: item.hinh_anh }} 
                            style={styles.roomImage}
                            resizeMode="cover"
                        />
                    </View>
                    <View style={styles.roomInfo}>
                        <Text style={styles.roomName} numberOfLines={2}>{item.ten_phong}</Text>
                        <View style={styles.dateRow}>
                            <Icon name="calendar-outline" size={14} color="#64748b" />
                            <Text style={styles.dateText}>{formatDate(item.ngay_danh_gia)}</Text>
                        </View>
                        <View style={styles.starsRow}>
                            {renderStars(item.so_sao, 16)}
                        </View>
                    </View>
                </View>

                {/* Review Content */}
                <View style={styles.reviewContent}>
                    <View style={styles.reviewLabel}>
                        <Icon name="chatbubble-ellipses-outline" size={16} color="#2563eb" />
                        <Text style={styles.reviewLabelText}>Đánh giá của bạn</Text>
                    </View>
                    <Text style={styles.reviewText}>{item.noi_dung || 'Không có nội dung đánh giá'}</Text>
                </View>

                {/* Status Badge */}
                <View style={styles.statusRow}>
                    <View style={styles.statusBadge}>
                        <Icon name="checkmark-circle" size={14} color="#16a34a" />
                        <Text style={styles.statusText}>Đã đăng</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Icon name="star-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>Chưa có đánh giá</Text>
            <Text style={styles.emptySubtitle}>Các đánh giá của bạn sẽ xuất hiện ở đây</Text>
        </View>
    );

    const renderLoading = () => (
        <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={styles.loadingText}>Đang tải đánh giá...</Text>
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
                <Text style={styles.headerTitle}>Lịch Sử Đánh Giá</Text>
                <View style={styles.headerRight} />
            </View>

            {/* Content */}
            {isLoading ? (
                renderLoading()
            ) : (
                <FlatList
                    data={dataReviews}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                    ListEmptyComponent={renderEmptyState}
                    showsVerticalScrollIndicator={false}
                />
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
    listContainer: {
        padding: 16,
        paddingBottom: 24,
    },
    reviewCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    roomHeader: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    imageWrapper: {
        width: 90,
        height: 90,
        borderRadius: 12,
        overflow: 'hidden',
    },
    roomImage: {
        width: '100%',
        height: '100%',
    },
    roomInfo: {
        flex: 1,
        marginLeft: 14,
        justifyContent: 'center',
    },
    roomName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 6,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    dateText: {
        fontSize: 13,
        color: '#64748b',
    },
    starsRow: {
        flexDirection: 'row',
        gap: 2,
    },
    reviewContent: {
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
    },
    reviewLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    reviewLabelText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#2563eb',
    },
    reviewText: {
        fontSize: 14,
        color: '#374151',
        lineHeight: 22,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#dcfce7',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#16a34a',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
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
        marginTop: 6,
    },
    loadingState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748b',
    },
});

export default LichSuDanhGia;