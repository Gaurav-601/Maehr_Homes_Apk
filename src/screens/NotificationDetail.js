import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Icon from 'react-native-vector-icons/AntDesign';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../api/axiosConfig';
import AppBackground from '../common/AppBackground';

const NotificationDetail = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { notification } = route.params || {};

  const [userProperties, setUserProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!notification) return;

    const fetchUserProperties = async () => {
      try {
        setLoading(true);
        const response = await api.get('/user-app');
        if (response.data?.status && response.data.user) {
          setUserProperties(response.data.user.properties || []);
        } else {
          Alert.alert('Error', 'Unable to fetch properties.');
        }
      } catch (error) {
        console.log(error.response?.data || error.message);
        Alert.alert('Error', 'Failed to load properties.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserProperties();
  }, [notification]);

  if (!notification) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No notification data found.</Text>
      </View>
    );
  }

  const unitId = Array.isArray(notification.unit_id) ? notification.unit_id[0] : notification.unit_id;

  const notificationType = (notification.notification_type || '').toLowerCase().trim();


  let matchedProperty = null;
  let matchedUnitId = null;

  userProperties.forEach(prop => {
    if (prop.units) {
      const matchedUnit = prop.units.find(u => u.id === unitId);
      if (matchedUnit) {
        matchedProperty = prop;
        matchedUnitId = matchedUnit.id;
      }
    }
  });

  console.log('Matched property:', matchedProperty);
  console.log('Matched unitId:', matchedUnitId);
  console.log('Notification type:', notificationType);

  const propertyId = matchedProperty?.id;

// const handleActionPress = () => {
//   if (!propertyId || !matchedUnitId) {
//     Alert.alert('Info', 'Property or Unit not found for this notification.');
//     return;
//   }

//   if (notificationType.includes('progress')) {
//     navigation.navigate('Home', {
//       screen: 'ProgressScreen',
//       params: { propertyId, unitId: matchedUnitId },
//     });
//     return;
//   }

//   if (
//     notificationType.includes('receipt') ||
//     notificationType.includes('payment') ||
//     notificationType.includes('demand')
//   ) {
//     navigation.navigate('Home', {
//       screen: 'PaymentScreen',
//       params: { propertyId, unitId: matchedUnitId },
//     });
//     return;
//   }

//   if (notificationType.includes('document')) {
//     navigation.navigate('Home', {
//       screen: 'DocumentScreen',
//       params: { propertyId, unitId: matchedUnitId },
//     });
//     return;
//   }

//   Alert.alert('Info', 'No action available for this notification.');
// };

const handleActionPress = () => {
  if (!propertyId || !matchedUnitId) {
    Alert.alert('Info', 'Property or Unit not found for this notification.');
    return;
  }

  let targetScreen = null;

  if (notificationType.includes('progress')) {
    targetScreen = 'ProgressScreen';
  } else if (
    notificationType.includes('receipt') ||
    notificationType.includes('payment') ||
    notificationType.includes('demand')
  ) {
    targetScreen = 'PaymentScreen';
  } else if (notificationType.includes('document')) {
    targetScreen = 'DocumentScreen';
  }

  if (!targetScreen) {
    Alert.alert('Info', 'No action available for this notification.');
    return;
  }

  navigation.navigate('Home', {
    screen: targetScreen,
    params: { propertyId, unitId: matchedUnitId },
  });
};
 
  const showAction = 
    notificationType.includes('progress') ||
    notificationType.includes('receipt') ||
    notificationType.includes('payment') ||
    notificationType.includes('demand') ||
    notificationType.includes('document');

  // Set button text based on notification type
  const getButtonText = () => {
    if (notificationType.includes('progress')) return 'View Progress';
    if (notificationType.includes('receipt')) return 'View Receipt';
    if (notificationType.includes('payment')) return 'View Payment';
    if (notificationType.includes('demand')) return 'View Demand';
    if (notificationType.includes('document')) return 'View Documents';
    return 'View Details';
  };

  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <Text style={{ color: '#5F9786', fontSize: wp('4%') }}>Loading...</Text>
      </View>
    );
  }

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrowleft" size={wp('6%')} color="#5F9786" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification Detail</Text>
        <View style={{ width: wp('6%') }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.date}>{notification.created_at}</Text>

        <View style={styles.separator} />
        <Text style={styles.message}>{notification.message}</Text>

        {showAction && (
          <TouchableOpacity style={styles.actionButton} onPress={handleActionPress}>
            <Text style={styles.actionText}>{getButtonText()}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
    </SafeAreaView>
    </AppBackground>
  );
};

export default NotificationDetail;

const styles = StyleSheet.create({
   safeArea: { 
     flex: 1,
    backgroundColor: 'transparent',
    // paddingHorizontal: wp('4%'),
    // paddingBottom: hp('5.5%'),
  },
  container: { flex: 1, backgroundColor: '#EEFBF7', paddingTop: hp('3%') },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.5%'),
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  backButton: { padding: wp('1.5%') },
  headerTitle: { fontSize: wp('4.8%'), color: '#5F9786', fontWeight: 'bold' },
  content: { flex: 1, backgroundColor: '#5F9786', borderTopLeftRadius: wp('4%'), borderTopRightRadius: wp('4%'), paddingHorizontal: wp('5%'), paddingTop: hp('3%') },
  title: { fontSize: wp('5.5%'), fontWeight: '700', color: '#FFFFFF', marginBottom: hp('0.8%') },
  date: { fontSize: wp('3.5%'), color: '#FFFFFF', marginBottom: hp('2%') },
  separator: { height: 1, backgroundColor: '#B0CFC4', marginBottom: hp('2%') },
  message: { fontSize: wp('4.2%'), lineHeight: hp('3%'), color: '#FFFFFF', marginBottom: hp('2.5%') },
  actionButton: { backgroundColor: '#EEFBF7', paddingVertical: hp('1.8%'), borderRadius: wp('3%'), alignItems: 'center', marginBottom: hp('5%') },
  actionText: { color: '#5F9786', fontSize: wp('4.3%'), fontWeight: 'bold' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: wp('4.5%'), color: '#7F8C8D' },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
