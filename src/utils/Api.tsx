import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Alert } from "react-native";
// import { notify } from "./notification";

// const API_URL = "http://192.168.1.13:8000/api";
// const API_URL = "http://172.16.96.229:8000/api";

// TODO: Thay đổi IP này thành IP máy của bạn
// Cách tìm IP: chạy lệnh 'ipconfig' trong CMD, tìm IPv4 Address
const API_URL = "http:///192.168.160.1:8000/api";
const BASE_URL = "http:///192.168.160.1:8000";

// Helper: Xử lý đường dẫn ảnh
export const getImageUrl = (path: string | null | undefined): string => {
    if (!path) return 'https://placehold.co/200x200/1e293b/475569?text=No+Img';
    // Nếu đã là URL đầy đủ, trả về nguyên
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    // Nếu là đường dẫn /storage/... thì thêm BASE_URL
    if (path.startsWith('/storage/')) return BASE_URL + path;
    // Các trường hợp khác, thử thêm BASE_URL
    return BASE_URL + '/' + path.replace(/^\//, '');
};

// var is_auth_alert_shown = false;

const apiClient = axios.create({
    baseURL: API_URL,
    timeout: 5000, // 5 giây timeout
});

apiClient.defaults.headers.common['Accept'] = 'application/json';
apiClient.defaults.headers.common['Content-Type'] = 'application/json';

apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    }
);

// apiClient.interceptors.response.use(
//     (response) => {
//         return response;
//     },
//     async (error) => {
//         // const navigation = require('../navigation/RootNavigation').default;
//         var check_error = error.response;
//         const status = check_error ? error.response.status : 500;
//         if (status == 401 && is_auth_alert_shown == false) {
//             is_auth_alert_shown = true;
//             notify({
//                 type: "auth",
//                 message: check_error.data.message ? check_error.data.message : "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."
//             })
//             await AsyncStorage.removeItem('token');
//         }
//         setTimeout(() => {
//             is_auth_alert_shown = false;
//         }, 3000);
//         return Promise.reject(error.response);
//     }
// );

export default apiClient;