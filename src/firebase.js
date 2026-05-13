// Firebase configuration - Khởi tạo Firebase cho React Native
// Lưu ý: Messaging đã bị remove, chỉ còn dùng Firebase Auth hoặc other services
import { initializeApp, getApps } from '@react-native-firebase/app';

// Cấu hình Firebase từ google-services.json (tự động đọc)
const firebaseConfig = {
  apiKey: "AIzaSyCCrpr14Mv-fW4sKG5il9WYDsTq9_4kDu0",
  authDomain: "homestaymb.firebaseapp.com",
  projectId: "homestaymb",
  storageBucket: "homestaymb.firebasestorage.app",
  messagingSenderId: "180074564282",
  appId: "1:180074564282:android:64945722b2df30534d1083"
};

// Khởi tạo Firebase chỉ khi chưa có app nào
if (getApps().length === 0) {
  initializeApp(firebaseConfig);
}

// Export rỗng - không còn dùng messaging
export {};
