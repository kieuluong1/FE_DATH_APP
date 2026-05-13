import { StyleSheet, Text, View, FlatList, TouchableOpacity, Image, RefreshControl, ActivityIndicator, Alert, SafeAreaView } from "react-native";
import Color from "../../Color";
import { useCallback, useState, useEffect, useRef } from "react";
import Icon from 'react-native-vector-icons/Ionicons';
import api, { getImageUrl } from "../../utils/Api";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";

const LichsuDatPhong = ({ navigation }: any) => {
    const [dataBooking, setDataBooking] = useState<any>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const pollingRef = useRef<NodeJS.Timeout | null>(null);

    // Xử lý back về Master tab
    const handleGoBack = () => {
        navigation.navigate('Master');
    };

    const getData = async () => {
        try {
            const res = await api.get('dat-phong/history');
            const newData = res.data?.data || [];
            setDataBooking(newData);
        } catch (err) {
            console.error("Error fetching booking history:", err);
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: 'Không thể tải danh sách đặt phòng'
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Pull to refresh
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await getData();
        setRefreshing(false);
    }, []);

    // Polling để kiểm tra trạng thái đơn hàng (10 giây/lần)
    useEffect(() => {
        pollingRef.current = setInterval(() => {
            getData();
        }, 10000);

        return () => {
            if (pollingRef.current) {
                clearInterval(pollingRef.current);
                pollingRef.current = null;
            }
        };
    }, []);

    // Reload data khi màn hình được focus
    useFocusEffect(
        useCallback(() => {
            getData();
        }, [])
    );

    // Hàm format tiền VND
    const convretToVND = (number: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(number);
    };

    // Format ngày tháng
    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        // Nếu đã format sẵn dạng dd/mm/yyyy thì giữ nguyên
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) return dateString;
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Hàm xử lý hủy phòng với confirmation
    const handleCancelBooking = (item: any) => {
        Alert.alert(
            'Xác nhận hủy phòng',
            `Bạn có chắc chắn muốn hủy đặt phòng "${item.ma_dat_phong}" không?`,
            [
                {
                    text: 'Không',
                    style: 'cancel',
                },
                {
                    text: 'Có, hủy phòng',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const res = await api.post('dat-phong/huy', { ma_dat_phong: item.ma_dat_phong });
                            if (res.data.status) {
                                Toast.show({
                                    type: 'success',
                                    text1: 'Thành công',
                                    text2: res.data.message
                                });
                                await getData();
                            } else {
                                Toast.show({
                                    type: 'error',
                                    text1: 'Thất bại',
                                    text2: res.data.message || 'Không thể hủy đặt phòng'
                                });
                            }
                        } catch (e) {
                            Toast.show({
                                type: 'error',
                                text1: 'Lỗi',
                                text2: 'Không thể hủy, vui lòng thử lại sau'
                            });
                        }
                    },
                },
            ]
        );
    };

    // =============================================================
    // HELPER: Lấy thông tin trạng thái thanh toán
    // =============================================================
    // 3 trạng thái chính:
    // 1. pending_payment  - Chờ thanh toán / Đặt cọc
    // 2. deposit_paid     - Đã đặt cọc
    // 3. fully_paid       - Thanh toán đầy đủ
    // =============================================================
    const getPaymentStatus = (item: any) => {
        const trangThai = item.trang_thai || 'pending_payment';
        const phuongThuc = item.phuong_thuc_thanh_toan || item.payment_method || '';
        const isOnline = ['online', 'qr', 'banking'].includes(phuongThuc);
        const isCash = ['cash', 'cod'].includes(phuongThuc);

        switch(trangThai) {
            case 'fully_paid':
                return {
                    text: 'Đã thanh toán',
                    color: '#16a34a',
                    bgColor: '#dcfce7',
                    icon: 'checkmark-circle',
                    type: 'fully_paid'
                };
            case 'deposit_paid':
                if (isCash) {
                    return {
                        text: 'Đã đặt cọc',
                        color: '#d97706',
                        bgColor: '#fef3c7',
                        icon: 'wallet',
                        type: 'deposit_paid'
                    };
                }
                return {
                    text: 'Đã đặt cọc Online',
                    color: '#4f46e5',
                    bgColor: '#e0e7ff',
                    icon: 'qr-code',
                    type: 'deposit_paid_online'
                };
            case 'pending_payment':
            default:
                return {
                    text: 'Chờ thanh toán',
                    color: '#dc2626',
                    bgColor: '#fee2e2',
                    icon: 'time',
                    type: 'pending_payment'
                };
            case 'confirmed':
                return {
                    text: 'Đã xác nhận',
                    color: '#2563eb',
                    bgColor: '#dbeafe',
                    icon: 'check-circle',
                    type: 'confirmed'
                };
            case 'cancelled':
                return {
                    text: 'Đã hủy',
                    color: '#6b7280',
                    bgColor: '#f3f4f6',
                    icon: 'close-circle',
                    type: 'cancelled'
                };
        }
    };

    // =============================================================
    // HELPER: Tính số tiền thanh toán
    // =============================================================
    const getPaymentInfo = (item: any) => {
        const tongTien = Number(item.thanh_tien || 0);
        const daThanhToan = Number(item.so_tien_da_thanh_toan || 0);
        const conLai = Number(item.so_tien_con_lai || (tongTien - daThanhToan));
        const phuongThuc = item.phuong_thuc_thanh_toan || item.payment_method || '';
        const isOnline = phuongThuc === 'online' || phuongThuc === 'qr';
        const isCash = phuongThuc === 'cash' || phuongThuc === 'cod';

        return {
            tongTien,
            daThanhToan,
            conLai: Math.max(conLai, 0),
            phuongThuc,
            isOnline,
            isCash,
            // Tiền đặt cọc 30%
            tienDatCoc: Math.round(tongTien * 0.3),
            // Đã thanh toán đầy đủ?
            isPaidFull: daThanhToan >= tongTien,
            // Đã đặt cọc?
            isDeposited: Number(item.da_dat_coc) === 1,
        };
    };

    // =============================================================
    // HELPER: Format phương thức thanh toán
    // =============================================================
    const getPaymentMethodText = (phuongThuc: string) => {
        switch (phuongThuc) {
            case 'online':
            case 'qr':
                return 'Online';
            case 'cash':
            case 'cod':
                return 'Tiền mặt';
            default:
                return phuongThuc || 'Không xác định';
        }
    };

    // Render item
    const renderItem = ({ item }: { item: any }) => {
        const paymentStatus = getPaymentStatus(item);
        const paymentInfo = getPaymentInfo(item);
        
        // Có thể hủy: khi chưa hủy và chưa thanh toán đầy đủ
        const canCancel = paymentStatus.type !== 'cancelled' && paymentStatus.type !== 'paid_online';
        // Có thể thanh toán: khi chưa hủy và chưa thanh toán đầy đủ
        const canPay = paymentStatus.type !== 'cancelled' && paymentStatus.type !== 'paid_online';

        return (
            <TouchableOpacity 
                style={styles.bookingCard}
                activeOpacity={0.8}
            >
                {/* Room Image */}
                <View style={styles.imageWrapper}>
                    <Image
                        source={{ uri: getImageUrl(item.hinh_anh) }}
                        style={styles.roomImage}
                        defaultSource={{ uri: 'https://placehold.co/200x200/1e293b/475569?text=Loading' }}
                    />
                    <View style={[styles.statusBadge, { backgroundColor: paymentStatus.bgColor }]}>
                        <Icon name={paymentStatus.icon} size={14} color={paymentStatus.color} />
                        <Text style={[styles.statusText, { color: paymentStatus.color }]}>
                            {paymentStatus.text}
                        </Text>
                    </View>
                </View>

                {/* Booking Info */}
                <View style={styles.infoSection}>
                    <Text style={styles.bookingCode}>Mã: {item.ma_dat_phong}</Text>
                    <Text style={styles.roomName}>{item.ten_phong || 'Không có tên phòng'}</Text>
                    
                    {/* Date Range */}
                    <View style={styles.infoRow}>
                        <View style={styles.dateCard}>
                            <Text style={styles.dateLabel}>Nhận phòng</Text>
                            <Text style={styles.dateValue}>{item.ngay_den ? (item.ngay_den.includes('/') ? item.ngay_den : formatDate(item.ngay_den)) : '--'}</Text>
                        </View>
                        <Icon name="arrow-forward" size={16} color="#94a3b8" style={styles.dateArrow} />
                        <View style={styles.dateCard}>
                            <Text style={styles.dateLabel}>Trả phòng</Text>
                            <Text style={styles.dateValue}>{item.ngay_di ? (item.ngay_di.includes('/') ? item.ngay_di : formatDate(item.ngay_di)) : '--'}</Text>
                        </View>
                    </View>

                    {/* Guest Info */}
                    <View style={styles.guestRow}>
                        <Icon name="people-outline" size={16} color="#64748b" />
                        <Text style={styles.guestText}>
                            <Text>{item.so_nguoi_lon || 0} người lớn</Text>
                            {item.so_tre_em > 0 ? <Text>, {item.so_tre_em} trẻ em</Text> : null}
                        </Text>
                    </View>

                    {/* Price */}
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Tổng tiền</Text>
                        <Text style={styles.priceValue}>{convretToVND(paymentInfo.tongTien)}</Text>
                    </View>

                    {/* ============================================================= */}
                    {/* PAYMENT DETAILS - Hiển thị chi tiết thanh toán */}
                    {/* ============================================================= */}
                    {paymentInfo.daThanhToan > 0 && (
                        <View style={[
                            styles.paymentDetailBox,
                            paymentStatus.type === 'paid_online' ? styles.paymentBoxSuccess : 
                            paymentStatus.type === 'deposited' ? styles.paymentBoxWarning : 
                            styles.paymentBoxDefault
                        ]}>
                            {/* Header: Phương thức & Trạng thái */}
                            <View style={styles.paymentHeader}>
                                <View style={styles.paymentHeaderLeft}>
                                    <Icon 
                                        name={paymentInfo.isOnline ? "qr-code-outline" : "wallet-outline"} 
                                        size={16} 
                                        color={paymentStatus.color} 
                                    />
                                    <Text style={[styles.paymentHeaderText, { color: paymentStatus.color }]}>
                                        {paymentInfo.isOnline ? 'Thanh toán Online' : 'Thanh toán Tiền mặt'}
                                    </Text>
                                </View>
                                <View style={[styles.paymentBadge, { backgroundColor: paymentStatus.bgColor }]}>
                                    <Text style={[styles.paymentBadgeText, { color: paymentStatus.color }]}>
                                        {paymentStatus.text}
                                    </Text>
                                </View>
                            </View>

                            {/* Chi tiết tiền */}
                            <View style={styles.paymentDivider} />
                            
                            {/* Đã thanh toán */}
                            <View style={styles.paymentDetailRow}>
                                <Text style={styles.paymentLabel}>Đã trả</Text>
                                <Text style={[styles.paymentValue, { color: '#16a34a' }]}>
                                    {convretToVND(paymentInfo.daThanhToan)}
                                </Text>
                            </View>

                            {/* Tiền còn lại */}
                            {paymentInfo.conLai > 0 && (
                                <View style={styles.paymentDetailRow}>
                                    <View style={styles.paymentLabelRow}>
                                        <Text style={styles.paymentLabel}>Còn lại</Text>
                                        <Text style={styles.paymentLabelHint}>
                                            ({paymentInfo.isOnline ? 'thanh toán ngay' : 'thanh toán tại Homestay'})
                                        </Text>
                                    </View>
                                    <Text style={[styles.paymentValue, { color: '#d97706' }]}>
                                        {convretToVND(paymentInfo.conLai)}
                                    </Text>
                                </View>
                            )}

                            {/* Thanh toán đầy đủ */}
                            {paymentInfo.isPaidFull && (
                                <View style={styles.paymentSuccessRow}>
                                    <Icon name="checkmark-circle" size={16} color="#16a34a" />
                                    <Text style={styles.paymentSuccessText}>Đã thanh toán đầy đủ!</Text>
                                </View>
                            )}

                            {/* Đặt cọc 30% - chỉ hiển thị khi là tiền mặt và đã đặt cọc */}
                            {paymentInfo.isCash && paymentInfo.isDeposited && !paymentInfo.isPaidFull && (
                                <View style={styles.depositInfoRow}>
                                    <Icon name="information-circle-outline" size={14} color="#0891b2" />
                                    <Text style={styles.depositInfoText}>
                                        Đã đặt cọc 30% ({convretToVND(paymentInfo.tienDatCoc)}), 
                                        còn {convretToVND(paymentInfo.conLai)} (70%) thanh toán tại Homestay
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}

                    {/* ============================================================= */}
                    {/* ACTION BUTTONS */}
                    {/* ============================================================= */}
                    <View style={styles.actionRow}>
                        {canPay && (
                            <TouchableOpacity
                                style={styles.payButton}
                                onPress={() => {
                                    const checkoutData = {
                                        ...item,
                                        ten_phong: item.ten_phong,
                                        ngay_den: item.ngay_den,
                                        ngay_di: item.ngay_di,
                                        id_phong: item.id_phong,
                                        hinh_anh: item.hinh_anh,
                                        // Trả thêm thông tin thanh toán
                                        so_tien_da_thanh_toan: paymentInfo.daThanhToan,
                                        so_tien_con_lai: paymentInfo.conLai,
                                    };
                                    navigation.navigate('Checkout', { data: checkoutData });
                                }}
                            >
                                <Icon name="card-outline" size={18} color="#fff" />
                                <Text style={styles.payButtonText}>
                                    {paymentInfo.daThanhToan > 0 ? 'Thanh toán thêm' : 'Thanh toán'}
                                </Text>
                            </TouchableOpacity>
                        )}
                        {canCancel && (
                            <TouchableOpacity 
                                style={styles.cancelButton}
                                onPress={() => handleCancelBooking(item)}
                            >
                                <Icon name="close-circle-outline" size={18} color="#dc2626" />
                                <Text style={styles.cancelButtonText}>Hủy phòng</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    // Empty State
    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <View style={styles.emptyIconWrapper}>
                <Icon name="calendar-outline" size={64} color="#cbd5e1" />
            </View>
            <Text style={styles.emptyTitle}>Chưa có đặt phòng</Text>
            <Text style={styles.emptySubtitle}>
                Bạn chưa có đơn đặt phòng nào.{'\n'}Hãy đặt phòng để trải nghiệm dịch vụ của chúng tôi!
            </Text>
            <TouchableOpacity 
                style={styles.bookNowButton}
                onPress={() => navigation.getParent()?.navigate('Master', { screen: 'Booking' })}
            >
                <Icon name="bed-outline" size={18} color="#fff" />
                <Text style={styles.bookNowText}>Đặt phòng ngay</Text>
            </TouchableOpacity>
        </View>
    );

    // Loading State
    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={handleGoBack}>
                        <Icon name="chevron-back" size={24} color="#1C2A4A" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Lịch Sử Đặt Phòng</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text style={styles.loadingText}>Đang tải danh sách...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={handleGoBack}>
                    <Icon name="chevron-back" size={24} color="#1C2A4A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Lịch Sử Đặt Phòng</Text>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={dataBooking}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={[
                    styles.listContainer,
                    dataBooking.length === 0 && styles.emptyListContainer
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#2563eb']}
                    />
                }
                ListEmptyComponent={renderEmptyState}
                showsVerticalScrollIndicator={false}
            />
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
    backBtn: {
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748b',
    },
    listContainer: {
        padding: 16,
        paddingBottom: 32,
    },
    emptyListContainer: {
        flexGrow: 1,
    },
    bookingCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
    },
    imageWrapper: {
        height: 160,
        position: 'relative',
    },
    roomImage: {
        width: '100%',
        height: '100%',
    },
    statusBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    infoSection: {
        padding: 16,
    },
    bookingCode: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
        marginBottom: 4,
    },
    roomName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    dateCard: {
        flex: 1,
        backgroundColor: '#f8fafc',
        borderRadius: 10,
        padding: 10,
    },
    dateLabel: {
        fontSize: 11,
        color: '#94a3b8',
        marginBottom: 2,
    },
    dateValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    dateArrow: {
        marginHorizontal: 8,
    },
    guestRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 12,
    },
    guestText: {
        fontSize: 13,
        color: '#64748b',
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        marginBottom: 12,
    },
    paymentDetailBox: {
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
    },
    // Styles cho different payment states
    paymentBoxSuccess: {
        backgroundColor: '#f0fdf4',
        borderWidth: 1,
        borderColor: '#bbf7d0',
    },
    paymentBoxWarning: {
        backgroundColor: '#fffbeb',
        borderWidth: 1,
        borderColor: '#fde68a',
    },
    paymentBoxDefault: {
        backgroundColor: '#f0f9ff',
        borderWidth: 1,
        borderColor: '#bae6fd',
    },
    // Header payment
    paymentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    paymentHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    paymentHeaderText: {
        fontSize: 13,
        fontWeight: '600',
    },
    paymentBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    paymentBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    paymentDivider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 8,
    },
    paymentDetailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    paymentLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    paymentLabel: {
        fontSize: 12,
        color: '#64748b',
    },
    paymentLabelHint: {
        fontSize: 11,
        color: '#94a3b8',
        fontStyle: 'italic',
    },
    paymentValue: {
        fontSize: 14,
        fontWeight: '700',
    },
    paymentSuccessRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#d1fae5',
    },
    paymentSuccessText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#16a34a',
    },
    depositInfoRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 6,
        marginTop: 8,
        padding: 8,
        backgroundColor: '#f0f9ff',
        borderRadius: 6,
    },
    depositInfoText: {
        flex: 1,
        fontSize: 11,
        color: '#0891b2',
        lineHeight: 16,
    },
    priceLabel: {
        fontSize: 13,
        color: '#64748b',
    },
    priceValue: {
        fontSize: 20,
        fontWeight: '800',
        color: '#dc2626',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 10,
    },
    payButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563eb',
        borderRadius: 12,
        paddingVertical: 12,
        gap: 8,
    },
    payButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    cancelButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fef2f2',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 6,
    },
    cancelButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#dc2626',
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyIconWrapper: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    bookNowButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2563eb',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 24,
        gap: 8,
    },
    bookNowText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#fff',
    },
});

export default LichsuDatPhong;
