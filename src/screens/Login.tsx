import React, { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { GoogleSignin, GoogleSigninButton } from '@react-native-google-signin/google-signin';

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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import api from '../utils/Api';
import Color from '../Color';

type RootStackParamList = {
    Login: undefined;
    Home: undefined;
    Register: undefined;
    Onboarding: undefined;
    MainApp: undefined;
    Otp: undefined;
};

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

const LoginScreen = ({ navigation }: Props) => {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        GoogleSignin.configure({
            webClientId: "180074564282-65h73vnhpp2sm9u1viv8vcjtldnbog41.apps.googleusercontent.com",
        })
    }, [])

    const toastrConfig = (type: string, text: string) => {
        Toast.show({
            type: type,
            text1: text,
        });
    };

    const handleLogin = () => {
        if (!email.trim()) {
            toastrConfig('error', 'Vui lòng nhập email');
            return;
        }
        if (!password.trim()) {
            toastrConfig('error', 'Vui lòng nhập mật khẩu');
            return;
        }

        setIsLoading(true);
        var payload = {
            email: email,
            password: password,
        };

        api.post('nguoi-dung/dang-nhap', payload)
            .then(async (res) => {
                if (res.data.status) {
                    toastrConfig('success', res.data.message);
                    navigation.navigate('Otp', { email: payload.email });
                } else {
                    toastrConfig('error', res.data.message);
                }
            })
            .catch((err) => {
                console.log(err.response);
                toastrConfig('error', 'Đăng nhập thất bại. Vui lòng thử lại!');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const googleLogin = async () => {
        try {
            await GoogleSignin.hasPlayServices();
            const userInfo = await GoogleSignin.signIn();
            var payload = {
                email: userInfo.data.user.email,
                password: userInfo.data.user.id,
                ho_ten: userInfo.data.user.name,
                anh_dai_dien: userInfo.data.user.photo,
            }

            api.post('nguoi-dung/dang-nhap-google', payload)
                .then(async (res) => {
                    if (res.data.status) {
                        toastrConfig('success', res.data.message);
                        navigation.navigate('Otp', { email: payload.email });
                    } else {
                        toastrConfig('error', res.data.message);
                    }
                })
        } catch (error: any) {
            console.log(error.response);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={Color.tabBar} />

            {/* Hero Header */}
            <View style={styles.heroSection}>
                <View style={styles.heroContent}>
                    <View style={styles.logoContainer}>
                        <Icon name="home" size={40} color="#fff" />
                    </View>
                    <Text style={styles.heroTitle}>Homestay</Text>
                    <Text style={styles.heroSubtitle}>Chào mừng bạn quay trở lại!</Text>
                </View>
                <View style={styles.heroDecor}>
                    <Icon name="bed-outline" size={120} color="rgba(255,255,255,0.1)" />
                </View>
            </View>

            {/* Form Section */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.formSection}
            >
                <ScrollView
                    contentContainerStyle={styles.formContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.welcomeText}>Đăng nhập</Text>
                    <Text style={styles.welcomeSub}>Nhập thông tin tài khoản của bạn</Text>

                    {/* Email Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <View style={styles.inputContainer}>
                            <Icon name="mail-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập email của bạn"
                                placeholderTextColor="#94a3b8"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>
                    </View>

                    {/* Password Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Mật khẩu</Text>
                        <View style={styles.inputContainer}>
                            <Icon name="lock-closed-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập mật khẩu"
                                placeholderTextColor="#94a3b8"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                                <Icon
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color="#94a3b8"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Forgot Password */}
                    <TouchableOpacity style={styles.forgotButton}>
                        <Text style={styles.forgotText}>Quên mật khẩu?</Text>
                    </TouchableOpacity>

                    {/* Login Button */}
                    <TouchableOpacity
                        style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <Text style={styles.loginButtonText}>Đăng nhập</Text>
                                <Icon name="arrow-forward" size={20} color="#fff" />
                            </>
                        )}
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>hoặc</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Social Login */}
                    <View style={styles.socialContainer}>
                        <TouchableOpacity style={styles.socialButton} onPress={googleLogin}>
                            <Icon name="logo-google" size={22} color="#ea4335" />
                            <Text style={styles.socialText}>Google</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialButton}>
                            <Icon name="logo-facebook" size={22} color="#1877f2" />
                            <Text style={styles.socialText}>Facebook</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialButton}>
                            <Icon name="logo-apple" size={22} color="#000" />
                            <Text style={styles.socialText}>Apple</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>Chưa có tài khoản? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                    <Text style={styles.footerLink}>Đăng ký ngay</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f1f5f9',
    },

    // Hero Section
    heroSection: {
        backgroundColor: Color.tabBar,
        paddingTop: 50,
        paddingBottom: 40,
        paddingHorizontal: 24,
        position: 'relative',
        overflow: 'hidden',
    },
    heroContent: {
        zIndex: 1,
    },
    logoContainer: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    heroTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: 0.5,
    },
    heroSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    heroDecor: {
        position: 'absolute',
        right: -20,
        bottom: -20,
    },

    // Form Section
    formSection: {
        flex: 1,
        marginTop: -20,
    },
    formContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 20,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 4,
    },
    welcomeSub: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 24,
    },

    // Input
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        paddingHorizontal: 14,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#0f172a',
        paddingVertical: 14,
    },
    eyeButton: {
        padding: 8,
    },

    // Forgot
    forgotButton: {
        alignSelf: 'flex-end',
        marginBottom: 20,
    },
    forgotText: {
        fontSize: 14,
        color: Color.primary,
        fontWeight: '600',
    },

    // Login Button
    loginButton: {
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
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },

    // Divider
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e2e8f0',
    },
    dividerText: {
        fontSize: 13,
        color: '#94a3b8',
        marginHorizontal: 16,
    },

    // Social
    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 20,
        gap: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    socialText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },

    // Footer
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    footerText: {
        fontSize: 14,
        color: '#64748b',
    },
    footerLink: {
        fontSize: 14,
        color: Color.primary,
        fontWeight: '600',
    },
});

export default LoginScreen;
