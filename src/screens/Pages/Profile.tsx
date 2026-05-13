import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Alert } from "react-native";
import Color from "../../Color";
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import NameScreen from "../../NameScreen";
import api from "../../utils/Api";
import * as ImagePicker from 'react-native-image-picker';

interface ProfileProps {
    ho_ten: string;
    email: string;
    anh_dai_dien: string;
    dia_chi: string;
    so_dien_thoai: string;
}

const Profile = ({ navigation }: any) => {
    const [dataProfie, setDataProfile] = useState<ProfileProps>({
        ho_ten: '',
        email: '',
        anh_dai_dien: '',
        dia_chi: '',
        so_dien_thoai: '',
    });
    const [isUploading, setIsUploading] = useState(false);

    const getDataprofile = async () => {
        const user = await AsyncStorage.getItem('user');
        if (user) {
            const userData = JSON.parse(user);
            setDataProfile(userData);
        }
    }

    useFocusEffect(
        useCallback(() => {
            getDataprofile();
        }, [])
    );

    const handleLogout = async () => {
        try {
            await api.post('nguoi-dung/dang-xuat');
        } catch (error) {
            // ignore server error and still clear local session
        }
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
        });
    };

    const handleChooseAvatar = () => {
        Alert.alert(
            'Cập nhật avatar',
            'Chọn nguồn ảnh',
            [
                {
                    text: 'Chọn từ thư viện',
                    onPress: () => pickImageFromGallery(),
                },
                {
                    text: 'Chụp ảnh',
                    onPress: () => takePhoto(),
                },
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
            ],
            { cancelable: true }
        );
    };

    const pickImageFromGallery = () => {
        ImagePicker.launchImageLibrary(
            {
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 500,
                maxHeight: 500,
            },
            (response) => {
                handleImageResponse(response);
            }
        );
    };

    const takePhoto = () => {
        ImagePicker.launchCamera(
            {
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 500,
                maxHeight: 500,
            },
            (response) => {
                handleImageResponse(response);
            }
        );
    };

    const handleImageResponse = async (response: any) => {
        if (response.didCancel) {
            return;
        }
        if (response.errorCode) {
            Alert.alert('Lỗi', response.errorMessage || 'Không thể chọn ảnh');
            return;
        }
        if (response.assets && response.assets[0]) {
            const asset = response.assets[0];
            await uploadAvatar(asset.uri, asset.type, asset.fileName);
        }
    };

    const uploadAvatar = async (uri: string, type?: string, fileName?: string) => {
        setIsUploading(true);

        try {
            const userData = await AsyncStorage.getItem('user');
            const token = await AsyncStorage.getItem('token');

            if (!userData) {
                Alert.alert('Lỗi', 'Vui lòng đăng nhập lại');
                return;
            }

            const user = JSON.parse(userData);

            // Create form data
            const formData = new FormData();
            formData.append('anh_dai_dien', {
                uri: uri,
                type: type || 'image/jpeg',
                name: fileName || 'avatar.jpg',
            } as any);

            const res = await api.post('nguoi-dung/cap-nhat-avatar', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (res.data.status) {
                // Update local user data
                const updatedUser = {
                    ...user,
                    anh_dai_dien: res.data.anh_dai_dien || uri,
                };
                await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
                setDataProfile(updatedUser);
                Alert.alert('Thành công', 'Cập nhật avatar thành công!');
            } else {
                Alert.alert('Lỗi', res.data.message || 'Không thể cập nhật avatar');
            }
        } catch (error: any) {
            console.log('Upload avatar error:', error.response?.data || error);
            Alert.alert('Lỗi', 'Không thể cập nhật avatar. Vui lòng thử lại!');
        } finally {
            setIsUploading(false);
        }
    };

    const defaultAvatar = 'https://icons.veryicon.com/png/o/miscellaneous/user-avatar/user-avatar-male-5.png';

    // Xử lý URL avatar - hỗ trợ cả storage path và full URL
    const getAvatarUrl = (avatarUrl: string | null | undefined) => {
        if (!avatarUrl || avatarUrl === '') return defaultAvatar;
        if (avatarUrl.startsWith('/storage/')) {
            // Chuyển /storage/... thành URL đầy đủ
            return api.defaults.baseURL + avatarUrl;
        }
        return avatarUrl;
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerBodyContainer}>
                <Text style={styles.textHeaderBodyContainer}>Trang Cá Nhân</Text>
            </View>

            {/* Avatar Section */}
            <View style={styles.avatarSection}>
                <TouchableOpacity
                    style={styles.avatarContainer}
                    onPress={handleChooseAvatar}
                    disabled={isUploading}
                >
                    <Image
                        style={styles.imageStyle}
                        source={{ uri: getAvatarUrl(dataProfie.anh_dai_dien) }}
                    />
                    {isUploading ? (
                        <View style={styles.uploadingOverlay}>
                            <ActivityIndicator size="small" color="#fff" />
                        </View>
                    ) : (
                        <View style={styles.editAvatarButton}>
                            <Icon name="camera" size={16} color="#fff" />
                        </View>
                    )}
                </TouchableOpacity>
                <Text style={styles.avatarHint}>Nhấn để thay đổi avatar</Text>
            </View>

            <ScrollView style={styles.bodyContainer} showsVerticalScrollIndicator={false}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: Color.dark, textAlign: 'center' }}>{dataProfie.ho_ten}</Text>
                <Text style={{ fontSize: 15, fontWeight: 'bold', color: Color.tabBar, textAlign: 'center' }}>Khách Hàng</Text>

                <View style={styles.naviPro}>
                    <TouchableOpacity style={styles.btnNaviPro} onPress={() => navigation.getParent()?.navigate(NameScreen.QRScan)}>
                        <View style={styles.buttonStyle}>
                            <Icon name="qr-code-sharp" size={24} color={Color.light} />
                            <Text style={styles.textNaviPro}>
                                {/* qr-code-sharp */}
                                Share Devices</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.btnNaviPro} onPress={() => navigation.getParent()?.navigate(NameScreen.Friend)}>
                        <View style={styles.buttonStyle}>
                            <Icon name="rose-sharp" size={24} color={Color.light} />
                            <Text style={styles.textNaviPro}>
                                {/* qr-code-sharp */}
                                My Friend</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.btnNaviPro} onPress={() => navigation.getParent()?.navigate(NameScreen.Chatting)}>
                        <View style={styles.buttonStyle}>
                            <Icon name="chatbox-ellipses" size={24} color={Color.light} />
                            <Text style={styles.textNaviPro}>
                                Chatting</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.btnNaviPro} onPress={() => navigation.getParent()?.navigate(NameScreen.Wallet)}>
                        <View style={styles.buttonStyle}>
                            <Icon name="wallet" size={24} color={Color.light} />
                            <Text style={styles.textNaviPro}>Ví Tiền</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.bodyCardContainer}>
                    <TouchableOpacity style={styles.cardTextContainer} onPress={() => navigation.getParent()?.navigate(NameScreen.ThongTinCaNhan)}>
                        <Icon name="people" size={24} color={Color.tabBar}></Icon>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.dark }}>Thông tin cá nhân</Text>
                        <Icon name="arrow-redo-circle" size={24} color={Color.tabBar}></Icon>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cardTextContainer} onPress={() => navigation.getParent()?.navigate(NameScreen.LichSuDatPhong)}>
                        <Icon name="bed" size={24} color={Color.tabBar}></Icon>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.dark }}>Lịch Sử Đặt Phòng</Text>
                        <Icon name="arrow-redo-circle" size={24} color={Color.tabBar}></Icon>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cardTextContainer} onPress={() => navigation.getParent()?.navigate(NameScreen.LichSuDanhGia)}>
                        <Icon name="analytics" size={24} color={Color.tabBar}></Icon>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.dark }}>Lịch Sử Đánh Giá</Text>
                        <Icon name="arrow-redo-circle" size={24} color={Color.tabBar}></Icon>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cardTextContainer} onPress={() => navigation.getParent()?.navigate(NameScreen.Setting)}>
                        <Icon name="construct" size={24} color={Color.tabBar}></Icon>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.dark }}>Cài Đặt Tài Khoản</Text>
                        <Icon name="arrow-redo-circle" size={24} color={Color.tabBar}></Icon>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cardTextContainer} onPress={() => navigation.getParent()?.navigate('BankAccount')}>
                        <Icon name="card" size={24} color={Color.tabBar}></Icon>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.dark }}>Tài Khoản Ngân Hàng</Text>
                        <Icon name="arrow-redo-circle" size={24} color={Color.tabBar}></Icon>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={{ marginTop: 20, marginBottom: 20, justifyContent: 'center', alignItems: 'center' }} onPress={handleLogout}>
                    <View style={styles.buttonStyleLogOut}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.danger, textAlign: 'center' }}>Đăng Xuất</Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </View >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerBodyContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Color.tabBar,
        height: 60,
    },
    textHeaderBodyContainer: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Color.light,
        textAlign: 'center',
    },
    avatarSection: {
        alignItems: 'center',
        backgroundColor: Color.background,
        paddingVertical: 20,
    },
    avatarContainer: {
        position: 'relative',
    },
    imageStyle: {
        width: 130,
        height: 130,
        borderRadius: 100,
        backgroundColor: Color.tabBar,
        borderWidth: 4,
        borderColor: Color.danger,
    },
    editAvatarButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Color.tabBar,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },
    uploadingOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },
    avatarHint: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 8,
    },
    bodyContainer: {
        backgroundColor: Color.background,
    },
    naviPro: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
        padding: 20,

    },
    btnNaviPro: {
        width: '48%',
        flexDirection: 'row',
        justifyContent: 'space-between',

    },
    buttonStyle: {
        width: "100%",
        height: 50,
        backgroundColor: Color.tabBar,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
        padding: 5,

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 10,
        flexDirection: 'row', flexWrap: 'nowrap'
    },
    textNaviPro: {
        fontSize: 16,
        marginLeft: 5,
        fontWeight: '500',
        color: Color.light,
        textAlign: 'center'
    },
    bodyCardContainer: {
        backgroundColor: Color.light,
        marginTop: 20,
        padding: 20,
    },
    cardTextContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        height: 60,
        borderRadius: 10,
        justifyContent: "space-around",
        backgroundColor: Color.light,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 10,
    },
    buttonStyleLogOut: {
        width: "80%",
        height: 50,
        backgroundColor: Color.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 10,
    }
});

export default Profile;
