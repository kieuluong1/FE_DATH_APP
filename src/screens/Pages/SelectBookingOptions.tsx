import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import Color from "../../Color";
import NameScreen from "../../NameScreen";
import DatePicker from "react-native-date-picker";

const SelectBookingOptions = ({ route, navigation }: { route: any; navigation: any }) => {
    const { phong, loaiPhong } = route.params;

    // Lấy thông tin loại phòng để kiểm tra có cho phép trẻ em không
    const choPhepTreEm = loaiPhong?.so_tre_em > 0;

    // Ngày mặc định: hôm nay check-in, ngày mai check-out
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400000);

    const [checkInDate, setCheckInDate] = useState<Date>(today);
    const [checkOutDate, setCheckOutDate] = useState<Date>(tomorrow);
    const [openCheckIn, setOpenCheckIn] = useState(false);
    const [openCheckOut, setOpenCheckOut] = useState(false);
    const [soNguoiLon, setSoNguoiLon] = useState<string>("2");
    const [soTreEm, setSoTreEm] = useState<string>("0");

    const formatDateDisplay = (date: Date) => {
        return date.toLocaleDateString("vi-VN", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    const formatDateISO = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    const numberOfNights = Math.ceil(
        (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    const handleConfirm = () => {
        navigation.navigate(NameScreen.BookingDetail, {
            list_data: [phong],
            checkInDate: formatDateISO(checkInDate),
            checkOutDate: formatDateISO(checkOutDate),
            checkInDateText: checkInDate.toLocaleDateString("vi-VN"),
            checkOutDateText: checkOutDate.toLocaleDateString("vi-VN"),
            soNguoiLon: soNguoiLon,
            soTreEm: soTreEm,
        });
    };

    const handleCheckInConfirm = (date: Date) => {
        setOpenCheckIn(false);
        setCheckInDate(date);
        // Nếu ngày đi trước hoặc bằng ngày đến mới thì cập nhật ngày đi
        if (date >= checkOutDate) {
            const nextDay = new Date(date.getTime() + 86400000);
            setCheckOutDate(nextDay);
        }
    };

    const handleCheckOutConfirm = (date: Date) => {
        setOpenCheckOut(false);
        setCheckOutDate(date);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Icon name="chevron-back" size={24} color="#1C2A4A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Chọn thông tin đặt phòng</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                {/* Thông tin phòng */}
                <View style={styles.roomInfo}>
                    <Text style={styles.roomName}>{phong?.ten_phong || "Phòng"}</Text>
                    <Text style={styles.roomType}>{phong?.ten_loai_phong || ""}</Text>
                </View>

                {/* Chọn ngày */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Ngày đặt phòng</Text>

                    <View style={styles.dateRow}>
                        {/* Check-in */}
                        <View style={styles.dateCard}>
                            <View style={styles.dateHeader}>
                                <Icon name="calendar-outline" size={18} color="#2563eb" />
                                <Text style={styles.dateLabel}>Check-in</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.dateTouchable}
                                onPress={() => setOpenCheckIn(true)}
                            >
                                <Text style={styles.dateValue}>{formatDateDisplay(checkInDate)}</Text>
                                <Icon name="chevron-down" size={18} color="#64748b" />
                            </TouchableOpacity>
                        </View>

                        {/* Check-out */}
                        <View style={styles.dateCard}>
                            <View style={styles.dateHeader}>
                                <Icon name="calendar-outline" size={18} color="#2563eb" />
                                <Text style={styles.dateLabel}>Check-out</Text>
                            </View>
                            <TouchableOpacity
                                style={styles.dateTouchable}
                                onPress={() => setOpenCheckOut(true)}
                            >
                                <Text style={styles.dateValue}>{formatDateDisplay(checkOutDate)}</Text>
                                <Icon name="chevron-down" size={18} color="#64748b" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.nightsInfo}>
                        <Icon name="moon-outline" size={16} color="#64748b" />
                        <Text style={styles.nightsText}>
                            {numberOfNights} đêm
                        </Text>
                    </View>
                </View>

                {/* Chọn số người */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Số khách</Text>

                    <View style={styles.guestCard}>
                        <View style={styles.guestRow}>
                            <View style={styles.guestInfo}>
                                <Text style={styles.guestLabel}>Người lớn</Text>
                                <Text style={styles.guestDesc}>Từ 13 tuổi trở lên</Text>
                            </View>
                            <View style={styles.inputCounter}>
                                <TextInput
                                    style={styles.counterInput}
                                    keyboardType="numeric"
                                    maxLength={2}
                                    value={soNguoiLon}
                                    onChangeText={(text) => {
                                        const num = parseInt(text) || 1;
                                        const max = loaiPhong?.so_nguoi_lon || 4;
                                        setSoNguoiLon(Math.min(Math.max(num, 1), max).toString());
                                    }}
                                />
                                <Text style={styles.counterMax}>/{loaiPhong?.so_nguoi_lon || 4}</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.guestRow}>
                            <View style={styles.guestInfo}>
                                <Text style={styles.guestLabel}>Trẻ em</Text>
                                <Text style={styles.guestDesc}>
                                    {choPhepTreEm ? "2 - 12 tuổi" : "Không cho phép trẻ em"}
                                </Text>
                            </View>
                            <View style={styles.inputCounter}>
                                <TextInput
                                    style={[styles.counterInput, !choPhepTreEm && styles.counterInputDisabled]}
                                    keyboardType="numeric"
                                    maxLength={2}
                                    value={choPhepTreEm ? soTreEm : "—"}
                                    editable={choPhepTreEm}
                                    onChangeText={(text) => {
                                        if (!choPhepTreEm) return;
                                        const num = parseInt(text) || 0;
                                        const max = loaiPhong?.so_tre_em || 2;
                                        setSoTreEm(Math.min(Math.max(num, 0), max).toString());
                                    }}
                                />
                                <Text style={styles.counterMax}>/{loaiPhong?.so_tre_em || 2}</Text>
                            </View>
                        </View>

                        {!choPhepTreEm && (
                            <View style={styles.warningBox}>
                                <Icon name="information-circle-outline" size={16} color="#f59e0b" />
                                <Text style={styles.warningText}>
                                    Loại phòng này không cho phép trẻ em.
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Tổng hợp */}
                <View style={styles.summary}>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Phòng</Text>
                        <Text style={styles.summaryValue}>{phong?.ten_phong || "Phòng"}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Ngày đến</Text>
                        <Text style={styles.summaryValue}>{formatDateDisplay(checkInDate)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Ngày đi</Text>
                        <Text style={styles.summaryValue}>{formatDateDisplay(checkOutDate)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Số đêm</Text>
                        <Text style={styles.summaryValue}>{numberOfNights} đêm</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Số người lớn</Text>
                        <Text style={styles.summaryValue}>{soNguoiLon} người</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Số trẻ em</Text>
                        <Text style={styles.summaryValue}>
                            {choPhepTreEm ? `${soTreEm} trẻ em` : "Không có"}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.bottomBar}>
                <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
                    <Text style={styles.confirmText}>Xác nhận</Text>
                </TouchableOpacity>
            </View>

            {/* DatePicker Check-in */}
            <DatePicker
                modal
                open={openCheckIn}
                date={checkInDate}
                onConfirm={handleCheckInConfirm}
                onCancel={() => setOpenCheckIn(false)}
                mode="date"
                locale="vi"
                confirmText="Xác Nhận"
                cancelText="Hủy"
                title="Chọn Ngày Đến"
                minimumDate={new Date()}
            />

            {/* DatePicker Check-out */}
            <DatePicker
                modal
                open={openCheckOut}
                date={checkOutDate}
                onConfirm={handleCheckOutConfirm}
                onCancel={() => setOpenCheckOut(false)}
                mode="date"
                locale="vi"
                confirmText="Xác Nhận"
                cancelText="Hủy"
                title="Chọn Ngày Đi"
                minimumDate={new Date(checkInDate.getTime() + 86400000)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f3f6fb",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 12,
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#f3f6fb",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1C2A4A",
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100,
    },
    roomInfo: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    roomName: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1C2A4A",
    },
    roomType: {
        fontSize: 14,
        color: "#64748b",
        marginTop: 4,
    },
    section: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1C2A4A",
        marginBottom: 16,
    },
    dateRow: {
        flexDirection: "row",
        gap: 12,
    },
    dateCard: {
        flex: 1,
        backgroundColor: "#f8fafc",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    dateHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    dateLabel: {
        fontSize: 12,
        color: "#64748b",
        marginLeft: 6,
    },
    dateTouchable: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    dateValue: {
        fontSize: 14,
        fontWeight: "600",
        color: "#1C2A4A",
    },
    nightsInfo: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 16,
        paddingVertical: 8,
        backgroundColor: "#f0fdf4",
        borderRadius: 8,
    },
    nightsText: {
        marginLeft: 6,
        fontSize: 14,
        fontWeight: "600",
        color: "#16a34a",
    },
    guestCard: {
        backgroundColor: "#f8fafc",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#e2e8f0",
    },
    guestRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 8,
    },
    guestInfo: {
        flex: 1,
    },
    guestLabel: {
        fontSize: 15,
        fontWeight: "600",
        color: "#1C2A4A",
    },
    guestDesc: {
        fontSize: 12,
        color: "#64748b",
        marginTop: 2,
    },
    inputCounter: {
        flexDirection: "row",
        alignItems: "center",
    },
    counterInput: {
        width: 50,
        height: 40,
        backgroundColor: "#fff",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#dbeafe",
        textAlign: "center",
        fontSize: 16,
        fontWeight: "600",
        color: "#1C2A4A",
    },
    counterInputDisabled: {
        backgroundColor: "#f1f5f9",
        color: "#94a3b8",
    },
    counterMax: {
        marginLeft: 6,
        fontSize: 14,
        color: "#94a3b8",
    },
    divider: {
        height: 1,
        backgroundColor: "#e2e8f0",
        marginVertical: 8,
    },
    warningBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fffbeb",
        padding: 10,
        borderRadius: 8,
        marginTop: 8,
    },
    warningText: {
        marginLeft: 6,
        fontSize: 13,
        color: "#92400e",
    },
    summary: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#f1f5f9",
    },
    summaryLabel: {
        fontSize: 14,
        color: "#64748b",
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: "600",
        color: "#1C2A4A",
    },
    bottomBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderTopColor: "#e2e8f0",
        padding: 16,
    },
    confirmButton: {
        backgroundColor: "#2563eb",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
    },
    confirmText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },
});

export default SelectBookingOptions;
