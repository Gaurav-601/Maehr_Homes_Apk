import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Leaf from '../../assets/images/leaf.svg';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import api from '../api/axiosConfig';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import AppBackground from '../common/AppBackground';
import { SafeAreaView } from 'react-native-safe-area-context';

const NotificationScreen = ({ onNotificationsSeen }) => {
  const navigation = useNavigation();

  const [notifications, setNotifications] = useState([]);
  const [readNotifications, setReadNotifications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    initializeData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadReadNotifications();
    }, [])
  );

  const initializeData = async () => {
    await loadReadNotifications();
    await fetchNotifications();
  };

  const loadReadNotifications = async () => {
    try {
      const saved = await AsyncStorage.getItem('readNotifications');
      const parsed = saved ? JSON.parse(saved) : [];
      setReadNotifications(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.log('Read notifications load error:', error.message);
      setReadNotifications([]);
    }
  };

  const markAsRead = async id => {
    if (readNotifications.includes(id)) return;

    const updated = [...readNotifications, id];
    setReadNotifications(updated);
    await AsyncStorage.setItem('readNotifications', JSON.stringify(updated));
  };

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/user-app');
      const user = response.data?.user;

      const userNotifications = Array.isArray(user?.notifications)
        ? user.notifications
        : [];

      const propertyNotifications = [];
      const userProperties = Array.isArray(user?.properties)
        ? user.properties
        : [];

      userProperties.forEach(property => {
        const propertyNotifs = Array.isArray(property?.notifications)
          ? property.notifications
          : [];

        propertyNotifs.forEach(n => {
          propertyNotifications.push({
            ...n,
            propertyName: property?.name,
          });
        });
      });

      const merged = [...userNotifications, ...propertyNotifications];

      const unique = merged.filter(
        (v, i, a) => a.findIndex(t => t.id === v.id) === i,
      );

      unique.sort((a, b) => {
        const dateA = new Date(a?.created_at || 0);
        const dateB = new Date(b?.created_at || 0);
        return dateB - dateA;
      });

      setNotifications(unique);
    } catch (err) {
      console.log('Notification error:', err.message);
      setNotifications([]);
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await loadReadNotifications();
      await fetchNotifications();
    } catch (error) {
      console.log('Refresh error:', error.message);
    } finally {
      setRefreshing(false);
    }
  };

  const handlePress = async notification => {
    await markAsRead(notification.id);
    onNotificationsSeen && onNotificationsSeen();
    navigation.navigate('NotificationDetail', { notification });
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Notifications</Text>
          </View>

          <View style={styles.contentContainer}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor="#FFFFFF"
                  colors={['#2B4E48']}
                />
              }
            >
              {notifications.length > 0 ? (
                notifications.map((notification, index) => {
                  const isRead = readNotifications.includes(notification.id);

                  return (
                    <TouchableOpacity
                      key={`${notification.id}-${index}`}
                      style={[
                        styles.notificationItem,
                        !isRead && styles.unreadNotification,
                      ]}
                      onPress={() => handlePress(notification)}
                    >
                      <View style={styles.notificationContent}>
                        <Text
                          style={[
                            styles.notificationTitle,
                            !isRead && styles.unreadTitle,
                          ]}
                        >
                          {notification.title}
                        </Text>

                        <Text style={styles.notificationDate}>
                          {notification.created_at}
                        </Text>

                        <Text style={styles.notificationMessage}>
                          {notification.message}
                        </Text>

                        {notification.propertyName && (
                          <Text style={styles.propertyName}>
                            {notification.propertyName}
                          </Text>
                        )}
                      </View>

                      <MaterialIcons
                        name="keyboard-arrow-right"
                        size={wp('6%')}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  );
                })
              ) : (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No notifications</Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.shellContainer}>
              <Leaf
                width={wp('25%')}
                height={hp('12%')}
                style={styles.shellImage}
              />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </AppBackground>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    flex: 1,
    backgroundColor: '#EEFBF7',
  },
  header: {
    backgroundColor: '#EEFBF7',
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('5%'),
    borderBottomWidth: wp('0.25%'),
    borderBottomColor: '#E8E8E8',
  },
  title: {
    fontSize: wp('5.5%'),
    fontWeight: 'bold',
    color: '#5F9786',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#5F9786',
    borderTopLeftRadius: wp('4%'),
    borderTopRightRadius: wp('4%'),
    overflow: 'hidden',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: hp('15%'),
  },
  notificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: hp('2.5%'),
    borderBottomWidth: wp('0.25%'),
    borderBottomColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: wp('3%'),
    marginBottom: hp('1%'),
    borderRadius: wp('2%'),
    paddingHorizontal: wp('2%'),
    backgroundColor: 'transparent',
  },
  notificationContent: {
    flex: 1,
    marginRight: wp('3%'),
  },
  notificationTitle: {
    fontSize: wp('4.5%'),
    color: '#D4E8E2',
    fontWeight: '500',
    marginBottom: hp('0.5%'),
  },
  notificationDate: {
    fontSize: wp('3.5%'),
    color: 'rgba(255,255,255,0.9)',
    marginBottom: hp('1%'),
    fontWeight: '500',
  },
  notificationMessage: {
    fontSize: wp('3.8%'),
    color: '#D4E8E2',
    lineHeight: hp('2.5%'),
    fontWeight: '400',
  },
  propertyName: {
    marginTop: hp('0.5%'),
    fontSize: wp('3.5%'),
    color: '#fff',
    opacity: 0.9,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: hp('10%'),
  },
  emptyText: {
    fontSize: wp('4.5%'),
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
  },
  shellContainer: {
    position: 'absolute',
    bottom: hp('10%'),
    right: wp('5%'),
    alignItems: 'flex-end',
  },
  shellImage: {
    opacity: 0.7,
  },
  unreadNotification: {
    backgroundColor: '#cacfce4b',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: wp('2%'),
  },
  unreadTitle: {
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});