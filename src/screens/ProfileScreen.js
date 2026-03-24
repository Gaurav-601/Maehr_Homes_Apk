import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

import AppBackground from '../common/AppBackground';
import { SafeAreaView } from 'react-native-safe-area-context';
import Navbar from '../common/NavBar';

import api from '../api/axiosConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';

const ProfileScreen = () => {
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const menu = [
    {
      title: 'Profile Details',
      icon: 'person-outline',
      route: 'ClientDetail',
    },
    {
      title: 'Relationship Manager',
      icon: 'people-outline',
      route: 'RelationshipScreen',
    },
  ];

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await api.get('/user-app');

      if (response.data?.status && response.data.user) {
        const user = response.data.user;

        setUserData({
          name: user.name,
          email: user.email,
          image: user.owner_profile,
        });
      }
    } catch (error) {
      console.log('API ERROR', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuPress = item => {
    if (item.route) {
      navigation.navigate(item.route);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },

        {
          text: 'Yes',
          onPress: async () => {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('rememberMe');

            navigation.replace('Login');
          },
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <Navbar />

        <ScrollView style={styles.container}>
          {loading ? (
            <View style={{ alignItems: 'center', paddingVertical: hp('5%') }}>
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerAvatar}
              />

              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerName}
              />

              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerEmail}
              />

              <View style={{ width: '100%', marginTop: hp('3%') }}>
                {[1, 2].map((_, i) => (
                  <ShimmerPlaceholder
                    key={i}
                    LinearGradient={LinearGradient}
                    style={styles.shimmerMenu}
                  />
                ))}
              </View>
            </View>
          ) : (
            <>
              {/* PROFILE HEADER */}

              <View style={styles.header}>
                <Image
                  source={
                    userData?.image
                      ? { uri: userData.image }
                      : require('../../assets/images/manager.jpeg')
                  }
                  style={styles.avatar}
                />

                <Text style={styles.name}>{userData?.name || 'User Name'}</Text>

                <Text style={styles.email}>
                  {userData?.email || 'user@email.com'}
                </Text>
              </View>

              {/* MENU */}

              <View style={styles.menuContainer}>
                {menu.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.menuItem}
                    onPress={() => handleMenuPress(item)}
                  >
                    <View style={styles.menuLeft}>
                      <Ionicons name={item.icon} size={22} color="#5F9786" />

                      <Text style={styles.menuText}>{item.title}</Text>
                    </View>

                    <Ionicons name="chevron-forward" size={20} color="#999" />
                  </TouchableOpacity>
                ))}
              </View>

              {/* LOGOUT */}

              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color="#fff" />

                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },

  container: {
    flex: 1,
  },

  header: {
    alignItems: 'center',
    paddingVertical: hp('5%'),
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
  },

  name: {
    fontSize: wp('5%'),
    fontWeight: '700',
    color: '#2B4E48',
  },

  email: {
    color: '#777',
    marginTop: 3,
  },

  menuContainer: {
    borderRadius: 15,
  },

  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  menuText: {
    marginLeft: 15,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },

  logoutBtn: {
    marginTop: 30,
    backgroundColor: '#5F9786',
    marginHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },

  shimmerAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: hp('2%'),
  },

  shimmerName: {
    width: wp('40%'),
    height: hp('2%'),
    borderRadius: 4,
    marginBottom: hp('1%'),
  },

  shimmerEmail: {
    width: wp('60%'),
    height: hp('2%'),
    borderRadius: 4,
  },

  shimmerMenu: {
    width: '100%',
    height: hp('6%'),
    borderRadius: 10,
    marginBottom: hp('1.5%'),
  },
});
