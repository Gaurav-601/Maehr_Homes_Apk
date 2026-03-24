import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Image, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import LinearGradient from 'react-native-linear-gradient';

const LoadingScreen = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('token');

        setTimeout(() => {
          if (token) {
            navigation.replace('MainTabs');
          } else {
            navigation.replace('Login');
          }
        }, 1500); 
        
      } catch (e) {
        console.error('Error checking token:', e);
        navigation.replace('Login'); 
      }
    };

    checkToken();
  }, [navigation]);

  return (
    <LinearGradient
      colors={['rgba(213,235,228,1)', 'rgba(255,255,255,1)']} // Light green to white
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <View style={styles.logoContainer}>
        {/* ✅ Logo Image */}
        <Image
          source={require('../../assets/images/logo.png')} // Update path as per your project structure
          style={styles.logo}
          // resizeMode="contain"
        />

      </View>
      

      <ActivityIndicator 
        size="large" 
        color="#2B4E48" // Your brand color
        style={styles.indicator}
      />

    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: hp('5%'),
  },
  logo: {
      width: wp('40%'),
    height: hp('20%'),
    resizeMode: 'contain',
    marginBottom: hp('5%'),
  },
  loadingText: {
    marginTop: hp('2%'),
    fontSize: wp('5%'),
    color: '#2B4E48',
    fontWeight: '600',
  },
  indicator: {
      marginTop: hp('3%'),
  }
});

export default LoadingScreen;