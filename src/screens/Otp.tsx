import React, { useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    SafeAreaView,
    ScrollView
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../utils/Api';
import NameScreen from '../NameScreen';

const Otp = ({ navigation, route }: any) => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const email = route?.params?.email;

    const [payload, setPayload] = useState({
        email: email,
        otp: ''
    });
    

    const setDuLieu = (key: string, text: string) => {
        setPayload((value) => ({
            ...value,
            [key]: text,
        }));
    };

    // const setEmailToPayLoad = async () => {
    //     const user = await AsyncStorage.getItem('user');
    //     setDuLieu('email', user.email);
    // }

    // useEffect( () => {
    //     setEmailToPayLoad();
    // });

    const toastrConfig = (type: string, text: string) => {
        Toast.show({
            type: type,
            text1: text,
        });
    };

    const sendOTP = async () => {
        api.post('/nguoi-dung/otp', payload)
           .then( async (res) => {
                if(res.data.status) {
                    toastrConfig('success', res.data.message);
                    await AsyncStorage.setItem('token', res.data.token);
                    await AsyncStorage.setItem('user', JSON.stringify(res.data.user));
                    navigation.replace(NameScreen.Master);
                } else {
                    toastrConfig('error', res.data.message);
                }
           })
        
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title}>Code OTP</Text>
                    <Text style={styles.subtitle}>Nhập Mã OTP được gửi về gmail của bạn</Text>
                </View>
                <ScrollView>
                    <View style={styles.inputContainer}>
                        <View style={[styles.passwordContainer]}>
                            <TextInput
                                style={[styles.input, styles.passwordInput]}
                                placeholder="Nhập mã OTP"
                                placeholderTextColor="#666"
                                value={payload.otp}
                                onChangeText={(text) => setDuLieu('otp', text)}
                            />
                        </View>
                    </View>
                </ScrollView>

                <TouchableOpacity style={styles.button} onPress={sendOTP}>
                    <Text style={styles.buttonText}>Send OTP</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1A1A',
    },
    content: {
        flex: 1,
        padding: 24,
        paddingTop: 60,
        justifyContent: 'center',
        alignContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
    },
    inputContainer: {
        marginBottom: 32,
    },
    input: {
        backgroundColor: '#2A2A2A',
        borderRadius: 8,
        padding: 16,
        color: '#fff',
        marginBottom: 16,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 8,
        marginBottom: 16,
    },
    passwordInput: {
        flex: 1,
        marginBottom: 0,
    },
    eyeIcon: {
        padding: 16,
    },
    button: {
        backgroundColor: '#1E90FF',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        marginBottom: 24,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 32,
    },
    footerText: {
        color: '#666',
    },
    signinText: {
        color: '#1E90FF',
    },
    socialContainer: {
        alignItems: 'center',
    },
    orText: {
        color: '#666',
        marginBottom: 16,
    },
    socialButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    socialButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 8,
    },
});

export default Otp;