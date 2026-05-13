import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Button, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetScrollView, BottomSheetView } from '@gorhom/bottom-sheet';
import { ImageBackground } from 'react-native';
import Color from '../../Color';
import Icon from 'react-native-vector-icons/Ionicons';
import DatePicker from 'react-native-date-picker'
import api from '../../utils/Api';
import { useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const Booking = ({navigation} : any) => {
    const bottomSheetRef = useRef<BottomSheet>(null);
    const [chonView, setChonView] = useState({
        id: '',
        ten_loai_phong: ''
    });
    const [checkInDate, setCheckInDate] = useState(new Date());
    const [checkOutDate, setCheckOutDate] = useState(new Date(Date.now() + 86400000)); // Tomorrow
    const [openCheckIn, setOpenCheckIn] = useState(false);
    const [openCheckOut, setOpenCheckOut] = useState(false);
    const [soNguoiLon, setSoNguoiLon] = useState('2');
    const [soTreEm, setSoTreEm] = useState('0');
    const [list_data, setListData] = useState([]);

    const toISODate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const diemDung = useMemo(() => ['25%', '30%'], []);

    const handleSheetChanges = useCallback((index: number) => {
        console.log('handleSheetChanges', index);
    }, []);

    const openBottomSheet = () => {
        bottomSheetRef.current?.expand();
    }
    const closeBottomSheet = () => {
        bottomSheetRef.current?.close();
    }
    const choiseOption = (value: any) => {
        setChonView(prev => ({
            ...prev,
            id: value.id,
            ten_loai_phong: value.ten_loai_phong
        }));
        closeBottomSheet();
    }
    const getDataLoaiPhong = async () => {
        await api.get('loai-phong')
                .then((res) => {
                    setListData(res.data.data);
                })
                .catch((err) => {
                    console.log(err);
                })  
    };
    const actionTimPhong = async () => {
        if (!chonView.id) {
            Toast.show({
                type: 'error',
                text1: 'Thông Báo',
                text2: 'Vui lòng chọn loại phòng',
            });
            return;
        }

        const checkInISO = toISODate(checkInDate);
        const checkOutISO = toISODate(checkOutDate);

        var payload = {
            id_loai_phong: chonView.id,
            so_nguoi_lon: soNguoiLon,
            so_tre_em: soTreEm,
            ngay_den: checkInISO,
            ngay_di: checkOutISO
        }

        await api.post('phong/booking', payload)
                .then((res) => {
                    if(res.data.status) {
                        navigation.getParent()?.navigate('BookingDetail', {
                            list_data: res.data.data,
                            checkInDate: checkInISO,
                            checkOutDate: checkOutISO,
                            checkInDateText: checkInDate.toLocaleDateString('vi-VN'),
                            checkOutDateText: checkOutDate.toLocaleDateString('vi-VN'),
                            soNguoiLon: soNguoiLon,
                            soTreEm: soTreEm
                        });
                    } else {
                        Toast.show({
                            type: 'error',
                            text1: 'Thông Báo',
                            text2: res.data.message,       
                         })
                    }
                })
                .catch((err) => {
                    console.log(err.response);
                })
    };
    
    useFocusEffect(
        useCallback(() => {
            getDataLoaiPhong();
        }, [])
    )

    return (
        <GestureHandlerRootView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
            <ImageBackground resizeMode='cover'
                style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' }}
                source={{ uri: 'https://inkythuatso.com/uploads/thumbnails/800/2022/06/hinh-nen-ngoi-nha-hoat-hinh-cho-dien-thoai-6-inkythuatso-09-11-21-53.jpg' }}>

                <View style={{ width: '80%', backgroundColor: Color.light, padding: 20, borderRadius: 10 }}>
                    <View style={{ flexDirection: 'row' }}>
                        <Icon name='location' size={25} color={Color.danger}></Icon>
                        <Text style={{ marginLeft: 4, fontSize: 18, fontWeight: '800' }}>Chọn View Phòng</Text>
                    </View>
                    <TouchableOpacity style={styles.textInputContainer} onPress={() => openBottomSheet()}>
                        <TextInput style={styles.textInput} value={chonView.ten_loai_phong}></TextInput>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', marginTop: 15 }}>
                        <Icon name='calendar' size={25} color={Color.danger}></Icon>
                        <Text style={{ marginLeft: 4, fontSize: 18, fontWeight: '800' }}>Ngày Đến</Text>
                    </View>
                    <TouchableOpacity style={styles.textInputContainer} onPress={() => setOpenCheckIn(true)}>
                        <Text style={styles.textInput}>{checkInDate.toLocaleDateString()}</Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', marginTop: 15 }}>
                        <Icon name='calendar' size={25} color={Color.danger}></Icon>
                        <Text style={{ marginLeft: 4, fontSize: 18, fontWeight: '800' }}>Ngày Đi</Text>
                    </View>
                    <TouchableOpacity style={styles.textInputContainer} onPress={() => setOpenCheckOut(true)}>
                        <Text style={styles.textInput}>{checkOutDate.toLocaleDateString()}</Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', marginTop: 15 }}>
                        <Icon name='people' size={25} color={Color.danger}></Icon>
                        <Text style={{ marginLeft: 4, fontSize: 18, fontWeight: '800' }}>Số Người Lớn</Text>
                    </View>
                    <View style={styles.textInputContainer}>
                        <TextInput 
                            keyboardType='numeric' 
                            maxLength={2} 
                            style={styles.textInput} 
                            value={soNguoiLon} 
                            onChangeText={(text) => setSoNguoiLon(text)}
                        />
                    </View>

                    <View style={{ flexDirection: 'row', marginTop: 15 }}>
                        <Icon name='people' size={25} color={Color.danger}></Icon>
                        <Text style={{ marginLeft: 4, fontSize: 18, fontWeight: '800' }}>Số Trẻ Em</Text>
                    </View>
                    <View style={styles.textInputContainer}>
                        <TextInput 
                            keyboardType='numeric' 
                            maxLength={2} 
                            style={styles.textInput} 
                            value={soTreEm} 
                            onChangeText={(text) => setSoTreEm(text)}
                        />
                    </View>

                    <TouchableOpacity onPress={() => actionTimPhong()} style={{ marginTop: 20, marginBottom: 20, justifyContent: 'center', alignItems: 'center' }}>
                        <View style={styles.buttonStyleLogOut}>
                            <Text style={{ fontSize: 20, fontWeight: 'bold', color: Color.light, textAlign: 'center' }}>Tìm Phòng</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <BottomSheet
                    ref={bottomSheetRef}
                    onChange={handleSheetChanges}
                    enablePanDownToClose
                    index={-1}
                    snapPoints={diemDung}
                >
                    <BottomSheetScrollView showsVerticalScrollIndicator={false} style={styles.contentContainer}>
                        {list_data && list_data.length > 0 ? list_data.map((value : any, index : number) => (
                            <TouchableOpacity key={index} style={[styles.itemBottomSheet, { marginBottom: index == list_data.length - 1 ? 75 : 8 }]} onPress={() => choiseOption(value)}>
                                <View style={{ marginVertical: 8 }} >
                                    <Text style={{ fontSize: 18 }}>{value.ten_loai_phong}</Text>
                                </View>
                            </TouchableOpacity>
                        )) : <Text style={{ fontSize: 18, textAlign: 'center', marginTop: 20 }}>Không Có Dữ Liệu</Text>}
                    </BottomSheetScrollView>
                </BottomSheet>

                <DatePicker
                    modal
                    open={openCheckIn}
                    date={checkInDate}
                    onConfirm={(date) => {
                        setOpenCheckIn(false)
                        setCheckInDate(date)
                        // Set checkout date to be at least one day after checkin
                        if (date >= checkOutDate) {
                            setCheckOutDate(new Date(date.getTime() + 86400000))
                        }
                    }}
                    onCancel={() => {
                        setOpenCheckIn(false)
                    }}
                    mode='date'
                    locale='vi'
                    confirmText='Xác Nhận'
                    cancelText='Hủy'
                    title={'Chọn Ngày Đến'}
                    minimumDate={new Date()}
                />

                <DatePicker
                    modal
                    open={openCheckOut}
                    date={checkOutDate}
                    onConfirm={(date) => {
                        setOpenCheckOut(false)
                        setCheckOutDate(date)
                    }}
                    onCancel={() => {
                        setOpenCheckOut(false)
                    }}
                    mode='date'
                    locale='vi'
                    confirmText='Xác Nhận'
                    cancelText='Hủy'
                    title={'Chọn Ngày Đi'}
                    minimumDate={new Date(checkInDate.getTime() + 86400000)}
                />
            </ImageBackground>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    itemBottomSheet: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: 50,
        backgroundColor: Color.secondary,
        marginBottom: 10,
        borderRadius: 10,
    },
    container: {
        flex: 1,
    },
    contentContainer: {
        flex: 1,
        padding: 36,
    },
    buttonStyleLogOut: {
        width: "80%",
        height: 50,
        backgroundColor: Color.tabBar,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 10,
    },
    textInputContainer: {
        width: '100%',
        borderRadius: 8,
        overflow: 'hidden', // <<<< Bắt buộc để bo đẹp
        backgroundColor: 'white',

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0.5 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        // elevation: 5,
        flexDirection: 'row',
        marginTop: 8,
    },
    textInput: {
        padding: 10,
        fontSize: 16,
    },
});


export default Booking;