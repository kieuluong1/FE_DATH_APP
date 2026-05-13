/**
 * =============================================================
 * NotificationService.ts - Local Notification Service
 * =============================================================
 * Mô tả: Quản lý notification cục bộ (không dùng Firebase)
 * =============================================================
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './Api';

// =============================================================
// TYPES
// =============================================================

export interface NotificationItem {
    id: string;
    title: string;
    body: string;
    type: 'booking' | 'payment' | 'wallet' | 'friend' | 'system';
    data?: any;
    is_read: boolean;
    created_at: string;
}

// =============================================================
// STATE: Lưu trữ notification trong memory + AsyncStorage
// =============================================================

// In-memory state (sẽ được sync với AsyncStorage)
let notifications: NotificationItem[] = [];
let listeners: ((notifications: NotificationItem[]) => void)[] = [];

// =============================================================
// PRIVATE: Load notifications từ AsyncStorage
// =============================================================

const STORAGE_KEY = 'local_notifications';

/**
 * Load notifications từ AsyncStorage
 */
const loadNotifications = async (): Promise<NotificationItem[]> => {
    try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
    } catch (error) {
        console.log('Load notifications error:', error);
    }
    return [];
};

/**
 * Save notifications vào AsyncStorage
 */
const saveNotifications = async (data: NotificationItem[]) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.log('Save notifications error:', error);
    }
};

// =============================================================
// PUBLIC: Quản lý notifications
// =============================================================

/**
 * Khởi tạo notification service
 * Gọi trong App.tsx khi app start
 */
export const initNotificationService = async () => {
    notifications = await loadNotifications();
    notifyListeners();
    console.log('NotificationService: Initialized with', notifications.length, 'notifications');
};

/**
 * Lấy danh sách notifications
 */
export const getNotifications = (): NotificationItem[] => {
    return [...notifications].sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
};

/**
 * Lấy số notification chưa đọc
 */
export const getUnreadCount = (): number => {
    return notifications.filter(n => !n.is_read).length;
};

/**
 * Subscribe vào thay đổi notification
 */
export const subscribeNotifications = (callback: (notifications: NotificationItem[]) => void) => {
    listeners.push(callback);
    // Gọi callback ngay với data hiện tại
    callback(getNotifications());

    // Return unsubscribe function
    return () => {
        listeners = listeners.filter(l => l !== callback);
    };
};

/**
 * Thông báo cho tất cả listeners
 */
const notifyListeners = () => {
    const currentNotifications = getNotifications();
    listeners.forEach(callback => {
        try {
            callback(currentNotifications);
        } catch (error) {
            console.log('Notification listener error:', error);
        }
    });
};

/**
 * Thêm notification mới
 */
export const addNotification = async (notification: Omit<NotificationItem, 'id' | 'is_read' | 'created_at'>): Promise<NotificationItem> => {
    const newNotification: NotificationItem = {
        ...notification,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        is_read: false,
        created_at: new Date().toISOString(),
    };

    notifications = [newNotification, ...notifications];
    await saveNotifications(notifications);
    notifyListeners();

    console.log('Notification added:', newNotification.title);
    return newNotification;
};

/**
 * Đánh dấu notification đã đọc
 */
export const markAsRead = async (id: string) => {
    notifications = notifications.map(n =>
        n.id === id ? { ...n, is_read: true } : n
    );
    await saveNotifications(notifications);
    notifyListeners();
};

/**
 * Đánh dấu tất cả notification đã đọc
 */
export const markAllAsRead = async () => {
    notifications = notifications.map(n => ({ ...n, is_read: true }));
    await saveNotifications(notifications);
    notifyListeners();
};

/**
 * Xóa notification
 */
export const deleteNotification = async (id: string) => {
    notifications = notifications.filter(n => n.id !== id);
    await saveNotifications(notifications);
    notifyListeners();
};

/**
 * Xóa tất cả notifications
 */
export const clearAllNotifications = async () => {
    notifications = [];
    await saveNotifications(notifications);
    notifyListeners();
};

// =============================================================
// HELPER: Tạo notification cho các sự kiện
// =============================================================

/**
 * Thông báo khi booking thành công
 */
export const notifyBookingSuccess = async (bookingData: {
    bookingId: string | number;
    roomName: string;
    checkIn: string;
    checkOut: string;
    totalAmount: number;
}) => {
    return addNotification({
        title: 'Đặt phòng thành công',
        body: `Bạn đã đặt phòng ${bookingData.roomName} thành công. Mã đặt phòng: ${bookingData.bookingId}`,
        type: 'booking',
        data: {
            booking_id: bookingData.bookingId,
            room_name: bookingData.roomName,
            check_in: bookingData.checkIn,
            check_out: bookingData.checkOut,
            total_amount: bookingData.totalAmount,
        },
    });
};

/**
 * Thông báo khi thanh toán thành công
 */
export const notifyPaymentSuccess = async (paymentData: {
    bookingId: string | number;
    amount: number;
    method: 'qr' | 'cash';
    isDeposit?: boolean;
}) => {
    const amountFormatted = paymentData.amount.toLocaleString('vi-VN') + 'đ';
    const paymentType = paymentData.isDeposit ? 'đặt cọc' : 'thanh toán';

    return addNotification({
        title: 'Thanh toán thành công',
        body: `Bạn đã ${paymentType} ${amountFormatted} cho mã đặt phòng ${paymentData.bookingId} thành công.`,
        type: 'payment',
        data: {
            booking_id: paymentData.bookingId,
            amount: paymentData.amount,
            method: paymentData.method,
            is_deposit: paymentData.isDeposit,
        },
    });
};

/**
 * Thông báo khi booking được xác nhận (từ admin)
 */
export const notifyBookingConfirmed = async (bookingData: {
    bookingId: string | number;
    roomName: string;
}) => {
    return addNotification({
        title: 'Đặt phòng được xác nhận',
        body: `Đặt phòng ${bookingData.roomName} (${bookingData.bookingId}) đã được xác nhận.`,
        type: 'booking',
        data: {
            booking_id: bookingData.bookingId,
            room_name: bookingData.roomName,
        },
    });
};

/**
 * Thông báo nhắc nhở check-in
 */
export const notifyCheckInReminder = async (bookingData: {
    bookingId: string | number;
    roomName: string;
    checkInDate: string;
}) => {
    return addNotification({
        title: 'Nhắc nhở check-in',
        body: `Hôm nay là ngày check-in phòng ${bookingData.roomName}. Mã đặt phòng: ${bookingData.bookingId}`,
        type: 'booking',
        data: {
            booking_id: bookingData.bookingId,
            room_name: bookingData.roomName,
            check_in: bookingData.checkInDate,
        },
    });
};

// =============================================================
// DEFAULT EXPORT
// =============================================================

export default {
    initNotificationService,
    getNotifications,
    getUnreadCount,
    subscribeNotifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    notifyBookingSuccess,
    notifyPaymentSuccess,
    notifyBookingConfirmed,
    notifyCheckInReminder,
};
