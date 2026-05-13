import React, { useState, useCallback } from 'react';
import Toast from 'react-native-toast-message';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    SafeAreaView,
    ScrollView,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../utils/Api';
import Color from '../Color';

const RegisterScreen = ({ navigation }: any) => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // State form
    const [hoTen, setHoTen] = useState('');
    const [email, setEmail] = useState('');
    const [matKhau, setMatKhau] = useState('');
    const [xacNhanMatKhau, setXacNhanMatKhau] = useState('');
    const [soDienThoai, setSoDienThoai] = useState('');
    const [canCuocCongDan, setCanCuocCongDan] = useState('');

    // State errors
    const [errors, setErrors] = useState({
        hoTen: '',
        email: '',
        matKhau: '',
        xacNhanMatKhau: '',
        soDienThoai: '',
        canCuocCongDan: '',
    });

    const showToast = useCallback((type: string, text: string) => {
        Toast.show({ type: type, text1: text });
    }, []);

    const validateForm = useCallback(() => {
        let isValid = true;
        const newErrors = {
            hoTen: '',
            email: '',
            matKhau: '',
            xacNhanMatKhau: '',
            soDienThoai: '',
            canCuocCongDan: '',
        };

        if (!hoTen.trim()) {
            newErrors.hoTen = 'Vui lòng nhập họ tên';
            isValid = false;
        } else if (hoTen.trim().length < 2) {
            newErrors.hoTen = 'Họ tên phải có ít nhất 2 ký tự';
            isValid = false;
        }

        if (!email.trim()) {
            newErrors.email = 'Vui lòng nhập email';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email không đúng định dạng';
            isValid = false;
        }

        if (!matKhau.trim()) {
            newErrors.matKhau = 'Vui lòng nhập mật khẩu';
            isValid = false;
        } else if (matKhau.length < 6) {
            newErrors.matKhau = 'Mật khẩu phải có ít nhất 6 ký tự';
            isValid = false;
        }

        if (!xacNhanMatKhau.trim()) {
            newErrors.xacNhanMatKhau = 'Vui lòng nhập xác nhận mật khẩu';
            isValid = false;
        } else if (matKhau !== xacNhanMatKhau) {
            newErrors.xacNhanMatKhau = 'Mật khẩu xác nhận không khớp';
            isValid = false;
        }

        if (!soDienThoai.trim()) {
            newErrors.soDienThoai = 'Vui lòng nhập số điện thoại';
            isValid = false;
        } else if (!/^[0-9]{10,11}$/.test(soDienThoai)) {
            newErrors.soDienThoai = 'Số điện thoại phải có 10-11 chữ số';
            isValid = false;
        }

        if (!canCuocCongDan.trim()) {
            newErrors.canCuocCongDan = 'Vui lòng nhập CCCD/CMND';
            isValid = false;
        } else if (!/^[0-9]{9,12}$/.test(canCuocCongDan)) {
            newErrors.canCuocCongDan = 'CCCD/CMND phải có 9-12 chữ số';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    }, [hoTen, email, matKhau, xacNhanMatKhau, soDienThoai, canCuocCongDan]);

    const actionRegister = useCallback(() => {
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        // Payload chuẩn Laravel: password_confirmation thay vì confirmPassword
        const apiPayload = {
            ho_ten: hoTen.trim(),
            email: email.trim().toLowerCase(),
            password: matKhau,
            password_confirmation: xacNhanMatKhau,  // Laravel require this
            so_dien_thoai: soDienThoai.trim(),
            can_cuoc_cong_dan: canCuocCongDan.trim(),
        };

        console.log('=== REGISTER PAYLOAD ===');
        console.log(JSON.stringify(apiPayload, null, 2));

        api.post('nguoi-dung/dang-ky', apiPayload)
            .then((res) => {
                console.log('=== REGISTER RESPONSE ===');
                console.log(JSON.stringify(res.data, null, 2));

                if (res.data.status) {
                    showToast('success', res.data.message);
                    setTimeout(() => {
                        navigation.navigate('Login');
                    }, 1500);
                } else {
                    showToast('error', res.data.message);
                    setIsLoading(false);
                }
            })
            .catch((error) => {
                console.log('=== REGISTER ERROR ===');
                console.log(JSON.stringify(error.response?.data, null, 2));

                if (error.response?.data?.errors) {
                    const err = error.response.data.errors;
                    setErrors({
                        hoTen: err.ho_ten?.[0] || '',
                        email: err.email?.[0] || '',
                        matKhau: err.password?.[0] || '',
                        xacNhanMatKhau: err.password_confirmation?.[0] || '',
                        soDienThoai: err.so_dien_thoai?.[0] || '',
                        canCuocCongDan: err.can_cuoc_cong_dan?.[0] || '',
                    });
                } else {
                    showToast('error', 'Đăng ký thất bại. Vui lòng thử lại!');
                }
                setIsLoading(false);
            });
    }, [hoTen, email, matKhau, xacNhanMatKhau, soDienThoai, canCuocCongDan, validateForm, showToast, navigation]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Color.tabBar} />

            {/* Header */}
            <View style={styles.headerSection}>
                <Text style={styles.headerTitle}>Tạo tài khoản</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Form */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.formSection}
            >
                <ScrollView
                    contentContainerStyle={styles.formContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.welcomeText}>Đăng ký</Text>
                    <Text style={styles.welcomeSub}>Tạo tài khoản để trải nghiệm dịch vụ</Text>

                    {/* Họ và tên */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Họ và tên</Text>
                        <View style={[styles.inputContainer, errors.hoTen && styles.inputError]}>
                            <Icon name="person-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập họ và tên"
                                placeholderTextColor="#94a3b8"
                                value={hoTen}
                                onChangeText={setHoTen}
                            />
                        </View>
                        {errors.hoTen ? <Text style={styles.errorText}>{errors.hoTen}</Text> : null}
                    </View>

                    {/* Email */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <View style={[styles.inputContainer, errors.email && styles.inputError]}>
                            <Icon name="mail-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập email"
                                placeholderTextColor="#94a3b8"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>
                        {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
                    </View>

                    {/* Mật khẩu */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Mật khẩu</Text>
                        <View style={[styles.inputContainer, errors.matKhau && styles.inputError]}>
                            <Icon name="lock-closed-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập mật khẩu (ít nhất 6 ký tự)"
                                placeholderTextColor="#94a3b8"
                                value={matKhau}
                                onChangeText={setMatKhau}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                                <Icon name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#94a3b8" />
                            </TouchableOpacity>
                        </View>
                        {errors.matKhau ? <Text style={styles.errorText}>{errors.matKhau}</Text> : null}
                    </View>

                    {/* Xác nhận mật khẩu */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Xác nhận mật khẩu</Text>
                        <View style={[styles.inputContainer, errors.xacNhanMatKhau && styles.inputError]}>
                            <Icon name="shield-checkmark-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập lại mật khẩu"
                                placeholderTextColor="#94a3b8"
                                value={xacNhanMatKhau}
                                onChangeText={setXacNhanMatKhau}
                                secureTextEntry={!showConfirmPassword}
                            />
                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeButton}>
                                <Icon name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#94a3b8" />
                            </TouchableOpacity>
                        </View>
                        {errors.xacNhanMatKhau ? <Text style={styles.errorText}>{errors.xacNhanMatKhau}</Text> : null}
                    </View>

                    {/* Số điện thoại */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Số điện thoại</Text>
                        <View style={[styles.inputContainer, errors.soDienThoai && styles.inputError]}>
                            <Icon name="call-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập số điện thoại (10-11 số)"
                                placeholderTextColor="#94a3b8"
                                value={soDienThoai}
                                onChangeText={setSoDienThoai}
                                keyboardType="phone-pad"
                                maxLength={11}
                            />
                        </View>
                        {errors.soDienThoai ? <Text style={styles.errorText}>{errors.soDienThoai}</Text> : null}
                    </View>

                    {/* Căn cước công dân */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Căn cước công dân</Text>
                        <View style={[styles.inputContainer, errors.canCuocCongDan && styles.inputError]}>
                            <Icon name="card-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập số CCCD/CMND"
                                placeholderTextColor="#94a3b8"
                                value={canCuocCongDan}
                                onChangeText={setCanCuocCongDan}
                                keyboardType="numeric"
                                maxLength={12}
                            />
                        </View>
                        {errors.canCuocCongDan ? <Text style={styles.errorText}>{errors.canCuocCongDan}</Text> : null}
                    </View>

                    {/* Terms */}
                    <View style={styles.termsContainer}>
                        <Icon name="shield-checkmark" size={16} color={Color.primary} />
                        <Text style={styles.termsText}>
                            Khi đăng ký, bạn đồng ý với{' '}
                            <Text style={styles.termsLink}>Điều khoản sử dụng</Text> và{' '}
                            <Text style={styles.termsLink}>Chính sách bảo mật</Text>
                        </Text>
                    </View>

                    {/* Register Button */}
                    <TouchableOpacity
                        style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
                        onPress={actionRegister}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <Text style={styles.registerButtonText}>Tạo tài khoản</Text>
                                <Icon name="arrow-forward" size={20} color="#fff" />
                            </>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Đã có tài khoản? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.footerLink}>Đăng nhập ngay</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    headerSection: {
        backgroundColor: Color.tabBar,
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
    formSection: { flex: 1, marginTop: -10 },
    formContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 20,
    },
    welcomeText: { fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 4 },
    welcomeSub: { fontSize: 14, color: '#64748b', marginBottom: 24 },
    inputGroup: { marginBottom: 16 },
    inputLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        paddingHorizontal: 14,
    },
    inputError: { borderColor: '#ef4444' },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, fontSize: 15, color: '#0f172a', paddingVertical: 14 },
    eyeButton: { padding: 8 },
    errorText: { fontSize: 12, color: '#ef4444', marginTop: 4, marginLeft: 4 },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        padding: 14,
        marginTop: 8,
        marginBottom: 20,
        gap: 10,
    },
    termsText: { flex: 1, fontSize: 13, color: '#64748b', lineHeight: 20 },
    termsLink: { color: Color.primary, fontWeight: '600' },
    registerButton: {
        backgroundColor: Color.tabBar,
        borderRadius: 12,
        paddingVertical: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        shadowColor: Color.tabBar,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    registerButtonDisabled: { opacity: 0.7 },
    registerButtonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    footerText: { fontSize: 14, color: '#64748b' },
    footerLink: { fontSize: 14, color: Color.primary, fontWeight: '600' },
});

export default RegisterScreen;
