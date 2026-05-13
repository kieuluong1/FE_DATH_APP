import { SafeAreaView, Text, View, Image, ImageBackground, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

const GetStarted = ({navigation} : any) => {
    const checkLogin = async () => {
        var is_login = await AsyncStorage.getItem("trang_thai_dang_nhap");
        if (is_login == "true") {
            navigation.navigate("Loading");
        }
    }
    // useEffect(() => {
    //     checkLogin();
    // }, []);

    const [hinhHienTai, setHinhHienTai] = useState(0);

    const clickNext = () => {
        if (hinhHienTai < list_imgage.length - 1) {
            setHinhHienTai(hinhHienTai + 1);
        } else if (hinhHienTai == list_imgage.length - 1){
            navigation.navigate("Loading");
        }
    }

    const list_imgage = [
        {
            "image": "https://phongvu.vn/cong-nghe/wp-content/uploads/2024/11/hinh-nen-dien-thoai-4k-22-576x1024.jpg",
            "title": "Go where you feel the most alive",
            "color": "#58d68d"
        },
        {
            "image": "https://phongvu.vn/cong-nghe/wp-content/uploads/2024/11/hinh-nen-dien-thoai-4k-9-576x1024.jpg",
            "title": "Best place to stay in good price",
            "color": "#8e44ad"
        },
        {
            "image": "https://file.hstatic.net/1000379731/file/phi_hanh_gia___10__2533c934917a4260b456393db104b041.jpg",
            "title": "Good Food, Good Life",
            "color": "#3498db"
        },

    ];
    return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <Image style={{ flex: 1, width: "100%", height: "100%", position: 'relative', backgroundColor: list_imgage[hinhHienTai].color }} source={{ uri: list_imgage[hinhHienTai].image }} />
            <View style={{ position: 'absolute', top: "55%", left: 0, right: 0, bottom: 0, justifyContent: "center", alignItems: "center" }}>
                <Text style={{ fontSize: 20, color: "white", fontWeight: "bold", textAlign: "center", marginTop: 20 }}>Go where you feel the most alive</Text>
                <TouchableOpacity onPress={clickNext} style={{ backgroundColor: "#eb4a42", padding: 15, width: "75%", borderRadius: 10, marginTop: 20, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontWeight: 'bold', color: 'white' }}>Get Started</Text>
                </TouchableOpacity>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
                    {list_imgage.map((item, index) => (
                        <View key={index} style={{ width: index == hinhHienTai ? 25 : 10, height: 10, backgroundColor: index == hinhHienTai ? "#eb4a42" : 'white', borderRadius: 5, marginHorizontal: 2 }} />
                    ))}
                    {/* <View style={{ width: 25, height: 10, backgroundColor: "#eb4a42", borderRadius: 5, marginHorizontal: 2}}/>
                    <View style={{ width: 10, height: 10, backgroundColor: "white", borderRadius: 5, marginHorizontal: 2}}/> */}
                </View>
            </View>
        </View>
    );
}

export default GetStarted;