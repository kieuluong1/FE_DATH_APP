import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import Toast from "react-native-toast-message";
import api from "../../utils/Api";
import NameScreen from "../../NameScreen";

const DetailPhong = ({ route, navigation } : { route: any; navigation: any }) => {
    const { id } = route.params;
    const [detailPhong, setDetailPhong] = useState<any>({});
    const [listDichVu, setListDichVu] = useState<any[]>([]);

    const convertToVND = (number: number) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(number || 0);
    };

    const getDataDetail = async () => {
        await api.get("data-detail-phong/" + id)
            .then((res) => {
                setDetailPhong(res.data.data || {});
                setListDichVu(res.data.list_dich_vu || []);
            });
    };

    const yeuThichAction = async () => {
        await api.post("nguoi-dung/yeu-thich", { id_phong: id })
            .then((res) => {
                Toast.show({
                    type: res.data.status ? "success" : "error",
                    text1: res.data.message,
                });
                if (res.data.status) {
                    getDataDetail();
                }
            });
    };

    const handleDatPhongNgay = async () => {
        try {
            const res = await api.get(`phong/check-da-dat/${id}`);
            if (res?.data?.is_booked) {
                Toast.show({
                    type: "error",
                    text1: res.data.message || "Phòng này đã được đặt",
                });
                return;
            }

            // Chuyển đến màn hình chọn ngày và số người
            navigation.navigate(NameScreen.SelectBookingOptions, {
                phong: detailPhong,
                loaiPhong: {
                    so_nguoi_lon: detailPhong?.so_nguoi_lon || 4,
                    so_tre_em: detailPhong?.so_tre_em || 0,
                },
            });
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Không kiểm tra được trạng thái phòng, vui lòng thử lại.",
            });
        }
    };


    useEffect(() => {
        getDataDetail();
    }, []);

    const giaHienThi = detailPhong?.gia_khuyen_mai > 0 ? detailPhong.gia_khuyen_mai : detailPhong.gia_phong;
    const conPhong = Number(detailPhong?.tinh_trang) === 1;

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                <Image source={{ uri: detailPhong?.hinh_anh }} style={styles.mainImage} />

                <View style={styles.topActions}>
                    <TouchableOpacity style={styles.circleBtn} onPress={() => navigation.goBack()}>
                        <Icon name="chevron-back" size={22} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.circleBtn, { backgroundColor: detailPhong?.yeu_thich ? "#EF4444" : "rgba(0,0,0,0.45)" }]}
                        onPress={yeuThichAction}
                    >
                        <Icon name="heart" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.roomName}>{detailPhong?.ten_phong}</Text>
                    <Text style={styles.roomType}>{detailPhong?.ten_loai_phong}</Text>

                    <View style={styles.priceRow}>
                        <Text style={styles.currentPrice}>{convertToVND(giaHienThi)}</Text>
                        <Text style={styles.perNight}>/ đêm</Text>
                    </View>
                    {detailPhong?.gia_khuyen_mai > 0 ? (
                        <Text style={styles.oldPrice}>{convertToVND(detailPhong?.gia_phong)}</Text>
                    ) : null}

                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <Icon name="resize-outline" size={16} color="#64748b" />
                            <Text style={styles.metaText}>{detailPhong?.dien_tich || 0}m²</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Icon name="business-outline" size={16} color="#64748b" />
                            <Text style={styles.metaText}>Tầng {detailPhong?.vi_tri || "-"}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Icon name="star" size={16} color="#FDBA12" />
                            <Text style={styles.metaText}>{detailPhong?.diem_trung_binh || 0}/5</Text>
                        </View>
                    </View>
                    <View style={[styles.statusBadge, conPhong ? styles.statusOn : styles.statusOff]}>
                        <Text style={styles.statusText}>{conPhong ? "Còn phòng" : "Hết phòng"}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.reviewButton}
                        onPress={() => navigation.navigate(NameScreen.DanhGiaPhong, {
                            id_phong: detailPhong?.id,
                            ten_phong: detailPhong?.ten_phong,
                        })}
                    >
                        <Text style={styles.reviewButtonText}>Xem Review ({detailPhong?.tong_review || 0})</Text>
                        <Icon name="chevron-forward" size={18} color="#2563eb" />
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Dịch vụ</Text>
                    <View style={styles.serviceWrap}>
                        {listDichVu.map((item, index) => (
                            <View key={index} style={styles.serviceItem}>
                                <View style={styles.serviceIcon}>
                                    <Icon name={item.icon || "sparkles-outline"} size={18} color="#2563eb" />
                                </View>
                                <Text style={styles.serviceText}>{item.ten_dich_vu}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Mô tả phòng</Text>
                    <Text style={styles.descText}>{detailPhong?.mo_ta || "Đang cập nhật mô tả phòng..."}</Text>
                </View>
            </ScrollView>

            <View style={styles.bottomBar}>
                <TouchableOpacity
                    style={[styles.bookBtn, !conPhong && styles.bookBtnDisabled]}
                    onPress={() => {
                        if (!conPhong) {
                            Toast.show({ type: "error", text1: "Phòng này đã hết, vui lòng đặt phòng khác." });
                            return;
                        }
                        handleDatPhongNgay();
                    }}
                >
                    <Text style={styles.bookBtnText}>{conPhong ? "Đặt phòng ngay" : "Đã hết phòng"}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f3f6fb" },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 96 },
    mainImage: { width: "100%", height: 280, backgroundColor: "#e5e7eb" },
    topActions: {
        position: "absolute",
        top: 14,
        left: 0,
        right: 0,
        paddingHorizontal: 14,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    circleBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: "rgba(0,0,0,0.45)",
        alignItems: "center",
        justifyContent: "center",
    },
    card: {
        backgroundColor: "#fff",
        marginHorizontal: 12,
        marginTop: 12,
        borderRadius: 14,
        padding: 14,
    },
    roomName: { fontSize: 20, fontWeight: "700", color: "#0f172a" },
    roomType: { marginTop: 4, color: "#475569", fontSize: 14 },
    priceRow: { flexDirection: "row", alignItems: "flex-end", marginTop: 10 },
    currentPrice: { fontSize: 24, fontWeight: "800", color: "#ef4444" },
    perNight: { marginLeft: 6, marginBottom: 4, color: "#64748b" },
    oldPrice: { marginTop: 4, color: "#94a3b8", textDecorationLine: "line-through" },
    metaRow: { flexDirection: "row", marginTop: 12, justifyContent: "space-between" },
    metaItem: { flexDirection: "row", alignItems: "center" },
    metaText: { marginLeft: 4, color: "#475569" },
    reviewButton: {
        marginTop: 14,
        borderWidth: 1,
        borderColor: "#bfdbfe",
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#eff6ff",
    },
    reviewButtonText: { color: "#2563eb", fontWeight: "700" },
    statusBadge: {
        marginTop: 10,
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    statusOn: {
        backgroundColor: "#dcfce7",
    },
    statusOff: {
        backgroundColor: "#fee2e2",
    },
    statusText: {
        fontWeight: "700",
        color: "#1f2937",
        fontSize: 12,
    },
    sectionTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a", marginBottom: 10 },
    serviceWrap: { flexDirection: "row", flexWrap: "wrap" },
    serviceItem: { width: "50%", flexDirection: "row", alignItems: "center", marginBottom: 10 },
    serviceIcon: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: "#dbeafe",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 8,
    },
    serviceText: { color: "#334155", flex: 1 },
    descText: { color: "#475569", lineHeight: 22 },
    bottomBar: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "#fff",
        borderTopWidth: 1,
        borderColor: "#e2e8f0",
        padding: 12,
    },
    bookBtn: {
        backgroundColor: "#2563eb",
        borderRadius: 12,
        paddingVertical: 13,
        alignItems: "center",
    },
    bookBtnDisabled: {
        backgroundColor: "#94a3b8",
    },
    bookBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});

export default DetailPhong;