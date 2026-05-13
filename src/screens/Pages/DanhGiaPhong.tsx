import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import Toast from "react-native-toast-message";
import api from "../../utils/Api";

const DanhGiaPhong = ({ route, navigation }: { route: any; navigation: any }) => {
    const { id_phong, ten_phong } = route.params;
    const [listReview, setListReview] = useState<any[]>([]);
    const [tongReview, setTongReview] = useState(0);
    const [diemTrungBinh, setDiemTrungBinh] = useState(0);
    const [soSao, setSoSao] = useState(5);
    const [noiDung, setNoiDung] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const getReviewData = async () => {
        setIsLoading(true);
        try {
            const res = await api.get(`phong/${id_phong}/reviews`);
            setListReview(res.data.data || []);
            setTongReview(res.data.tong_review || 0);
            setDiemTrungBinh(res.data.diem_trung_binh || 0);
        } catch (error) {
            Toast.show({ type: "error", text1: "Không tải được danh sách đánh giá" });
        } finally {
            setIsLoading(false);
        }
    };

    const submitReview = async () => {
        if (!noiDung.trim()) {
            Toast.show({ type: "error", text1: "Vui lòng nhập nội dung đánh giá" });
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                id_phong,
                so_sao: soSao,
                noi_dung: noiDung,
            };
            const res = await api.post("phong/reviews/store", payload);
            if (res.data.status) {
                Toast.show({ type: "success", text1: res.data.message });
                setNoiDung("");
                setSoSao(5);
                getReviewData();
            } else {
                Toast.show({ type: "error", text1: res.data.message || "Gửi đánh giá thất bại" });
            }
        } catch (error: any) {
            Toast.show({ type: "error", text1: error?.data?.message || "Bạn cần đăng nhập để đánh giá" });
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        getReviewData();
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

    const getRatingLabel = (score: number) => {
        if (score >= 4.5) return 'Tuyệt vời';
        if (score >= 4) return 'Rất tốt';
        if (score >= 3) return 'Khá tốt';
        if (score >= 2) return 'Trung bình';
        return 'Kém';
    };

    const renderStars = (count: number, size: number = 18) => {
        return (
            <View style={{ flexDirection: 'row', gap: 2 }}>
                {[1, 2, 3, 4, 5].map((index) => (
                    <Icon
                        key={index}
                        name={index <= count ? "star" : "star-outline"}
                        size={size}
                        color={index <= count ? '#f59e0b' : '#d1d5db'}
                    />
                ))}
            </View>
        );
    };

    const ReviewItem = ({ item }: { item: any }) => (
        <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
                <View style={styles.reviewerInfo}>
                    <View style={styles.reviewerAvatar}>
                        <Icon name="person" size={20} color="#64748b" />
                    </View>
                    <View>
                        <Text style={styles.reviewerName}>{item.ho_ten || "Khách hàng"}</Text>
                        <Text style={styles.reviewDate}>{formatDate(item.ngay_danh_gia)}</Text>
                    </View>
                </View>
                <View style={styles.ratingBadge}>
                    {renderStars(item.so_sao, 14)}
                </View>
            </View>
            <Text style={styles.reviewContent}>
                {item.noi_dung || "Khách không để lại nội dung đánh giá."}
            </Text>
        </View>
    );

    const EmptyState = () => (
        <View style={styles.emptyState}>
            <Icon name="chatbox-ellipses-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>Chưa có đánh giá</Text>
            <Text style={styles.emptySubtitle}>Hãy là người đầu tiên đánh giá phòng này</Text>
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
                <Text style={styles.headerTitle}>Đánh Giá Phòng</Text>
                <View style={{ width: 40 }} />
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <FlatList
                    data={listReview}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                    ListHeaderComponent={
                        <>
                            {/* Room Info Card */}
                            <View style={styles.roomCard}>
                                <View style={styles.roomIconWrapper}>
                                    <Icon name="bed-outline" size={32} color="#2563eb" />
                                </View>
                                <View style={styles.roomInfo}>
                                    <Text style={styles.roomName}>{ten_phong || "Phòng"}</Text>
                                    <View style={styles.ratingRow}>
                                        <View style={styles.ratingScore}>
                                            <Text style={styles.ratingNumber}>{diemTrungBinh.toFixed(1)}</Text>
                                            <Text style={styles.ratingMax}>/5</Text>
                                        </View>
                                        <View style={styles.ratingMeta}>
                                            {renderStars(Math.round(diemTrungBinh), 16)}
                                            <Text style={styles.ratingLabel}>{getRatingLabel(diemTrungBinh)}</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.totalReviews}>{tongReview} đánh giá</Text>
                                </View>
                            </View>

                            {/* Write Review Card */}
                            <View style={styles.writeCard}>
                                <Text style={styles.writeTitle}>Viết đánh giá của bạn</Text>
                                
                                {/* Star Rating */}
                                <View style={styles.starsSection}>
                                    <Text style={styles.starsLabel}>Đánh giá của bạn:</Text>
                                    <View style={styles.starsContainer}>
                                        {[1, 2, 3, 4, 5].map((item) => (
                                            <TouchableOpacity 
                                                key={item} 
                                                onPress={() => setSoSao(item)}
                                                style={styles.starButton}
                                            >
                                                <Icon
                                                    name={item <= soSao ? "star" : "star-outline"}
                                                    size={36}
                                                    color={item <= soSao ? '#f59e0b' : '#d1d5db'}
                                                />
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                    <Text style={styles.starsHint}>
                                        {soSao === 5 && "Tuyệt vời"}
                                        {soSao === 4 && "Rất tốt"}
                                        {soSao === 3 && "Khá tốt"}
                                        {soSao === 2 && "Trung bình"}
                                        {soSao === 1 && "Kém"}
                                    </Text>
                                </View>

                                {/* Review Input */}
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        value={noiDung}
                                        onChangeText={setNoiDung}
                                        placeholder="Chia sẻ trải nghiệm của bạn về phòng này..."
                                        placeholderTextColor="#94a3b8"
                                        multiline
                                        style={styles.reviewInput}
                                        textAlignVertical="top"
                                    />
                                </View>

                                {/* Submit Button */}
                                <TouchableOpacity 
                                    style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
                                    onPress={submitReview}
                                    disabled={isSubmitting}
                                    activeOpacity={0.8}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator color="#fff" size="small" />
                                    ) : (
                                        <>
                                            <Icon name="send" size={18} color="#fff" />
                                            <Text style={styles.submitText}>Gửi Đánh Giá</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>

                            {/* Reviews Section Title */}
                            {listReview.length > 0 && (
                                <View style={styles.reviewsSectionHeader}>
                                    <Text style={styles.reviewsSectionTitle}>Đánh giá từ khách hàng</Text>
                                    <Text style={styles.reviewsSectionCount}>{listReview.length} đánh giá</Text>
                                </View>
                            )}
                        </>
                    }
                    renderItem={({ item }) => <ReviewItem item={item} />}
                    ListEmptyComponent={<EmptyState />}
                    showsVerticalScrollIndicator={false}
                />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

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
    keyboardView: {
        flex: 1,
    },
    listContainer: {
        padding: 16,
        paddingBottom: 40,
    },
    roomCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        alignItems: 'center',
    },
    roomIconWrapper: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: '#eff6ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    roomInfo: {
        flex: 1,
    },
    roomName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 8,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    ratingScore: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginRight: 10,
    },
    ratingNumber: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1e293b',
    },
    ratingMax: {
        fontSize: 14,
        color: '#64748b',
    },
    ratingMeta: {
        alignItems: 'center',
    },
    ratingLabel: {
        fontSize: 12,
        color: '#f59e0b',
        fontWeight: '600',
        marginTop: 2,
    },
    totalReviews: {
        fontSize: 13,
        color: '#64748b',
    },
    writeCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    writeTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 16,
    },
    starsSection: {
        alignItems: 'center',
        marginBottom: 16,
    },
    starsLabel: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 10,
    },
    starsContainer: {
        flexDirection: 'row',
        gap: 4,
    },
    starButton: {
        padding: 4,
    },
    starsHint: {
        fontSize: 14,
        fontWeight: '600',
        color: '#f59e0b',
        marginTop: 8,
    },
    inputContainer: {
        marginBottom: 16,
    },
    reviewInput: {
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        padding: 14,
        minHeight: 100,
        fontSize: 15,
        color: '#1e293b',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563eb',
        borderRadius: 12,
        paddingVertical: 14,
        gap: 8,
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
    submitText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    reviewsSectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    reviewsSectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
    },
    reviewsSectionCount: {
        fontSize: 13,
        color: '#64748b',
    },
    reviewCard: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    reviewerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    reviewerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    reviewerName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
    },
    reviewDate: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    ratingBadge: {
        backgroundColor: '#f0fdf4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    reviewContent: {
        fontSize: 14,
        color: '#374151',
        lineHeight: 22,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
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
});

export default DanhGiaPhong;