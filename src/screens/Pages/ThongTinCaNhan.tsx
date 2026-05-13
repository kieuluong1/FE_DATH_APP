import { StyleSheet, Text, TextInput, TouchableOpacity, View, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import Color from "../../Color";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../../utils/Api";
import Toast from "react-native-toast-message";
import Icon from "react-native-vector-icons/Ionicons";

interface ProfileProps {
    ho_ten: string;
    email: string;
    anh_dai_dien: string;
    dia_chi: string;
    so_dien_thoai: string;
    can_cuoc_cong_dan: string;
}

const ThongTinCaNhan = ({ navigation }: any) => {
    const [dataProfie, setDataProfile] = useState<ProfileProps>({
            ho_ten: '',
            email: '',
            anh_dai_dien: '',
            dia_chi: '',
            so_dien_thoai: '',
            can_cuoc_cong_dan: '',
    });
    const [isLoading, setIsLoading] = useState(false);

    const getDataprofile = async () => {
        const user = await AsyncStorage.getItem('user');
        if (user) {
            const userData = JSON.parse(user);
            setDataProfile(userData);
        }  
    }

    const updateProfile = async () => {
        setIsLoading(true);
        await api.post('nguoi-dung/update', dataProfie)
                 .then((res) => {
                    if(res.data.status) {
                        AsyncStorage.setItem('user', JSON.stringify(dataProfie));
                        Toast.show({
                            type: 'success',
                            text1: 'Thành công',
                            text2: res.data.message,
                        });
                    } else {
                        Toast.show({
                            type: 'error',
                            text1: 'Thất bại',
                            text2: res.data.message,
                        });
                    }
                 })
                 .catch((error) => {
                    console.log(error);
                    Toast.show({
                        type: 'error',
                        text1: 'Lỗi',
                        text2: 'Có lỗi xảy ra, vui lòng thử lại sau.',
                    });
                 })
                 .finally(() => {
                    setIsLoading(false);
                 });
    }

    const setDuLieu = (key: string, text: string) => {
        setDataProfile((value) => ({
            ...value,
            [key]: text,
        }));
    };

    useEffect(() => {
        getDataprofile();
    }, []);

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
                <Text style={styles.headerTitle}>Thông Tin Cá Nhân</Text>
                <View style={styles.headerRight} />
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <ScrollView 
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarContainer}>
                            {dataProfie.anh_dai_dien ? (
                                <View style={styles.avatarPlaceholder}>
                                    <Icon name="person" size={40} color="#94a3b8" />
                                </View>
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <Icon name="person" size={40} color="#94a3b8" />
                                </View>
                            )}
                        </View>
                        <Text style={styles.avatarHint}>Nhấn để thay đổi ảnh đại diện</Text>
                    </View>

                    {/* Form Card */}
                    <View style={styles.formCard}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Họ Và Tên</Text>
                            <TextInput 
                                style={styles.textInput} 
                                placeholder="Nhập Họ Và Tên" 
                                placeholderTextColor="#94a3b8"
                                value={dataProfie.ho_ten} 
                                onChangeText={(text) => setDuLieu('ho_ten', text)}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email</Text>
                            <TextInput 
                                style={[styles.textInput, styles.inputDisabled]} 
                                placeholder="Nhập Email" 
                                placeholderTextColor="#94a3b8"
                                value={dataProfie.email} 
                                editable={false}
                                selectTextOnFocus={false}
                            />
                            <Text style={styles.inputHint}>Email không thể thay đổi</Text>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Số Điện Thoại</Text>
                            <TextInput 
                                style={styles.textInput} 
                                placeholder="Nhập Số Điện Thoại" 
                                placeholderTextColor="#94a3b8"
                                keyboardType={'phone-pad'} 
                                value={dataProfie.so_dien_thoai} 
                                onChangeText={(text) => setDuLieu('so_dien_thoai', text)}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Căn Cước Công Dân</Text>
                            <TextInput 
                                style={styles.textInput} 
                                placeholder="Nhập Căn Cước Công Dân" 
                                placeholderTextColor="#94a3b8"
                                value={dataProfie.can_cuoc_cong_dan} 
                                onChangeText={(text) => setDuLieu('can_cuoc_cong_dan', text)}
                            />
                        </View>
                    </View>

                    {/* Info Card */}
                    <View style={styles.infoCard}>
                        <Icon name="shield-checkmark-outline" size={24} color="#16a34a" />
                        <View style={styles.infoContent}>
                            <Text style={styles.infoTitle}>Bảo mật thông tin</Text>
                            <Text style={styles.infoText}>
                                Thông tin cá nhân của bạn được bảo mật và chỉ sử dụng cho mục đích đặt phòng.
                            </Text>
                        </View>
                    </View>
                </ScrollView>

                {/* Bottom Button */}
                <View style={styles.bottomBar}>
                    <TouchableOpacity 
                        style={[styles.updateButton, isLoading && styles.buttonLoading]}
                        onPress={() => updateProfile()}
                        disabled={isLoading}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.updateButtonText}>
                            {isLoading ? 'Đang cập nhật...' : 'Cập Nhật Thông Tin'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
    keyboardView: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100,
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        overflow: 'hidden',
        borderWidth: 3,
        borderColor: '#e2e8f0',
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarHint: {
        marginTop: 12,
        fontSize: 13,
        color: '#64748b',
    },
    formCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: '#1e293b',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    inputDisabled: {
        backgroundColor: '#f1f5f9',
        color: '#94a3b8',
    },
    inputHint: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 4,
        fontStyle: 'italic',
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: '#f0fdf4',
        borderRadius: 12,
        padding: 16,
        alignItems: 'flex-start',
        gap: 12,
    },
    infoContent: {
        flex: 1,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#166534',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 13,
        color: '#15803d',
        lineHeight: 18,
    },
    bottomBar: {
        padding: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    updateButton: {
        backgroundColor: '#2563eb',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonLoading: {
        opacity: 0.7,
    },
    updateButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
});

export default ThongTinCaNhan;
