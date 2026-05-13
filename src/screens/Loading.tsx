import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  Image,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../utils/Api';
import NameScreen from '../NameScreen';

const { width } = Dimensions.get('window');

const Loading = ({ navigation }: { navigation: any }) => {
  const logoScale = new Animated.Value(0.3);
  const logoOpacity = new Animated.Value(0);

  const checkLogin = async () => {
    try {
      // Lấy token từ local storage trước
      const token = await AsyncStorage.getItem('token');
      
      if (!token) {
        navigation.navigate('Login');
        return;
      }

      // Gọi API check-token với timeout
      const res = await api.get("check-token");
      
      if (res.data && res.data.status) {
        navigation.navigate(NameScreen.Master);
      } else {
        // Token hết hạn hoặc không hợp lệ
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        navigation.navigate('Login');
      }
    } catch (error) {
      console.log('Check token error:', error);
      
      // Fallback: thử kiểm tra local token
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          // Có token, thử navigate vào Master
          navigation.navigate(NameScreen.Master);
        } else {
          navigation.navigate('Login');
        }
      } catch (localError) {
        console.log('Local token check error:', localError);
        navigation.navigate('Login');
      }
    }
  };

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 10,
        friction: 2,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Giảm thời gian chờ animation
    setTimeout(() => {
      checkLogin();
    }, 1500); 

  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <Animated.View
        style={[
          styles.logoContainer,
          {
            transform: [{ scale: logoScale }],
            opacity: logoOpacity,
          },
        ]}>
        <Image
          source={require('../assets/images/LOGO.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#252e36',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 500,
    height: 500,
  },
});

export default Loading;
