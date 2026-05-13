import api from './Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const ADMIN_API = 'http:///192.168.1.13:8000/api/admin';
// const ADMIN_API = 'http://172.16.96.229:8000/api/admin';
// Lấy token admin từ storage
const getAdminToken = async () => {
    return await AsyncStorage.getItem('admin_token');
};

const AdminApi = {
    // Đăng nhập admin
    login: async (email: string, password: string) => {
        const res = await api.post('/admin/dang-nhap', { email, password });
        if (res.data.status && res.data.token) {
            await AsyncStorage.setItem('admin_token', res.data.token);
            await AsyncStorage.setItem('admin_info', JSON.stringify(res.data.admin));
        }
        return res.data;
    },

    // Đăng xuất admin
    logout: async () => {
        try {
            const token = await getAdminToken();
            if (token) {
                await api.post('/admin/dang-xuat', {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
        } catch (e) {
            console.log('Logout error:', e);
        }
        await AsyncStorage.removeItem('admin_token');
        await AsyncStorage.removeItem('admin_info');
    },

    // Kiểm tra đã đăng nhập chưa
    isLoggedIn: async () => {
        const token = await getAdminToken();
        return !!token;
    },

    // Lấy thông tin admin
    getAdminInfo: async () => {
        const info = await AsyncStorage.getItem('admin_info');
        return info ? JSON.parse(info) : null;
    },

    // Headers có token
    getHeaders: async () => {
        const token = await getAdminToken();
        return {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
                'Content-Type': 'application/json',
            }
        };
    },

    // ========== BOOKINGS ==========

    getBookings: async (status: string = '') => {
        const headers = await AdminApi.getHeaders();
        const url = status ? `${ADMIN_API}/danh-sach-dat-phong?status=${status}` : `${ADMIN_API}/danh-sach-dat-phong`;
        const res = await axios.get(url, headers);
        return res.data;
    },

    updateBookingStatus: async (id: number, trangThai: string) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/cap-nhat-trang-thai-dat-phong/${id}`, { trang_thai: trangThai }, headers);
        return res.data;
    },

    deleteBooking: async (id: number) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/xoa-dat-phong/${id}`, {}, headers);
        return res.data;
    },

    // ========== REVIEWS ==========

    getReviews: async (rating: string = '') => {
        const headers = await AdminApi.getHeaders();
        const url = rating ? `${ADMIN_API}/danh-sach-danh-gia?rating=${rating}` : `${ADMIN_API}/danh-sach-danh-gia`;
        const res = await axios.get(url, headers);
        return res.data;
    },

    deleteReview: async (id: number) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/xoa-danh-gia/${id}`, {}, headers);
        return res.data;
    },

    // ========== USERS ==========

    getUsers: async (keyword: string = '') => {
        const headers = await AdminApi.getHeaders();
        const url = keyword ? `${ADMIN_API}/danh-sach-nguoi-dung?q=${encodeURIComponent(keyword)}` : `${ADMIN_API}/danh-sach-nguoi-dung`;
        const res = await axios.get(url, headers);
        return res.data;
    },

    updateUserRole: async (id: number, isAdmin: number) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/cap-nhat-role-nguoi-dung/${id}`, { is_admin: isAdmin }, headers);
        return res.data;
    },

    lockUser: async (id: number) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/khoa-nguoi-dung/${id}`, {}, headers);
        return res.data;
    },

    unlockUser: async (id: number) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/mo-khoa-nguoi-dung/${id}`, {}, headers);
        return res.data;
    },

    deleteUser: async (id: number) => {
        const headers = await AdminApi.getHeaders();
        const res = await axios.post(`${ADMIN_API}/xoa-nguoi-dung/${id}`, {}, headers);
        return res.data;
    },
};

export default AdminApi;
