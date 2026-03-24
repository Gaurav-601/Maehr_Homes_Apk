import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import { GRADIENT } from '../theme/Theme';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Logo from '../../assets/images/inner-logo.svg';
import { useNavigation } from '@react-navigation/native';
import SettingsBottomSheet from '../screens/SettingSheet';
import NotificationBottomSheet from '../screens/NotificationSheet';
import api from '../api/axiosConfig';

const Navbar = ({ properties, unitId }) => {
  const navigation = useNavigation();
  const settingsSheetRef = useRef(null);
  const notificationSheetRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [readNotifications, setReadNotifications] = useState([]);
  const [hasNotification, setHasNotification] = useState(false);

  // Load Read Notifications
  const loadReadNotifications = async () => {
    const saved = await AsyncStorage.getItem('readNotifications');
    const parsed = saved ? JSON.parse(saved) : [];
    setReadNotifications(parsed);
  };

  // Mark as Read
  const markAsRead = async id => {
    const updated = [...readNotifications, id];
    setReadNotifications(updated);
    await AsyncStorage.setItem('readNotifications', JSON.stringify(updated));
  };

  const fetchUserData = async () => {
    try {
      const response = await api.get('/user-app');
      const user = response.data?.user;

      // ---- IMAGE ----
      if (user?.owner_profile) {
        setUserImage(user.owner_profile);
      }

      // ---- NOTIFICATIONS ----
      const userNotifications = user?.notifications || [];
      const propertyNotifications = [];

      const userProperties = user?.properties || [];

      userProperties.forEach(property => {
        property.notifications?.forEach(n => {
          propertyNotifications.push({
            ...n,
            propertyName: property.name || null,
            propertyId: property.id,
          });
        });
      });

      const merged = [...userNotifications, ...propertyNotifications];

      const unique = merged.filter(
        (v, i, a) => a.findIndex(t => t.id === v.id) === i,
      );

      unique.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setNotifications(unique);
    } catch (err) {
      console.log('User data error:', err);
    }
  };

  const [userImage, setUserImage] = useState(null);

  useEffect(() => {
    loadReadNotifications();
    fetchUserData();

    const interval = setInterval(fetchUserData, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const unread = notifications.filter(n => !readNotifications.includes(n.id));
    setHasNotification(unread.length > 0);
  }, [notifications, readNotifications]);

  const openSettingsSheet = () => settingsSheetRef.current?.expand();
  const openNotificationSheet = () => notificationSheetRef.current?.expand();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.logoContainer}
        // onPress={() => {
        //   if (!unitId) {
        //     console.log('❌ No unitId found — going to My Properties');
        //     navigation.navigate('Property');
        //     return;
        //   }

        //   console.log('👉 Navigating with unitId:', unitId);
        //   navigation.navigate('PropertyDetail', { unitId });
        // }}
      >
        <Logo style={styles.logo} />
      </TouchableOpacity>

      {/* <View style={styles.rightIcons}> */}
      {/* NOTIFICATION BUTTON */}
      {/* <TouchableOpacity
          onPress={openNotificationSheet}
          style={styles.iconButton}
        >
          <Icon name="bell-outline" size={wp('7%')} color="#5F9786" />
          {hasNotification && <View style={styles.badgeDot} />}
        </TouchableOpacity> */}

      {/* PROFILE AVATAR */}
      {/* <TouchableOpacity
          style={styles.avatarButton}
          onPress={openSettingsSheet}
        >
          <Image
            source={
              userImage
                ? { uri: userImage }
                : require('../../assets/images/dummy-user.png')
            }
            style={styles.avatar}
          />
        </TouchableOpacity> */}

      {/* HOME BUTTON */}
      {/* <TouchableOpacity
          style={styles.iconHome}
          onPress={() => navigation.navigate('Property')}
        >
          <AntDesign name="home" size={18} color="#5F9786" />
          <Text style={styles.text}>My Properties</Text>
        </TouchableOpacity> */}
      {/* </View> */}

      {/* BOTTOM SHEETS */}
      {/* <SettingsBottomSheet ref={settingsSheetRef} />
      <NotificationBottomSheet
        ref={notificationSheetRef}
        notifications={notifications}
        readNotifications={readNotifications}
        markAsRead={markAsRead}
      /> */}
    </View>
  );
};

export default Navbar;

const styles = StyleSheet.create({
  container: {
    // flex:1,
    // height: 60,
    paddingHorizontal: wp('4%'),
    // backgroundColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // logoContainer: { flexDirection: 'row', alignItems: 'center' },
  // rightIcons: { flexDirection: 'row', alignItems: 'center' },
  // iconButton: { marginLeft: wp('4%') },
  // iconHome: {
  //   marginLeft: wp('4%'),
  //   borderWidth: 1,
  //   borderColor: '#5F9786',
  //   borderRadius: 5,
  //   padding: 4,
  //   alignItems: 'center',
  // },
  logo: {
    width: wp('2%'),
    height: hp('2%'),
  },
  text: { fontSize: 12, color: '#5F9786' },
  avatarButton: { marginLeft: wp('4%'), borderRadius: 20, overflow: 'hidden' },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  badgeDot: {
    position: 'absolute',
    top: hp('0.4%'),
    right: wp('0.8%'),
    width: wp('2.7%'),
    height: wp('2.7%'),
    borderRadius: wp('1.25%'),
    backgroundColor: '#A07E4A',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
});
