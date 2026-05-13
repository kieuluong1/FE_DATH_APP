import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Dimensions } from "react-native";
import Icon from 'react-native-vector-icons/Ionicons';
import api from "../../utils/Api";
import Toast from "react-native-toast-message";

const { width } = Dimensions.get('window');

// interface NavigationDetail {
//     goBack: () => void;
// }

const DetailBaiViet = ({ route, navigation } : { route: any; navigation: any }) => {
    const [detailBaiViet, setDetailBaiViet] = useState<any>({});

    const { id } = route.params;
    
    const getDataDetail = async () => {
        await api.get('bai-viet-detail/' + id)
                 .then((res) => {
                    console.log(res.data.data);
                    setDetailBaiViet(res.data.data);
                 })
    };

    const convretToVND = (number: number) => {
        number = Math.ceil(number / 1000) * 1000;
        // number = Math.floor(number / 1000) * 1000;
        // number = Math.round(number / 1000) * 1000;
        console.log(number);
        
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(number);
    }

    const toastrConfig = (type: string, text: string) => {
        Toast.show({
            type: type,
            text1: text,
        });
    };

    const yeuThichAction = async () => {
        await api.post('nguoi-dung/yeu-thich', { id_phong: id })
                 .then((res) => {
                    if(res.data.status) {
                        toastrConfig('success', res.data.message);
                        getDataDetail();
                    } else {
                        toastrConfig('error', res.data.message);
                    }
                    // setDetailPhong((prev : any) => ({
                    //     ...prev,
                    //     yeu_thich: !prev.yeu_thich
                    // }));
                 })
    }

    useEffect(() => {
        getDataDetail();
    }, []);
    
    
    
    return (
        <View style={{ flex: 1 }}>
            <ScrollView style={styles.container}>
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: detailBaiViet.hinh_anh }}
                        style={styles.image}
                    />
                    <View style={styles.imageOverlay}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}>
                            <Icon name="chevron-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        {/* <TouchableOpacity 
                            style={[styles.heartButton, {backgroundColor: detailBaiViet.yeu_thich == true ? 'red' : 'gray'}]} 
                            onPress={() => yeuThichAction()}>
                            <Icon name="heart-outline" size={24} color="#fff" />
                        </TouchableOpacity> */}
                    </View>
                </View>

                <View style={styles.infoContainer}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>{detailBaiViet.ten_bai_viet}</Text>
                        <View style={styles.viewCountContainer}>
                            <Icon name="eye-outline" size={20} color="#666" />
                            <Text style={styles.viewCount}>{detailBaiViet.luot_xem} views</Text>
                        </View>
                    </View>

                    <View style={styles.contentContainer}>
                        <Text style={styles.content}>
                            {detailBaiViet.noi_dung || 'Nội dung đang được cập nhật...'}
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    imageContainer: {
        position: 'relative',
        height: 300,
        width: width,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    imageOverlay: {
        position: 'absolute',
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        padding: 16,
        paddingTop: 40,
    },
    backButton: {
        width: 36,
        height: 36,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heartButton: {
        width: 36,
        height: 36,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoContainer: {
        padding: 16,
    },
    titleContainer: {
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    viewCountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    viewCount: {
        marginLeft: 8,
        fontSize: 14,
        color: '#666',
    },
    contentContainer: {
        marginTop: 16,
    },
    content: {
        fontSize: 16,
        lineHeight: 24,
        color: '#444',
    },
    bookButton: {
        backgroundColor: '#FF5A5F',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginBottom: 20,
    },
    bookButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    fixedBookButtonContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderColor: '#eee',
    }
});

export default DetailBaiViet;