// NotificationBottomSheet.js
import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Animated, Dimensions, ScrollView } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Leaf from '../../assets/images/leaf.svg';
import { useNavigation } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const { height } = Dimensions.get('window');

const NotificationBottomSheet = forwardRef(({ notifications = [], readNotifications = [], markAsRead = () =>{} }, ref) => {
  const [visible, setVisible] = useState(false);
  const translateY = useRef(new Animated.Value(height)).current;
  const navigation = useNavigation();

  const navbarHeight = hp('8%');
  const sheetHeight = height * 0.9 + navbarHeight;

  useImperativeHandle(ref, () => ({
    expand: () => openSheet(),
    close: () => closeSheet(),
  }));

  const openSheet = () => {
    setVisible(true);
    Animated.timing(translateY, {
      toValue: height - sheetHeight,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  const handlePress = notification => {
    // Mark as read
    markAsRead(notification.id);

    // Navigate
    closeSheet();
    navigation.navigate('NotificationDetail', { notification });
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={closeSheet}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeSheet} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY }], height: sheetHeight, top: navbarHeight }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Notifications</Text>
        </View>

        <View style={styles.contentContainer}>
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {notifications?.length || 0 ? (
              notifications.map((notification, index) => {
                // Ensure id type match
                const isRead = readNotifications.some(id => Number(id) === Number(notification.id));

                return (
                  <TouchableOpacity
                    key={`${notification.id}-${index}`}
                    style={[styles.notificationItem, !isRead && styles.unreadNotification]}
                    onPress={() => handlePress(notification)}
                  >
                    <View style={styles.notificationContent}>
                      <Text style={[styles.notificationTitle, !isRead && styles.unreadTitle]}>
                        {notification.title}
                      </Text>
                      <Text style={styles.notificationDate}>{notification.created_at}</Text>
                      <Text style={styles.notificationMessage}>
                        {typeof notification.message === 'object' ? JSON.stringify(notification.message) : notification.message}
                      </Text>
                      {notification.propertyName && <Text style={styles.propertyName}>{notification.propertyName}</Text>}
                    </View>
                    <MaterialIcons name="keyboard-arrow-right" size={wp('6%')} color="#FFFFFF" />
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
            <Leaf width={wp('25%')} height={hp('12%')} style={styles.shellImage} />
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
});

export default NotificationBottomSheet;

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  sheet: { position: 'absolute', width: '100%', backgroundColor: '#EEFBF7', overflow: 'hidden' },
  header: { backgroundColor: '#EEFBF7', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: hp('2%'), paddingHorizontal: wp('5%'), borderBottomWidth: wp('0.25%'), borderBottomColor: '#E8E8E8' },
  title: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#5F9786' },
  contentContainer: { flex: 1, backgroundColor: '#5F9786', borderTopLeftRadius: wp('4%'), borderTopRightRadius: wp('4%'), overflow: 'hidden' },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: hp('15%') },
  notificationItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: hp('2.5%'), borderBottomWidth: wp('0.25%'), borderBottomColor: 'rgba(255,255,255,0.3)', marginHorizontal: wp('3%'), marginBottom: hp('1%'), borderRadius: wp('2%'), paddingHorizontal: wp('2%'), backgroundColor: 'transparent' },
  notificationContent: { flex: 1, marginRight: wp('3%') },
  notificationTitle: { fontSize: wp('4.5%'), color: '#D4E8E2', fontWeight: '500', marginBottom: hp('0.5%') },
  notificationDate: { fontSize: wp('3.5%'), color: 'rgba(255,255,255,0.9)', marginBottom: hp('1%'), fontWeight: '500' },
  notificationMessage: { fontSize: wp('3.8%'), color: '#D4E8E2', lineHeight: hp('2.5%'), fontWeight: '400' },
  propertyName: { marginTop: hp('0.5%'), fontSize: wp('3.5%'), color: '#fff', opacity: 0.9 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: hp('10%') },
  emptyText: { fontSize: wp('4.5%'), color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  shellContainer: { position: 'absolute', bottom: hp('10%'), right: wp('5%'), alignItems: 'flex-end' },
  shellImage: { opacity: 0.7 },
  unreadNotification: { backgroundColor: '#cacfce4b', borderWidth: 1, borderColor: '#FFFFFF', borderRadius: wp('2%'), paddingHorizontal: wp('2%') },
  unreadTitle: { fontWeight: 'bold', color: '#FFFFFF' },
});
