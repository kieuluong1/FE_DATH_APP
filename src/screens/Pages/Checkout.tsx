/**
 * =============================================================
 * Checkout.tsx - Màn hình Thanh toán đặt phòng
 * =============================================================
 * Mô tả: Màn hình thanh toán sau khi chọn phòng
 * Flow: User chọn phòng → Checkout → Thanh toán QR/Tiền mặt → Tạo booking
 * =============================================================
 */

import React, { useMemo, useState } from "react";
import {
    Alert,           // Hiển thị alert dialog
    ActivityIndicator, // Loading indicator khi xử lý
    Image,           // Hiển thị QR code
    ScrollView,      // Scroll nội dung
    StyleSheet,      // Định nghĩa styles
    Text,            // Text component
    TextInput,       // Input cho mã giảm giá
    TouchableOpacity, // Button component
    View             // Container component
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";  // Icons
import Toast from "react-native-toast-message";       // Toast notification
import api from "../../utils/Api";
import { notifyBookingSuccess, notifyPaymentSuccess } from "../../utils/NotificationService";                     // API service

// =============================================================
// COMPONENT: Checkout - Thanh toán đặt phòng
// =============================================================
const Checkout = ({ route, navigation } : { route: any; navigation: any }) => {
    
    // =============================================================
    // STATE: Quản lý trạng thái của màn hình
    // =============================================================
    
    // DATA: Lấy thông tin đặt phòng từ route params (từ màn hình Booking)
    const data = route?.params?.data ?? {};
    
    // PAYMENT_METHOD: Phương thức thanh toán (qr = QR code, cash = tiền mặt)
    const [paymentMethod, setPaymentMethod] = useState<"qr" | "cash">("qr");
    
    // COUPON: Mã giảm giá nhập vào
    const [coupon, setCoupon] = useState("");
    
    // IS_PAYING: Trạng thái đang xử lý thanh toán (prevent double click)
    const [isPaying, setIsPaying] = useState(false);
    
    // IS_WAITING_CONFIRM: Trạng thái chờ xác nhận (QR thanh toán)
    const [isWaitingConfirm, setIsWaitingConfirm] = useState(false);

    // =============================================================
    // DATA: Trích xuất thông tin từ route params
    // =============================================================
    
    // ROOM_NAME: Tên phòng/homestay
    const roomName = data?.ten_phong || data?.ten_homestay || "Homestay Premium";
    
    // CHECK_IN / CHECK_OUT: Ngày check-in và check-out
    // Ưu tiên: ngay_nhan_phong/ngay_tra_phong (từ BookingDetail), fallback: ngay_den/ngay_di
    const checkIn = data?.ngay_nhan_phong || data?.ngay_den || "15/04/2026";
    const checkOut = data?.ngay_tra_phong || data?.ngay_di || "17/04/2026";
    
    // SỐ LƯỢNG KHÁCH
    const soNguoiLon = Number(data?.so_nguoi_lon ?? 0);  // Số người lớn
    const soTreEm = Number(data?.so_tre_em ?? 0);        // Số trẻ em
    const guests = Number(data?.so_khach || (soNguoiLon + soTreEm) || 2); // Tổng khách

    // =============================================================
    // FUNCTION: Tính số đêm từ ngày check-in/check-out
    // =============================================================
    
    /**
     * Mô tả: Tính số đêm ở dựa trên ngày check-in và check-out
     * Input: Không có (sử dụng data từ route)
     * Output: Số đêm (integer)
     * Xử lý: Chuyển đổi ngày từ DD/MM/YYYY → Date → tính diff
     */
    const getNightsFromDates = () => {
        // Ưu tiên: ngay_nhan_phong/ngay_tra_phong (từ BookingDetail), fallback: ngay_den/ngay_di
        const checkInDate = data?.ngay_nhan_phong || data?.ngay_den;
        const checkOutDate = data?.ngay_tra_phong || data?.ngay_di;

        if (checkInDate && checkOutDate) {
            // Chuyển DD/MM/YYYY → YYYY-MM-DD để tạo Date object
            const start = new Date(checkInDate.split('/').reverse().join('-'));
            const end = new Date(checkOutDate.split('/').reverse().join('-'));

            // Tính số miliseconds → convert sang ngày
            const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

            return diff > 0 ? diff : Number(data?.so_dem || 2);
        }
        return Number(data?.so_dem || 2);
    };
    
    const nights = getNightsFromDates();  // Số đêm ở

    // =============================================================
    // PRICE: Tính giá phòng và các khoản phí
    // =============================================================

    // ROOM_PRICE: Giá phòng (theo đêm hoặc tính từ tổng tiền backend)
    const roomPrice = Number(data?.gia_phong || (data?.thanh_tien && nights > 0 ? Math.floor(Number(data?.thanh_tien) / nights) : 0));

    // CÁC KHOẢN PHÍ
    const serviceFee = Number(data?.phi_dich_vu || 0);   // Phí dịch vụ
    const cleaningFee = Number(data?.phi_ve_sinh || 0);  // Phí vệ sinh
    const vat = Number(data?.vat || 0);                   // VAT

    // =============================================================
    // COUPON: Xử lý mã giảm giá
    // =============================================================

    /**
     * Mô tả: Kiểm tra và tính phần trăm giảm giá dựa trên mã coupon
     * Input: coupon state
     * Output: % giảm giá (0, 0.05, hoặc 0.1)
     * Các mã:
     *   - DZHOMESTAY10: Giảm 10%
     *   - DZHOMESTAY5: Giảm 5%
     */
    const couponDiscount = useMemo(() => {
        const upperCoupon = coupon.trim().toUpperCase();
        if (upperCoupon === "DZHOMESTAY10") return 0.1;  // Giảm 10%
        if (upperCoupon === "DZHOMESTAY5") return 0.05; // Giảm 5%
        return 0;  // Không có mã hợp lệ
    }, [coupon]);

    // =============================================================
    // PAYMENT: Thông tin thanh toán từ backend (nếu có)
    // =============================================================

    // SỐ TIỀN ĐÃ THANH TOÁN (từ backend, nếu đã đặt cọc trước đó)
    const daThanhToan = Number(data?.so_tien_da_thanh_toan || 0);

    // =============================================================
    // TOTAL: Tính tổng tiền
    // =============================================================

    // BACKEND_TOTAL: Tổng tiền từ backend (nếu có)
    const backendTotal = Number(data?.thanh_tien || 0);

    // ROOM_TOTAL: Tổng tiền phòng = giá × số đêm
    const roomTotal = roomPrice * nights;

    // SUBTOTAL: Tổng trước giảm giá = tiền phòng + phí
    const subtotal = backendTotal > 0
        ? backendTotal + serviceFee + cleaningFee + vat
        : roomTotal + serviceFee + cleaningFee + vat;

    // DISCOUNT_AMOUNT: Số tiền được giảm
    const discountAmount = Math.floor(subtotal * couponDiscount);

    // TOTAL: Tổng tiền sau giảm giá
    const total = Math.max(subtotal - discountAmount, 0);

    // CASH_DEPOSIT: Tiền đặt cọc 30% (tính từ total)
    const cashDeposit = Math.round(total * 0.3);

    // CASH_REMAIN: Số tiền còn lại cần thanh toán (trừ đi số đã thanh toán)
    // Nếu đã thanh toán trước đó (daThanhToan > 0), còn lại = total - daThanhToan
    // Ngược lại, còn lại = total - cashDeposit (30% mới)
    const cashRemain = daThanhToan > 0
        ? Math.max(total - daThanhToan, 0)
        : Math.max(total - cashDeposit, 0);

    // =============================================================
    // QR CODE: Tạo URL QR code thanh toán VietQR
    // =============================================================

    // BOOKING_CODE: Mã đặt phòng (từ backend hoặc tạo tạm)
    const bookingCode = data?.ma_dat_phong || "DZ-BOOK-2026";

    // QR_AMOUNT: Số tiền hiển thị trong QR code
    // - QR (online): thanh toán toàn bộ (100%) nếu chưa, phần còn lại nếu đã đặt cọc
    // - Cash (tiền mặt): chỉ đặt cọc 30% nếu chưa thanh toán
    const qrAmount = paymentMethod === "qr"
        ? (daThanhToan > 0 ? cashRemain : total)
        : (daThanhToan > 0 ? cashRemain : cashDeposit);

    // QR_URL: URL VietQR API để generate QR code
    // Tham số: bank, account, amount, addInfo (nội dung chuyển khoản)
    const qrUrl = `https://img.vietqr.io/image/tpbank-07397243777-compact2.jpg?amount=${qrAmount}&addInfo=${bookingCode}&accountName=DZHOMESTAY`;

    // FORMAT_MONEY: Format số tiền sang VNĐ (VD: 500,000đ)
    const formatMoney = (value: number) => {
        return value.toLocaleString("vi-VN") + "đ";
    };

    // =============================================================
    // ACTION: Xác nhận thanh toán
    // =============================================================
    
    /**
     * Mô tả: Gửi yêu cầu thanh toán đặt phòng lên backend
     * Logic thanh toán:
     * - QR (online): thanh toán 100% tổng tiền
     * - Tiền mặt: đặt cọc 30%, 70% còn lại thanh toán tại Homestay
     * Input: Không có (sử dụng state hiện tại)
     * Output: Alert thông báo kết quả
     * API: POST /api/dat-phong/thanh-toan
     */
    const handleConfirmPayment = async () => {
        // Prevent double click
        if (isPaying) return;
        setIsPaying(true);

        try {
            // Số tiền cần thanh toán:
            // - Nếu đã thanh toán trước: thanh toán phần còn lại (cashRemain) [áp dụng cho cả QR và Cash]
            // - Nếu chưa thanh toán:
            //   + QR (online): thanh toán toàn bộ (total)
            //   + Cash (tiền mặt): đặt cọc 30% (cashDeposit)
            const amountToPayNow = daThanhToan > 0
                ? cashRemain
                : (paymentMethod === "qr" ? total : cashDeposit);

            // Gọi API thanh toán
            const res = await api.post("dat-phong/thanh-toan", {
                ma_dat_phong: bookingCode,         // Mã đặt phòng
                phuong_thuc: paymentMethod,        // qr hoặc cash
                tong_tien: amountToPayNow,         // Số tiền thanh toán
                tong_dat_phong: total,             // Tổng tiền đặt phòng (để backend tính còn lại)
            });

            // Thanh toán thành công
            if (res.data.status) {
                // Thêm local notification
                await notifyPaymentSuccess({
                    bookingId: bookingCode,
                    amount: amountToPayNow,
                    method: paymentMethod,
                    isDeposit: daThanhToan > 0 ? false : (paymentMethod === "cash"),
                });

                // XỬ LÝ THEO PHƯƠNG THỨC THANH TOÁN

                // QR CODE: Hiển thị alert chờ xác nhận
                if (paymentMethod === "qr") {
                    setIsWaitingConfirm(true);
                    Alert.alert(
                        daThanhToan > 0 ? "Đã gửi yêu cầu thanh toán" : "Đã gửi yêu cầu đặt cọc",
                        "Mã đặt phòng: " + bookingCode + "\n" +
                        (daThanhToan > 0
                            ? "Đã thanh toán " + formatMoney(amountToPayNow) + " (phần còn lại)\n"
                            : "Đã thanh toán " + formatMoney(amountToPayNow) + " (toàn bộ)\n") +
                        "Tổng tiền phòng: " + formatMoney(total) + "\n\n" +
                        "Vui lòng chờ admin xác nhận.",
                        [
                            {
                                text: "Xem lịch sử đặt phòng",
                                onPress: () => navigation.navigate("LichSuDatPhong"),
                            },
                            {
                                text: "Ở lại trang",
                                style: "cancel",
                            },
                        ]
                    );
                }
                // TIỀN MẶT: Hiển thị alert thanh toán thành công
                else {
                    Alert.alert(
                        daThanhToan > 0 ? "Thanh toán thành công" : "Đặt cọc thành công",
                        (daThanhToan > 0 ? "Đã thanh toán" : "Bạn đã đặt cọc") + " " + formatMoney(amountToPayNow) + ".\n" +
                        "Tổng tiền phòng: " + formatMoney(total) + "\n" +
                        (daThanhToan > 0
                            ? ""
                            : "Đã đặt cọc 30% (" + formatMoney(cashDeposit) + "), còn lại " + formatMoney(cashRemain) + " (70%) sẽ thanh toán tại Homestay.\n") +
                        "Mã đặt phòng: " + bookingCode,
                        [
                            {
                                text: "Xem lịch sử đặt phòng",
                                onPress: () => navigation.navigate("LichSuDatPhong"),
                            },
                        ]
                    );
                }
            } 
            // Thanh toán thất bại
            else {
                Toast.show({ type: "error", text1: res.data.message || "Thanh toán thất bại" });
            }
        } 
        // Xử lý lỗi
        catch (error: any) {
            Toast.show({
                type: "error",
                text1: error?.data?.message || "Không thể thanh toán, vui lòng thử lại.",
            });
        } 
        // Luôn chạy: Tắt trạng thái loading
        finally {
            setIsPaying(false);
        }
    };

    // =============================================================
    // RENDER: Giao diện màn hình Checkout
    // =============================================================
    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
            
            {/* ==================== HEADER ==================== */}
            
            {/* BACK BUTTON: Nút quay lại */}
            <View style={styles.topBar}>
                <TouchableOpacity 
                    style={styles.backBtn} 
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="chevron-back" size={20} color="#1C2A4A" />
                </TouchableOpacity>
            </View>
            
            {/* TIÊU ĐỀ TRANG */}
            <Text style={styles.pageTitle}>Thanh toán homestay</Text>
            <Text style={styles.pageSubtitle}>Xác nhận thông tin trước khi hoàn tất đặt phòng</Text>

            {/* ==================== THÔNG TIN ĐẶT PHÒNG ==================== */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Thông tin đặt phòng</Text>
                
                {/* Row: Tên phòng */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Homestay</Text>
                    <Text style={styles.value}>{roomName}</Text>
                </View>
                
                {/* Row: Mã đặt phòng */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Mã đặt phòng</Text>
                    <Text style={styles.value}>{bookingCode}</Text>
                </View>
                
                {/* Row: Ngày check-in/out */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Check-in / Check-out</Text>
                    <Text style={styles.value}>{checkIn} - {checkOut}</Text>
                </View>
                
                {/* Row: Số người */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Số người lớn / trẻ em</Text>
                    <Text style={styles.value}>{soNguoiLon} / {soTreEm}</Text>
                </View>
                
                {/* Row: Tổng khách / Số đêm */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Tổng khách / Số đêm</Text>
                    <Text style={styles.value}>{guests} khách / {nights} đêm</Text>
                </View>
            </View>

            {/* ==================== PHƯƠNG THỨC THANH TOÁN ==================== */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
                
                {/* CHỌN PHƯƠNG THỨC: QR Code / Tiền mặt */}
                <View style={styles.methodRow}>
                    <TouchableOpacity
                        style={[styles.methodButton, paymentMethod === "qr" && styles.methodButtonActive]}
                        onPress={() => setPaymentMethod("qr")}
                    >
                        <Text style={[styles.methodText, paymentMethod === "qr" && styles.methodTextActive]}>
                            QR Code
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.methodButton, paymentMethod === "cash" && styles.methodButtonActive]}
                        onPress={() => setPaymentMethod("cash")}
                    >
                        <Text style={[styles.methodText, paymentMethod === "cash" && styles.methodTextActive]}>
                            Tiền mặt
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* HIỂN THỊ QR CODE */}
                <View style={styles.qrWrapper}>
                    {/* QR CODE IMAGE: Ảnh QR VietQR */}
                    <Image source={{ uri: qrUrl }} style={styles.qrImage} />

                    {/* THÔNG TIN THANH TOÁN */}
                    <View style={styles.depositInfoBox}>
                        <Icon name={paymentMethod === "qr" ? "qr-code-outline" : "wallet-outline"} size={22} color="#2D6BFF" />
                        <View style={styles.depositInfoContent}>
                            {daThanhToan > 0 ? (
                                <View>
                                    <Text style={styles.depositInfoText}>
                                        Thanh toán phần còn lại: {formatMoney(cashRemain)}
                                    </Text>
                                    <Text style={styles.remainInfoText}>
                                        Đã thanh toán {formatMoney(daThanhToan)} trước đó
                                    </Text>
                                </View>
                            ) : paymentMethod === "qr" ? (
                                <View>
                                    <Text style={styles.depositInfoText}>
                                        Thanh toán toàn bộ: {formatMoney(total)}
                                    </Text>
                                    <Text style={styles.remainInfoText}>
                                        Quét mã để thanh toán {formatMoney(total)} (100%)
                                    </Text>
                                </View>
                            ) : (
                                <View>
                                    <Text style={styles.depositInfoText}>
                                        Đặt cọc 30%: {formatMoney(cashDeposit)}
                                    </Text>
                                    <Text style={styles.remainInfoText}>
                                        Còn lại {formatMoney(cashRemain)} thanh toán tại Homestay (70%)
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>
            </View>

            {/* ==================== MÃ GIẢM GIÁ ==================== */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Mã giảm giá</Text>
                
                {/* INPUT: Nhập mã giảm giá */}
                <TextInput
                    value={coupon}
                    onChangeText={setCoupon}
                    placeholder="Nhập mã (DZHOMESTAY10, DZHOMESTAY5)"
                    style={styles.input}
                    autoCapitalize="characters"
                />
                
                {/* HIỂN THỊ TRẠNG THÁI COUPON */}
                {couponDiscount > 0 ? (
                    <Text style={styles.discountText}>
                        Đã áp dụng giảm {Math.round(couponDiscount * 100)}%
                    </Text>
                ) : (
                    <Text style={styles.discountHint}>Chưa có mã hợp lệ</Text>
                )}
            </View>

            {/* ==================== CHI TIẾT THANH TOÁN ==================== */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Chi tiết thanh toán</Text>

                {/* GIÁ PHÒNG */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Giá phòng ({nights} đêm)</Text>
                    <Text style={styles.value}>{formatMoney(backendTotal > 0 ? backendTotal : roomPrice * nights)}</Text>
                </View>

                {/* PHÍ DỊCH VỤ */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Phí dịch vụ</Text>
                    <Text style={styles.value}>{formatMoney(serviceFee)}</Text>
                </View>

                {/* PHÍ VỆ SINH */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Phí vệ sinh</Text>
                    <Text style={styles.value}>{formatMoney(cleaningFee)}</Text>
                </View>

                {/* VAT */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>VAT</Text>
                    <Text style={styles.value}>{formatMoney(vat)}</Text>
                </View>

                {/* GIẢM GIÁ */}
                <View style={styles.rowBetween}>
                    <Text style={styles.label}>Giảm giá</Text>
                    <Text style={styles.discountValue}>- {formatMoney(discountAmount)}</Text>
                </View>

                {/* ĐƯỜNG KẺ PHÂN CÁCH */}
                <View style={styles.divider} />

                {/* TỔNG THANH TOÁN */}
                <View style={styles.rowBetween}>
                    <Text style={styles.totalLabel}>Tổng tiền phòng</Text>
                    <Text style={styles.totalValue}>{formatMoney(total)}</Text>
                </View>

                {/* PHƯƠNG THỨC TIỀN MẶT: HIỂN THỊ THÔNG TIN ĐẶT CỌC VÀ CÒN LẠI */}
                {paymentMethod === "cash" && (
                    <View>
                        <View style={[styles.divider, { marginVertical: 10 }]} />
                        <View style={styles.depositInfoBox}>
                            <Icon name="wallet-outline" size={22} color="#2D6BFF" />
                            <View style={styles.depositInfoContent}>
                                {daThanhToan > 0 ? (
                                    <View>
                                        <Text style={styles.depositInfoText}>
                                            Thanh toán phần còn lại: {formatMoney(cashRemain)}
                                        </Text>
                                        <Text style={styles.remainInfoText}>
                                            Đã thanh toán {formatMoney(daThanhToan)} trước đó
                                        </Text>
                                    </View>
                                ) : (
                                    <View>
                                        <Text style={styles.depositInfoText}>
                                            Đặt cọc 30%: {formatMoney(cashDeposit)}
                                        </Text>
                                        <Text style={styles.remainInfoText}>
                                            Còn lại {formatMoney(cashRemain)} thanh toán tại Homestay
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                )}

                {/* PHƯƠNG THỨC QR: HIỂN THỊ THÔNG BÁO THANH TOÁN TOÀN BỘ */}
                {paymentMethod === "qr" && (
                    <View>
                        <View style={[styles.divider, { marginVertical: 10 }]} />
                        <View style={styles.depositInfoBox}>
                            <Icon name="qr-code-outline" size={22} color="#2D6BFF" />
                            <View style={styles.depositInfoContent}>
                                {daThanhToan > 0 ? (
                                    <View>
                                        <Text style={styles.depositInfoText}>
                                            Thanh toán phần còn lại: {formatMoney(cashRemain)}
                                        </Text>
                                        <Text style={styles.remainInfoText}>
                                            Đã thanh toán {formatMoney(daThanhToan)} trước đó
                                        </Text>
                                    </View>
                                ) : (
                                    <View>
                                        <Text style={styles.depositInfoText}>
                                            Thanh toán toàn bộ: {formatMoney(total)}
                                        </Text>
                                        <Text style={styles.remainInfoText}>
                                            Quét QR để thanh toán toàn bộ tổng tiền
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                )}
            </View>

            {/* ==================== NÚT XÁC NHẬN ==================== */}
            <TouchableOpacity
                style={[
                    styles.confirmButton,
                    (isPaying || isWaitingConfirm) && { opacity: 0.6 },
                    isWaitingConfirm && styles.waitingButton
                ]}
                onPress={handleConfirmPayment}
                disabled={isPaying || isWaitingConfirm}
            >
                {isWaitingConfirm ? (
                    <View style={styles.waitingContainer}>
                        <ActivityIndicator color="#FFFFFF" size="small" style={styles.spinner} />
                        <Text style={styles.confirmText}>Đang chờ xác nhận...</Text>
                    </View>
                ) : isPaying ? (
                    <Text style={styles.confirmText}>Đang xử lý...</Text>
                ) : (
                    <Text style={styles.confirmText}>
                        {paymentMethod === "cash" ? "Xác nhận đặt cọc" : "Xác nhận thanh toán"}
                    </Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

// =============================================================
// STYLES: Định nghĩa styles cho các component
// =============================================================
const styles = StyleSheet.create({
    // CONTAINER CHÍNH
    screen: {
        flex: 1,
        backgroundColor: "#F4F7FF",
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 28,
    },
    
    // HEADER
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6,
    },
    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#EAF1FF",
        alignItems: "center",
        justifyContent: "center",
    },
    pageTitle: {
        fontSize: 24,
        fontWeight: "700",
        color: "#1C2A4A",
    },
    pageSubtitle: {
        marginTop: 6,
        marginBottom: 14,
        color: "#61708C",
    },
    
    // CARD: Container bo góc cho mỗi section
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 5,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1C2A4A",
        marginBottom: 14,
    },
    
    // ROW: Hàng hiển thị label - value
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    label: {
        color: "#61708C",
        fontSize: 14,
        flex: 1,
    },
    value: {
        color: "#1C2A4A",
        fontSize: 14,
        fontWeight: "600",
        textAlign: "right",
        maxWidth: "55%",
    },
    
    // PAYMENT METHOD: Nút chọn phương thức
    methodRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 14,
    },
    methodButton: {
        borderWidth: 1,
        borderColor: "#CBD4E5",
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 10,
        backgroundColor: "#F8FAFF",
    },
    methodButtonActive: {
        borderColor: "#2D6BFF",
        backgroundColor: "#EAF1FF",
    },
    methodText: {
        color: "#42526D",
        fontSize: 13,
    },
    methodTextActive: {
        color: "#2D6BFF",
        fontWeight: "700",
    },
    
    // QR CODE
    qrWrapper: {
        alignItems: "center",
        marginTop: 6,
    },
    qrNote: {
        marginTop: 8,
        fontSize: 12,
        color: "#61708C",
        textAlign: "center",
        flex: 1,
    },
    qrNoteBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#EAF1FF",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginTop: 10,
        gap: 8,
    },

    // THÔNG TIN THANH TOÁN (đã thanh toán + còn lại)
    paymentInfoBox: {
        backgroundColor: '#f0fdf4',
        borderRadius: 10,
        padding: 12,
        marginTop: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#bbf7d0',
    },

    // BOX THÔNG TIN ĐẶT CỌC (TIỀN MẶT)
    depositInfoBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#EAF1FF",
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginTop: 10,
        gap: 10,
    },
    depositInfoContent: {
        flex: 1,
        alignItems: "flex-start",
    },
    depositInfoText: {
        fontSize: 15,
        color: "#2D6BFF",
        fontWeight: "700",
    },
    remainInfoText: {
        fontSize: 12,
        color: "#61708C",
        marginTop: 2,
    },
    
    // INPUT: Ô nhập liệu
    input: {
        borderWidth: 1,
        borderColor: "#D3DBEA",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: "#1C2A4A",
    },
    
    // DISCOUNT: Thông tin giảm giá
    discountText: {
        marginTop: 8,
        color: "#1E8E3E",
        fontWeight: "600",
    },
    discountHint: {
        marginTop: 8,
        color: "#8A94A6",
    },
    discountValue: {
        color: "#1E8E3E",
        fontWeight: "700",
    },
    
    // DIVIDER: Đường kẻ ngang
    divider: {
        height: 1,
        backgroundColor: "#E6ECF5",
        marginVertical: 8,
    },
    
    // TOTAL: Tổng tiền
    totalLabel: {
        color: "#1C2A4A",
        fontSize: 16,
        fontWeight: "700",
    },
    totalValue: {
        color: "#E53935",
        fontSize: 20,
        fontWeight: "800",
    },
    
    // BUTTON: Nút xác nhận
    confirmButton: {
        backgroundColor: "#2D6BFF",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 4,
    },
    waitingButton: {
        backgroundColor: "#fbbf24",
    },
    waitingContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    spinner: {
        marginRight: 8,
    },
    
    // QR IMAGE: Hình ảnh QR code
    qrImage: {
        width: 230,
        height: 300,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#D3DBEA",
    },
    confirmText: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    }
});

export default Checkout;
