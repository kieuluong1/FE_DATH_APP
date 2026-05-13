import { StyleSheet, Text, TouchableOpacity, View, SafeAreaView, Alert, PermissionsAndroid, Platform, Image } from "react-native";
import Color from "../../Color";
import Icon from 'react-native-vector-icons/Ionicons';
import { useEffect, useState } from "react";
import { launchImageLibrary } from "react-native-image-picker";
import RNQRGenerator from 'rn-qr-generator';

const QRScan = ({ navigation }: any) => {
    const [qrResult, setQrResult] = useState<string | null>(null);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [imageUri, setImageUri] = useState<string | null>(null);

    const onReadQR = (e: any) => {
        console.log("QR Scanned:", e.data);
        setQrResult(e.data);
        // TODO: Handle QR result navigation
    };

    const scanQRFromImage = async (imageUri: string) => {
        try {
            setIsScanning(true);
            const response = await RNQRGenerator.detect({
                uri: imageUri,
            });

            if (response.values && response.values.length > 0) {
                const qrData = response.values[0];
                console.log("QR from image:", qrData);
                setQrResult(qrData);
                
                Alert.alert(
                    'QR Đã Quét',
                    `Nội dung: ${qrData}`,
                    [
                        { text: 'Quét Lại', onPress: () => setQrResult(null) },
                        { text: 'Đóng', style: 'cancel' }
                    ]
                );
            } else {
                Alert.alert('Thông báo', 'Không tìm thấy mã QR trong ảnh này');
            }
        } catch (error) {
            console.error("Lỗi quét QR:", error);
            Alert.alert('Lỗi', 'Không thể quét mã QR từ ảnh này');
        } finally {
            setIsScanning(false);
        }
    };

    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: 'Quyền Camera',
                        message: 'Ứng dụng cần quyền sử dụng camera để quét mã QR',
                        buttonNeutral: 'Hỏi Lại',
                        buttonNegative: 'Hủy',
                        buttonPositive: 'Đồng ý'
                    }
                );
                setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
            } catch (err) {
                console.warn(err);
                setHasPermission(false);
            }
        } else {
            setHasPermission(true);
        }
    };

    const requestGalleryPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const permissions = Platform.Version >= 33
                    ? [PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES]
                    : [PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE];

                const granted = await PermissionsAndroid.requestMultiple([
                    ...permissions,
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                ]);

                return permissions.every(p => granted[p] === PermissionsAndroid.RESULTS.GRANTED);
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };

    const openThuVienAnh = async () => {
        const granted = await requestGalleryPermission();
        if (!granted) {
            Alert.alert('Thông báo', 'Vui lòng cấp quyền truy cập thư viện ảnh');
            return;
        }

        const options = {
            mediaType: 'photo' as const,
            includeBase64: false,
            maxHeight: 2000,
            maxWidth: 2000,
        };

        launchImageLibrary(options, (response) => {
            if (response.didCancel) {
                console.log('Người dùng hủy chọn ảnh');
            } else if (response.errorCode) {
                console.log('Lỗi:', response.errorMessage);
                Alert.alert('Lỗi', response.errorMessage || 'Không thể mở thư viện ảnh');
            } else {
                const uri = response.assets && response.assets[0]?.uri;
                if (uri) {
                    setImageUri(uri);
                    scanQRFromImage(uri);
                }
            }
        });
    };

    useEffect(() => {
        requestCameraPermission();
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
                <Text style={styles.headerTitle}>Quét Mã QR</Text>
                <View style={styles.headerRight} />
            </View>

            {/* Content */}
            <View style={styles.content}>
                {/* QR Scanner Placeholder */}
                <View style={styles.scannerContainer}>
                    <View style={styles.scannerFrame}>
                        <Icon name="qr-code-outline" size={80} color="#94a3b8" />
                        <Text style={styles.scannerHint}>Đưa mã QR vào khung để quét</Text>
                    </View>
                    
                    {/* Scanner Corners */}
                    <View style={[styles.corner, styles.topLeft]} />
                    <View style={[styles.corner, styles.topRight]} />
                    <View style={[styles.corner, styles.bottomLeft]} />
                    <View style={[styles.corner, styles.bottomRight]} />
                </View>

                {/* Permission Warning */}
                {hasPermission === false && (
                    <View style={styles.warningCard}>
                        <Icon name="warning-outline" size={24} color="#f59e0b" />
                        <Text style={styles.warningText}>
                            Vui lòng cấp quyền camera để quét mã QR
                        </Text>
                        <TouchableOpacity 
                            style={styles.permissionButton}
                            onPress={requestCameraPermission}
                        >
                            <Text style={styles.permissionButtonText}>Cấp quyền</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* QR Result */}
                {qrResult && (
                    <View style={styles.resultCard}>
                        <View style={styles.resultHeader}>
                            <Icon name="checkmark-circle" size={24} color="#16a34a" />
                            <Text style={styles.resultTitle}>Đã quét thành công</Text>
                        </View>
                        <Text style={styles.resultContent}>{qrResult}</Text>
                        <TouchableOpacity 
                            style={styles.rescanButton}
                            onPress={() => setQrResult(null)}
                        >
                            <Icon name="refresh-outline" size={18} color="#2563eb" />
                            <Text style={styles.rescanText}>Quét lại</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={openThuVienAnh}
                        activeOpacity={0.8}
                    >
                        <View style={styles.actionIcon}>
                            <Icon name="image-outline" size={24} color="#2563eb" />
                        </View>
                        <View style={styles.actionTextContainer}>
                            <Text style={styles.actionTitle}>Chọn từ thư viện</Text>
                            <Text style={styles.actionSubtitle}>Quét mã QR từ ảnh có sẵn</Text>
                        </View>
                        <Icon name="chevron-forward" size={20} color="#94a3b8" />
                    </TouchableOpacity>
                </View>

                {/* Instructions */}
                <View style={styles.instructionCard}>
                    <Icon name="information-circle-outline" size={20} color="#64748b" />
                    <Text style={styles.instructionText}>
                        Quét mã QR trên phòng để xác nhận check-in/check-out
                    </Text>
                </View>
            </View>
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
    content: {
        flex: 1,
        padding: 20,
    },
    scannerContainer: {
        width: 240,
        height: 240,
        alignSelf: 'center',
        marginVertical: 24,
        position: 'relative',
    },
    scannerFrame: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f1f5f9',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scannerHint: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 12,
        textAlign: 'center',
    },
    corner: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderColor: '#2563eb',
    },
    topLeft: {
        top: 0,
        left: 0,
        borderTopWidth: 4,
        borderLeftWidth: 4,
        borderTopLeftRadius: 12,
    },
    topRight: {
        top: 0,
        right: 0,
        borderTopWidth: 4,
        borderRightWidth: 4,
        borderTopRightRadius: 12,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
        borderBottomWidth: 4,
        borderLeftWidth: 4,
        borderBottomLeftRadius: 12,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
        borderBottomWidth: 4,
        borderRightWidth: 4,
        borderBottomRightRadius: 12,
    },
    warningCard: {
        flexDirection: 'row',
        backgroundColor: '#fffbeb',
        borderRadius: 12,
        padding: 14,
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    warningText: {
        flex: 1,
        fontSize: 14,
        color: '#92400e',
    },
    permissionButton: {
        backgroundColor: '#f59e0b',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    permissionButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
    resultCard: {
        backgroundColor: '#f0fdf4',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    resultTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#166534',
    },
    resultContent: {
        fontSize: 14,
        color: '#15803d',
        backgroundColor: '#dcfce7',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
    },
    rescanButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-end',
    },
    rescanText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#2563eb',
    },
    actionContainer: {
        marginTop: 8,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        gap: 14,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#eff6ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionTextContainer: {
        flex: 1,
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1e293b',
    },
    actionSubtitle: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 2,
    },
    instructionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        padding: 14,
        marginTop: 24,
        gap: 10,
    },
    instructionText: {
        flex: 1,
        fontSize: 13,
        color: '#64748b',
        lineHeight: 18,
    },
});

export default QRScan;