import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, SafeAreaView, ActivityIndicator } from "react-native";
import Icon from 'react-native-vector-icons/Ionicons';
import Color from "../../Color";
import { useMemo, useState } from "react";
import api from "../../utils/Api";
import Toast from "react-native-toast-message";

const BookingDetail = ({ route, navigation }: { route: any; navigation: any }) => {
    const { list_data, checkInDate, checkOutDate, checkInDateText, checkOutDateText, soNguoiLon, soTreEm } = route.params;
    const [selectedRoom, setSelectedRoom] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const convretToVND = (number: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(number);
    }

    const numberOfNights = useMemo(() => {
        const startDate = new Date(`${checkInDate}T00:00:00`);
        const endDate = new Date(`${checkOutDate}T00:00:00`);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 1;
        const diffTime = endDate.getTime() - startDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 1;
    }, [checkInDate, checkOutDate]);

    const calculateTotalPrice = () => {
        var totalPrice = 0;
        selectedRoom.forEach((room: any) => {
            var price = room.gia_khuyen_mai && room.gia_khuyen_mai > 0 ? room.gia_khuyen_mai : room.gia_phong;
            totalPrice += price * numberOfNights;
        })
        return totalPrice;
    };

    const handleBooking = async () => {
        if (selectedRoom.length === 0) {
            Toast.show({
                type: 'error',
                text1: 'Thông báo',
                text2: 'Vui lòng chọn phòng trước khi đặt!'
            });
            return;
        }

        setIsLoading(true);
        const payload = {
            list_phong  : selectedRoom.map((room: any) => room.id),
            ngay_den    : checkInDate,
            ngay_di     : checkOutDate,
            so_nguoi_lon: soNguoiLon,
            so_tre_em   : soTreEm,
            tong_tien   : calculateTotalPrice(),
            so_ngay     : numberOfNights,
        };

        try {
            const response = await api.post('dat-phong/store', payload);
            if (response.data.status) {
                Toast.show({
                    type: 'success',
                    text1: 'Tạo đơn đặt phòng',
                    text2: 'Vui lòng thanh toán để xác nhận đặt phòng.'
                });
                const selectedNames = selectedRoom.map((room: any) => room.ten_phong).join(', ');
                const roomBaseTotal = calculateTotalPrice();
                navigation.navigate('Checkout', {
                    data: {
                        ...response.data.data,
                        ten_phong: selectedNames || 'Homestay Room',
                        ngay_nhan_phong: checkInDateText || checkInDate,
                        ngay_tra_phong: checkOutDateText || checkOutDate,
                        so_dem: numberOfNights,
                        so_nguoi_lon: Number(soNguoiLon || 0),
                        so_tre_em: Number(soTreEm || 0),
                        so_khach: Number(soNguoiLon || 0) + Number(soTreEm || 0),
                        gia_phong: roomBaseTotal > 0 ? Math.floor(roomBaseTotal / numberOfNights) : 0,
                        phi_dich_vu: 0,
                        phi_ve_sinh: 0,
                        vat: 0,
                    }
                });
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Thất bại',
                    text2: response.data.message
                });
            }
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: 'Đã có lỗi xảy ra, vui lòng thử lại sau!'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const choiseRoom = (room: any) => {
        if (Number(room.tinh_trang) !== 1) {
            Toast.show({
                type: 'error',
                text1: 'Thông báo',
                text2: 'Phòng này đã hết, vui lòng chọn phòng khác.',
            });
            return;
        }

        let list_room = [...selectedRoom];
        const check = list_room.find((item: any) => item.id === room.id);
        if (!check) {
            list_room.push(room);
        } else {
            list_room = list_room.filter((item: any) => item.id !== room.id);
        }
        setSelectedRoom(list_room);
    };

    const renderItem = ({ item }: { item: any }) => {
        const isSelected = selectedRoom?.find((room: any) => room.id === item.id);
        const hasDiscount = item.gia_khuyen_mai && item.gia_khuyen_mai > 0;
        const isAvailable = Number(item.tinh_trang) === 1;

        return (
            <TouchableOpacity
                style={[
                    styles.roomCard,
                    isSelected && styles.roomCardSelected,
                    !isAvailable && styles.roomCardDisabled
                ]}
                onPress={() => choiseRoom(item)}
                activeOpacity={0.8}
            >
                {/* Room Image */}
                <View style={styles.imageWrapper}>
                    <Image 
                        source={{ uri: item.hinh_anh }} 
                        style={styles.roomImage}
                        resizeMode="cover"
                    />
                    {/* Selection Indicator */}
                    <View style={[styles.selectionBadge, isSelected && styles.selectionBadgeActive]}>
                        <Icon 
                            name={isSelected ? "checkmark-circle" : "add-circle-outline"} 
                            size={28} 
                            color={isSelected ? "#fff" : "#fff"} 
                        />
                    </View>
                    {/* Availability Badge */}
                    <View style={[styles.availabilityBadge, isAvailable ? styles.badgeAvailable : styles.badgeUnavailable]}>
                        <Text style={styles.availabilityText}>
                            {isAvailable ? 'Còn phòng' : 'Hết phòng'}
                        </Text>
                    </View>
                </View>

                {/* Room Info */}
                <View style={styles.roomContent}>
                    <View style={styles.roomHeader}>
                        <Text style={styles.roomName} numberOfLines={1}>{item.ten_phong}</Text>
                        <View style={styles.floorBadge}>
                            <Icon name="business-outline" size={14} color="#64748b" />
                            <Text style={styles.floorText}>Tầng {item.vi_tri}</Text>
                        </View>
                    </View>

                    {/* Room Meta */}
                    <View style={styles.metaContainer}>
                        <View style={styles.metaItem}>
                            <Icon name="resize-outline" size={16} color="#94a3b8" />
                            <Text style={styles.metaText}>{item.dien_tich}m²</Text>
                        </View>
                        {item.dich_vu && (
                            <View style={styles.metaItem}>
                                <Icon name="sparkles-outline" size={16} color="#94a3b8" />
                                <Text style={styles.metaText} numberOfLines={1}>{item.dich_vu}</Text>
                            </View>
                        )}
                        {item.so_nguoi_lon && (
                            <View style={styles.metaItem}>
                                <Icon name="people-outline" size={16} color="#94a3b8" />
                                <Text style={styles.metaText}>Tối đa {Number(item.so_nguoi_lon) + Number(item.so_tre_em || 0)} người</Text>
                            </View>
                        )}
                    </View>

                    {/* Description */}
                    {item.mo_ta && (
                        <Text style={styles.description} numberOfLines={2}>
                            {item.mo_ta}
                        </Text>
                    )}

                    {/* Price Section */}
                    <View style={styles.priceSection}>
                        <View style={styles.priceInfo}>
                            {hasDiscount && (
                                <Text style={styles.originalPrice}>
                                    {convretToVND(item.gia_phong)}
                                </Text>
                            )}
                            <View style={styles.currentPriceRow}>
                                <Text style={styles.currentPrice}>
                                    {convretToVND(hasDiscount ? item.gia_khuyen_mai : item.gia_phong)}
                                </Text>
                                <Text style={styles.perNightText}>/ đêm</Text>
                            </View>
                        </View>
                        {isSelected && (
                            <View style={styles.selectedIndicator}>
                                <Icon name="checkmark" size={14} color="#fff" />
                                <Text style={styles.selectedText}>Đã chọn</Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Icon name="bed-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>Không có phòng</Text>
            <Text style={styles.emptySubtitle}>Không tìm thấy phòng phù hợp</Text>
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
                <Text style={styles.headerTitle}>Chọn Phòng</Text>
                <View style={styles.headerRight} />
            </View>

            {/* Booking Summary Card */}
            <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                        <View style={styles.summaryIconWrapper}>
                            <Icon name="calendar" size={20} color="#2563eb" />
                        </View>
                        <View style={styles.summaryContent}>
                            <Text style={styles.summaryLabel}>Nhận phòng</Text>
                            <Text style={styles.summaryValue}>{checkInDateText || checkInDate}</Text>
                        </View>
                    </View>
                    <View style={styles.summaryDivider} />
                    <View style={styles.summaryItem}>
                        <View style={styles.summaryIconWrapper}>
                            <Icon name="calendar" size={20} color="#dc2626" />
                        </View>
                        <View style={styles.summaryContent}>
                            <Text style={styles.summaryLabel}>Trả phòng</Text>
                            <Text style={styles.summaryValue}>{checkOutDateText || checkOutDate}</Text>
                        </View>
                    </View>
                </View>
                <View style={styles.summaryMeta}>
                    <View style={styles.metaTag}>
                        <Icon name="moon" size={14} color="#6366f1" />
                        <Text style={styles.metaTagText}>{numberOfNights} đêm</Text>
                    </View>
                    <View style={styles.metaTag}>
                        <Icon name="people" size={14} color="#6366f1" />
                        <Text style={styles.metaTagText}>
                            {soNguoiLon} người lớn{soTreEm > 0 ? `, ${soTreEm} trẻ em` : ''}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Room List */}
            <FlatList
                data={list_data}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={renderEmptyState}
                showsVerticalScrollIndicator={false}
            />

            {/* Bottom Checkout Bar */}
            {selectedRoom.length > 0 && (
                <View style={styles.bottomBar}>
                    <View style={styles.bottomBarContent}>
                        <View style={styles.selectedInfo}>
                            <Text style={styles.selectedCount}>{selectedRoom.length} phòng</Text>
                            <Text style={styles.totalPriceLabel}>Tổng cộng</Text>
                        </View>
                        <View style={styles.priceAndButton}>
                            <Text style={styles.totalPriceValue}>
                                {convretToVND(calculateTotalPrice())}
                            </Text>
                            <TouchableOpacity
                                style={[styles.checkoutButton, isLoading && styles.buttonLoading]}
                                onPress={handleBooking}
                                disabled={isLoading}
                                activeOpacity={0.8}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <>
                                        <Text style={styles.checkoutButtonText}>Tiếp tục</Text>
                                        <Icon name="arrow-forward" size={18} color="#fff" />
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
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
    headerRight: {
        width: 40,
    },
    summaryCard: {
        margin: 16,
        marginTop: 12,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    summaryItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    summaryIconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    summaryContent: {
        flex: 1,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 2,
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    summaryDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#e2e8f0',
        marginHorizontal: 12,
    },
    summaryMeta: {
        flexDirection: 'row',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        gap: 8,
    },
    metaTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eef2ff',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    metaTagText: {
        fontSize: 12,
        color: '#4f46e5',
        fontWeight: '500',
    },
    listContainer: {
        padding: 16,
        paddingTop: 8,
        paddingBottom: 120,
    },
    roomCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    roomCardSelected: {
        borderWidth: 2,
        borderColor: '#2563eb',
        shadowColor: '#2563eb',
        shadowOpacity: 0.15,
    },
    roomCardDisabled: {
        opacity: 0.6,
    },
    imageWrapper: {
        height: 180,
        position: 'relative',
    },
    roomImage: {
        width: '100%',
        height: '100%',
    },
    selectionBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    selectionBadgeActive: {
        backgroundColor: '#2563eb',
    },
    availabilityBadge: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
    },
    badgeAvailable: {
        backgroundColor: '#dcfce7',
    },
    badgeUnavailable: {
        backgroundColor: '#fee2e2',
    },
    availabilityText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1f2937',
    },
    roomContent: {
        padding: 16,
    },
    roomHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    roomName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1e293b',
        flex: 1,
        marginRight: 8,
    },
    floorBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        gap: 4,
    },
    floorText: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: '500',
    },
    metaContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 10,
        gap: 12,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 13,
        color: '#64748b',
    },
    description: {
        fontSize: 13,
        color: '#64748b',
        lineHeight: 20,
        marginBottom: 12,
    },
    priceSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    priceInfo: {
        flex: 1,
    },
    originalPrice: {
        fontSize: 13,
        color: '#94a3b8',
        textDecorationLine: 'line-through',
        marginBottom: 2,
    },
    currentPriceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    currentPrice: {
        fontSize: 20,
        fontWeight: '800',
        color: '#dc2626',
    },
    perNightText: {
        fontSize: 14,
        color: '#64748b',
        marginLeft: 4,
    },
    selectedIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2563eb',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 4,
    },
    selectedText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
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
        marginTop: 4,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 8,
    },
    bottomBarContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        paddingTop: 12,
    },
    selectedInfo: {
        flex: 1,
    },
    selectedCount: {
        fontSize: 13,
        color: '#64748b',
        marginBottom: 2,
    },
    totalPriceLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    priceAndButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    totalPriceValue: {
        fontSize: 22,
        fontWeight: '800',
        color: '#dc2626',
    },
    checkoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2563eb',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    buttonLoading: {
        opacity: 0.7,
    },
    checkoutButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
});

export default BookingDetail;
