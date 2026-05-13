import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Switch, SafeAreaView, KeyboardAvoidingView, Platform } from "react-native";
import Color from "../../Color";
import Icon from 'react-native-vector-icons/Ionicons';
import { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../../utils/Api";
import NameScreen from "../../NameScreen";
import Toast from "react-native-toast-message";

const Setting = ({ navigation }: any) => {
    const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isVietnamese, setIsVietnamese] = useState(true);
    const [profile, setProfile] = useState<any>({});
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [formProfile, setFormProfile] = useState({
        ho_ten: "",
        so_dien_thoai: "",
        dia_chi: "",
        anh_dai_dien: "",
    });
    const [passwordForm, setPasswordForm] = useState({
        mat_khau_cu: "",
        mat_khau_moi: "",
    });

    const text = useMemo(() => {
        if (isVietnamese) {
            return {
                account: "Tài khoản",
                profile: "Thông tin cá nhân",
                changePassword: "Đổi mật khẩu",
                general: "Cài đặt chung",
                notification: "Thông báo",
                darkMode: "Chế độ tối",
                language: "Ngôn ngữ",
                about: "Về chúng tôi",
                support: "Trợ giúp & hỗ trợ",
                logout: "Đăng xuất",
                save: "Lưu",
                cancel: "Hủy",
                updateProfile: "Cập nhật thông tin",
                updatePassword: "Cập nhật mật khẩu",
                fullName: "Họ tên",
                phone: "Số điện thoại",
                address: "Địa chỉ",
                avatar: "Avatar URL",
                oldPass: "Mật khẩu cũ",
                newPass: "Mật khẩu mới",
                aboutContent: "KL HomeStay là nền tảng đặt phòng homestay hiện đại, tập trung vào trải nghiệm nhanh, minh bạch giá và hỗ trợ khách hàng 24/7. Chúng tôi mong muốn kết nối du khách với những không gian lưu trú chất lượng, ấm cúng và giàu bản sắc địa phương.",
            };
        }
        return {
            account: "Account",
            profile: "Personal information",
            changePassword: "Change password",
            general: "General settings",
            notification: "Notifications",
            darkMode: "Dark mode",
            language: "Language",
            about: "About us",
            support: "Help & support",
            logout: "Logout",
            save: "Save",
            cancel: "Cancel",
            updateProfile: "Update profile",
            updatePassword: "Update password",
            fullName: "Full name",
            phone: "Phone number",
            address: "Address",
            avatar: "Avatar URL",
            oldPass: "Old password",
            newPass: "New password",
            aboutContent: "KL HomeStay is a modern homestay booking platform focused on fast experiences, transparent pricing, and 24/7 customer support.",
        };
    }, [isVietnamese]);

    const loadProfile = async () => {
        try {
            const response = await api.get('check-token');
            if (response.data.status) {
                const user = response.data.user || {};
                setProfile(user);
                setFormProfile({
                    ho_ten: user.ho_ten || "",
                    so_dien_thoai: user.so_dien_thoai || "",
                    dia_chi: user.dia_chi || "",
                    anh_dai_dien: user.anh_dai_dien || "",
                });
                await AsyncStorage.setItem('user', JSON.stringify(user));
            }
        } catch (error) {
            // no-op
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const handleLogout = async () => {
        Alert.alert(
            "Đăng xuất",
            "Bạn có chắc chắn muốn đăng xuất?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Đăng xuất",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await api.post('nguoi-dung/dang-xuat');
                            await AsyncStorage.removeItem('token');
                            await AsyncStorage.removeItem('user');
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'Login' }],
                            });
                        } catch (error) {
                            console.error('Error logging out:', error);
                        }
                    }
                }
            ]
        );
    };

    const handleUpdateProfile = async () => {
        try {
            const response = await api.post('nguoi-dung/update', formProfile);
            if (response.data.status) {
                Toast.show({
                    type: 'success',
                    text1: 'Thành công',
                    text2: response.data.message,
                });
                setShowProfileModal(false);
                if (response.data.user) {
                    await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
                    setProfile(response.data.user);
                }
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Thất bại',
                    text2: response.data.message || "Cập nhật thất bại",
                });
            }
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: "Không thể cập nhật thông tin",
            });
        }
    };

    const handleChangePassword = async () => {
        if (!passwordForm.mat_khau_cu || !passwordForm.mat_khau_moi) {
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: 'Vui lòng nhập đầy đủ mật khẩu cũ và mới',
            });
            return;
        }
        if (passwordForm.mat_khau_moi.length < 6) {
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: 'Mật khẩu mới phải có ít nhất 6 ký tự',
            });
            return;
        }
        if (passwordForm.mat_khau_cu === passwordForm.mat_khau_moi) {
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: 'Mật khẩu mới phải khác mật khẩu cũ',
            });
            return;
        }

        try {
            const response = await api.post('nguoi-dung/doi-mat-khau', passwordForm);
            if (response.data.status) {
                Toast.show({
                    type: 'success',
                    text1: 'Thành công',
                    text2: response.data.message,
                });
                setPasswordForm({ mat_khau_cu: "", mat_khau_moi: "" });
                setShowPasswordModal(false);
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Thất bại',
                    text2: response.data.message || "Không thể đổi mật khẩu",
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Lỗi',
                text2: error?.response?.data?.message || "Không thể đổi mật khẩu",
            });
        }
    };

    const SettingItem = ({ icon, title, subtitle, onPress, isSwitch = false, value, showChevron = true }: any) => (
        <TouchableOpacity 
            style={styles.settingItem}
            onPress={onPress}
            disabled={isSwitch}
            activeOpacity={0.7}
        >
            <View style={styles.settingItemLeft}>
                <View style={styles.iconWrapper}>
                    <Icon name={icon} size={22} color="#2563eb" />
                </View>
                <View style={styles.settingTextWrapper}>
                    <Text style={styles.settingItemText}>{title}</Text>
                    {subtitle && <Text style={styles.settingItemSubtitle}>{subtitle}</Text>}
                </View>
            </View>
            {isSwitch ? (
                <Switch
                    value={value}
                    onValueChange={onPress}
                    trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
                    thumbColor={value ? "#2563eb" : "#f4f3f4"}
                />
            ) : showChevron ? (
                <Icon name="chevron-forward" size={20} color="#94a3b8" />
            ) : null}
        </TouchableOpacity>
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
                <Text style={styles.headerTitle}>Cài Đặt</Text>
                <View style={styles.headerRight} />
            </View>

            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Account Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Tài khoản</Text>
                    <View style={styles.card}>
                        <SettingItem
                            icon="person-circle-outline"
                            title={text.profile}
                            subtitle="Cập nhật thông tin cá nhân"
                            onPress={() => setShowProfileModal(true)}
                            showChevron={true}
                        />
                        <View style={styles.divider} />
                        <SettingItem
                            icon="key-outline"
                            title={text.changePassword}
                            subtitle="Đổi mật khẩu đăng nhập"
                            onPress={() => setShowPasswordModal(true)}
                            showChevron={true}
                        />
                    </View>
                </View>

                {/* General Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{text.general}</Text>
                    <View style={styles.card}>
                        <SettingItem
                            icon="notifications-outline"
                            title={text.notification}
                            onPress={() => setIsNotificationEnabled(!isNotificationEnabled)}
                            isSwitch={true}
                            value={isNotificationEnabled}
                        />
                        <View style={styles.divider} />
                        <SettingItem
                            icon="moon-outline"
                            title={text.darkMode}
                            onPress={() => setIsDarkMode(!isDarkMode)}
                            isSwitch={true}
                            value={isDarkMode}
                        />
                        <View style={styles.divider} />
                        <SettingItem
                            icon="language-outline"
                            title={text.language}
                            subtitle={isVietnamese ? "Tiếng Việt" : "English"}
                            onPress={() => setIsVietnamese(!isVietnamese)}
                            showChevron={false}
                        />
                    </View>
                </View>

                {/* Other Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Khác</Text>
                    <View style={styles.card}>
                        <SettingItem
                            icon="information-circle-outline"
                            title={text.about}
                            onPress={() => Alert.alert(text.about, text.aboutContent)}
                        />
                        <View style={styles.divider} />
                        <SettingItem
                            icon="help-circle-outline"
                            title={text.support}
                            subtitle="support@klhomestay.vn"
                            onPress={() => Alert.alert(text.support, "Email: support@klhomestay.vn\nHotline: 0339023009")}
                        />
                    </View>
                </View>

                {/* Logout Button */}
                <TouchableOpacity 
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.8}
                >
                    <Icon name="log-out-outline" size={22} color="#dc2626" />
                    <Text style={styles.logoutText}>{text.logout}</Text>
                </TouchableOpacity>

                {/* App Version */}
                <Text style={styles.versionText}>DZ HomeStay v1.0.0</Text>
            </ScrollView>

            {/* Profile Modal */}
            <Modal visible={showProfileModal} transparent animationType="slide">
                <KeyboardAvoidingView 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalCard}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{text.updateProfile}</Text>
                            <TouchableOpacity 
                                style={styles.modalCloseBtn}
                                onPress={() => setShowProfileModal(false)}
                            >
                                <Icon name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>
                        
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{text.fullName}</Text>
                                <TextInput 
                                    style={styles.modalInput} 
                                    placeholder={text.fullName}
                                    placeholderTextColor="#94a3b8"
                                    value={formProfile.ho_ten} 
                                    onChangeText={(v) => setFormProfile((p) => ({ ...p, ho_ten: v }))} 
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{text.phone}</Text>
                                <TextInput 
                                    style={styles.modalInput} 
                                    placeholder={text.phone}
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="phone-pad"
                                    value={formProfile.so_dien_thoai} 
                                    onChangeText={(v) => setFormProfile((p) => ({ ...p, so_dien_thoai: v }))} 
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>{text.address}</Text>
                                <TextInput 
                                    style={styles.modalInput} 
                                    placeholder={text.address}
                                    placeholderTextColor="#94a3b8"
                                    value={formProfile.dia_chi} 
                                    onChangeText={(v) => setFormProfile((p) => ({ ...p, dia_chi: v }))} 
                                />
                            </View>
                        </ScrollView>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={styles.btnCancel} 
                                onPress={() => setShowProfileModal(false)}
                            >
                                <Text style={styles.btnCancelText}>{text.cancel}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.btnSave} 
                                onPress={handleUpdateProfile}
                            >
                                <Text style={styles.btnSaveText}>{text.save}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* Password Modal */}
            <Modal visible={showPasswordModal} transparent animationType="slide">
                <KeyboardAvoidingView 
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalCard}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{text.updatePassword}</Text>
                            <TouchableOpacity 
                                style={styles.modalCloseBtn}
                                onPress={() => setShowPasswordModal(false)}
                            >
                                <Icon name="close" size={24} color="#64748b" />
                            </TouchableOpacity>
                        </View>
                        
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>{text.oldPass}</Text>
                            <TextInput 
                                secureTextEntry 
                                style={styles.modalInput} 
                                placeholder={text.oldPass}
                                placeholderTextColor="#94a3b8"
                                value={passwordForm.mat_khau_cu} 
                                onChangeText={(v) => setPasswordForm((p) => ({ ...p, mat_khau_cu: v }))} 
                            />
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>{text.newPass}</Text>
                            <TextInput 
                                secureTextEntry 
                                style={styles.modalInput} 
                                placeholder={text.newPass}
                                placeholderTextColor="#94a3b8"
                                value={passwordForm.mat_khau_moi} 
                                onChangeText={(v) => setPasswordForm((p) => ({ ...p, mat_khau_moi: v }))} 
                            />
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={styles.btnCancel} 
                                onPress={() => setShowPasswordModal(false)}
                            >
                                <Text style={styles.btnCancelText}>{text.cancel}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.btnSave} 
                                onPress={handleChangePassword}
                            >
                                <Text style={styles.btnSaveText}>{text.save}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 40,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
        marginBottom: 10,
        marginLeft: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    settingItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#eff6ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    settingTextWrapper: {
        flex: 1,
        marginLeft: 12,
    },
    settingItemText: {
        fontSize: 15,
        fontWeight: '500',
        color: '#1e293b',
    },
    settingItemSubtitle: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
        marginLeft: 68,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fef2f2',
        borderRadius: 12,
        paddingVertical: 14,
        marginTop: 8,
        gap: 8,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#dc2626',
    },
    versionText: {
        textAlign: 'center',
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 24,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "flex-end",
    },
    modalCard: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
    },
    modalCloseBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    modalInput: {
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: '#1e293b',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    modalButtons: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 12,
        marginTop: 8,
    },
    btnCancel: {
        backgroundColor: "#f1f5f9",
        borderRadius: 12,
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    btnCancelText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    btnSave: {
        backgroundColor: "#2563eb",
        borderRadius: 12,
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    btnSaveText: {
        fontSize: 14,
        fontWeight: '600',
        color: "#fff",
    },
});

export default Setting;