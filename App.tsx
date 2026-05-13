import GetStarted from "./src/screens/GetStarted";
import React, { useCallback, useEffect, useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, useNavigation, useFocusEffect } from '@react-navigation/native';
import LoginScreen from "./src/screens/Login";
import RegisterScreen from "./src/screens/Register";
import Toast from 'react-native-toast-message';
import Home from "./src/screens/Pages/Home";
import Loading from "./src/screens/Loading";
import Otp from "./src/screens/Otp";
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import NameScreen from "./src/NameScreen";
import YeuThich from "./src/screens/Pages/YeuThich";
import Booking from "./src/screens/Pages/Booking";
import Chatbot from "./src/screens/Pages/Chatbot";
import Profile from "./src/screens/Pages/Profile";
import TabarBottomCustom from "./src/screens/Custom/TabarBottomCustom";
import DetailPhong from "./src/screens/Pages/DetailPhong";
import ThongTinCaNhan from "./src/screens/Pages/ThongTinCaNhan";
import Color from "./src/Color";
import { View, Platform, AppState, AppStateStatus } from "react-native";
import { LinearGradient } from "react-native-svg";
import DetailBaiViet from "./src/screens/Pages/DetailBaiViet";
import api from "./src/utils/Api";
import BookingDetail from "./src/screens/Pages/BookingDetail";
import LichsuDatPhong from "./src/screens/Pages/LichsuDatPhong";
import LichSuDanhGia from "./src/screens/Pages/LichSuDanhGia";
import Setting from "./src/screens/Pages/Setting";
import QRScan from "./src/screens/Pages/QRScan";
import Friend from "./src/screens/Pages/Friend";
import Chatting from "./src/screens/Pages/Chatting";
import ChatDetail from "./src/screens/Pages/ChatDetail";
import Checkout from "./src/screens/Pages/Checkout";
import ChatAI from "./src/screens/Pages/ChatAI";
import DanhGiaPhong from "./src/screens/Pages/DanhGiaPhong";
import SelectBookingOptions from "./src/screens/Pages/SelectBookingOptions";
import Wallet from "./src/screens/Pages/Wallet";
import Notifications from "./src/screens/Pages/Notifications";
import BankAccountScreen from "./src/screens/Pages/BankAccountScreen";
import AddBankAccountScreen from "./src/screens/Pages/AddBankAccountScreen";
import { initNotificationService, getUnreadCount, subscribeNotifications } from './src/utils/NotificationService';

const Stack     = createNativeStackNavigator();
const TabBottom = createBottomTabNavigator();

const list_menu = [
    {
        name        : NameScreen.Home,
        component   : Home,
        icon        : 'home',
        lable       : 'Trang Chủ'
    },
    {
        name        : NameScreen.YeuThich,
        component   : YeuThich,
        icon        : 'heart-circle-outline',
        lable       : 'Yêu Thích'
    },
    {
        name        : NameScreen.Booking,
        component   : Booking,
        icon        : 'star',
        lable       : 'Booking'
    },
    {
        name        : NameScreen.Chatbot,
        component   : Chatbot,
        icon        : 'logo-octocat',
        lable       : 'Tư Vấn'
    },
    {
        name        : NameScreen.Profile,
        component   : Profile,
        icon        : 'person',
        lable       : 'Profile'
    },

]

const TabNavigate = () => {
    const navigation = useNavigation();
    const checkLogin = async () => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            await api.get('/check-token')
                     .then((res) => {
                        if(res.data.status == false){
                            navigation.navigate(NameScreen.LoginScreen);
                        }
                     })
        } else {
            navigation.navigate(NameScreen.LoginScreen);
        }
    };
    useFocusEffect(
        useCallback(() => {
            checkLogin();
        }, [])
    );
    
    return (
        <TabBottom.Navigator
            screenOptions={{
                headerShown: false
            }}
            tabBar={(props) => <TabarBottomCustom {...props} />}
        >
            {list_menu.map((value, index) => (
                <TabBottom.Screen key={index}
                    name={value.name} component={value.component} 
                    options={{
                        tabBarLabel: value.lable,
                        tabBarLabelStyle: {
                            fontSize: 20,
                        },
                        tabBarIcon: ({ color, size }) => (
                            <Icon name={value.icon} size={size} color={color} />
                        ),
                    }}
                    initialParams={{ icon: value.icon }}
            />
            ))}
        </TabBottom.Navigator>
    );
};

const App = () => {

    const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);
    const navigationRef = React.useRef(null);

    // Khởi tạo Local Notification Service
    useEffect(() => {
        initNotificationService();
    }, []);

    useEffect(() => {
        AsyncStorage.getItem('is_lan_dau').then(value => {
            if (value === null) {
                AsyncStorage.setItem('is_lan_dau', 'true');
                setIsFirstLaunch(true);
            } else {
                setIsFirstLaunch(false);
            }
        });
    }, []);

    if (isFirstLaunch === null) {
        return null;
    }

    return (
        <>
            <NavigationContainer ref={navigationRef}>
                <Stack.Navigator >
                    {isFirstLaunch ? (
                        <Stack.Screen name="GetStarted" component={GetStarted} options={{headerShown : false}} />
                    ) : null}
                    <Stack.Screen name="Loading" component={Loading} options={{ headerShown: false }} />
                    <Stack.Screen name="Master" component={TabNavigate} options={{ headerShown: false }} />
                    <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                    <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
                    <Stack.Screen name="Otp" component={Otp} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.DetailPhong} component={DetailPhong} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.DetailBaiViet} component={DetailBaiViet} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.ThongTinCaNhan} component={ThongTinCaNhan} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.BookingDetail} component={BookingDetail} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.LichSuDatPhong} component={LichsuDatPhong} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.LichSuDanhGia} component={LichSuDanhGia} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.Setting} component={Setting} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.QRScan} component={QRScan} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.Friend} component={Friend} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.Chatting} component={Chatting} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.DanhGiaPhong} component={DanhGiaPhong} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.SelectBookingOptions} component={SelectBookingOptions} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.Checkout} component={Checkout} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.ChatDetail} component={ChatDetail} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.ChatAI} component={ChatAI} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.Wallet} component={Wallet} options={{ headerShown: false }} />
                    <Stack.Screen name={NameScreen.Notifications} component={Notifications} options={{ headerShown: false }} />
                    <Stack.Screen name="BankAccount" component={BankAccountScreen} options={{ headerShown: false }} />
                    <Stack.Screen name="AddBankAccount" component={AddBankAccountScreen} options={{ headerShown: false }} />
                    <Stack.Screen name="EditBankAccount" component={AddBankAccountScreen} options={{ headerShown: false }} />
                </Stack.Navigator>
            </NavigationContainer>
            <Toast />
        </>

    );
}

export default App;
