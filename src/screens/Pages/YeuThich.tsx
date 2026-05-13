import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, SafeAreaView } from "react-native";
import Icon from 'react-native-vector-icons/Ionicons';
import api from "../../utils/Api";
import { useFocusEffect } from "@react-navigation/native";
import Color from "../../Color";
import NameScreen from "../../NameScreen";

const YeuThich = ({ navigation }: any) => {
    const [data, setData] = useState([]);

    const getData = async () => {
        await api.get('nguoi-dung/yeu-thich')
            .then((res) => {
                setData(res.data.data);
                console.log(res.data.data);
            })
            .catch((err) => {
                console.log(err);
            })
    }

    useFocusEffect(
        useCallback(() => {
            getData();
        }, [])
    );

    const convertToVND = (number: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(number);
    }

    const getRandomInt = (min: number, max: number) => {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    const renderItem = ({ item }: any) => {
        const giaHienThi = item.gia_khuyen_mai > 0 ? item.gia_khuyen_mai : item.gia_phong;
        return (
            <TouchableOpacity 
                style={styles.roomCard} 
                onPress={() => navigation.navigate(NameScreen.DetailPhong, { id: item.id })}
            >
                <View style={styles.roomImageWrap}>
                    <Image source={{ uri: item.hinh_anh }} style={styles.roomImage} />
                    <View style={styles.roomChip}>
                        <Text style={styles.roomChipText}>{item.ten_loai_phong}</Text>
                    </View>
                    <View style={styles.roomFavorite}>
                        <Icon name="heart" size={20} color={Color.danger} />
                    </View>
                </View>

                <View style={styles.roomInfo}>
                    <Text style={styles.roomTitle}>{item.ten_phong}</Text>
                    <View style={styles.metaLine}>
                        <Icon name="location-outline" size={15} color="#64748b" />
                        <Text style={styles.metaText}>Tầng {item.vi_tri}</Text>
                        <Text style={styles.starText}>{"⭐".repeat(getRandomInt(4, 5))}</Text>
                    </View>
                    <Text style={styles.roomPrice}>{convertToVND(giaHienThi)}<Text style={styles.perNight}> / đêm</Text></Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Danh sách yêu thích</Text>
            </View>

            <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="heart-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>Không có phòng yêu thích</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f4f7fb',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
    },
    listContainer: {
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 12,
    },
    roomCard: {
        marginVertical: 10,
        backgroundColor: "#fff",
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2.5,
        overflow: "hidden",
    },
    roomImageWrap: {
        height: 165,
        position: "relative",
    },
    roomImage: {
        height: "100%",
        width: "100%",
    },
    roomChip: {
        position: "absolute",
        left: 10,
        top: 10,
        backgroundColor: "rgba(0,0,0,0.45)",
        borderRadius: 16,
        paddingVertical: 4,
        paddingHorizontal: 10,
    },
    roomChipText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "700",
    },
    roomFavorite: {
        position: "absolute",
        right: 10,
        top: 10,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "rgba(255,255,255,0.86)",
        alignItems: "center",
        justifyContent: "center",
    },
    roomInfo: {
        padding: 12,
    },
    roomTitle: {
        fontSize: 17,
        color: "#0f172a",
        fontWeight: "700",
    },
    metaLine: {
        marginTop: 6,
        flexDirection: "row",
        alignItems: "center",
    },
    metaText: {
        marginLeft: 4,
        color: "#64748b",
        fontSize: 13,
    },
    starText: {
        marginLeft: "auto",
        fontSize: 13,
    },
    roomPrice: {
        marginTop: 8,
        color: Color.danger,
        fontWeight: "800",
        fontSize: 18,
    },
    perNight: {
        color: "#64748b",
        fontWeight: "500",
        fontSize: 14,
    },
});

export default YeuThich;