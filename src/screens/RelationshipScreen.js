import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Navbar from '../common/NavBar';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Entypo from 'react-native-vector-icons/Entypo';
import api from '../api/axiosConfig';
import { useRoute } from '@react-navigation/native';
import AppBackground from '../common/AppBackground';

const RelationshipScreen = () => {
  const route = useRoute();
  const { propertyId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [manager, setManager] = useState(null);

  useEffect(() => {
    fetchManager();
  }, []);

  const fetchManager = async () => {
    try {
      setLoading(true);
      const response = await api.get('/managerUser', {
        params: { property_id: propertyId },
      });

      console.log('manager', response);
      if (response.data?.status && response.data?.manager) {
        setManager(response.data.manager);
      } else {
        Alert.alert('No Data', 'Manager details not found.');
      }
    } catch (error) {
      console.log(
        'Error fetching manager:',
        error.response?.data || error.message,
      );
      Alert.alert('Error', 'Unable to fetch manager details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppBackground>
    <SafeAreaView style={styles.safeArea}>
      <Navbar />
          {loading ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ marginTop: hp('4%') }}
            >
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerHeaderLarge}
              />
              {Array.from({ length: 3 }).map((_, i) => (
                <ShimmerPlaceholder
                  LinearGradient={LinearGradient}
                  key={i}
                  style={{
                    width: `${70 - i * 10}%`,
                    height: hp('2%'),
                    borderRadius: 4,
                    marginBottom: hp('1%'),
                  }}
                />
              ))}
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerChart}
              />
              {Array.from({ length: 5 }).map((_, index) => (
                <ShimmerPlaceholder
                  LinearGradient={LinearGradient}
                  key={index}
                  style={{
                    width: '100%',
                    height: hp('4%'),
                    borderRadius: 4,
                    marginBottom: hp('1.5%'),
                  }}
                />
              ))}
            </ScrollView>
          ) : manager ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: hp('5%'),
                paddingTop: hp('2%'),
              }}
            >
              <View style={styles.headerSection}>
                <Text style={styles.heading}>Relationship Manager</Text>
              </View>

              <View style={styles.pictureContainer}>
                <Image
                  source={
                    manager?.picture
                      ? { uri: manager.picture }
                      : require('../../assets/images/manager.jpeg')
                  }
                  style={styles.profileImage}
                />
              </View>

              <Text style={styles.clientName}>{manager.name || '—'}</Text>

              <Text style={styles.clientAddress}>
                {manager.bio ||
                  'Every stage is executed with meticulous attention to detail and adherence to the highest standards of excellence.'}
              </Text>

              <View style={styles.separator} />

              <View style={styles.assistanceView}>
                <TouchableOpacity
                  style={styles.emailButton}
                  onPress={() =>
                    Linking.openURL(
                      `mailto:${manager.email || 'info@maehrhomes.com'}`,
                    )
                  }
                >
                  <View style={styles.buttonContent}>
                    <Entypo name="mail" size={wp('5%')} color="#fff" />
                    <Text style={styles.emailButtonText}>
                      {manager.email || 'info@maehrhomes.com'}
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.phoneButton}
                  onPress={() =>
                    Linking.openURL(
                      `tel:${manager.mobile || '+91 XXXXXXXXXXX'}`,
                    )
                  }
                >
                  <View style={styles.buttonContent}>
                    <Ionicons name="call" size={wp('5%')} color="#fff" />
                    <Text style={styles.phoneButtonText}>
                      {manager.mobile || '+91 XXXXXXXXXXX'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : (
            <View style={{ marginTop: hp('10%'), alignItems: 'center' }}>
              <Text style={{ color: '#2B4E48', fontSize: wp('4%') }}>
                Manager details not available
              </Text>
            </View>
          )}
      </SafeAreaView>
    </AppBackground>
  );
};

export default RelationshipScreen;

const styles = StyleSheet.create({
   safeArea: { 
    flex: 1, 
     backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom:hp('5.5%')
  },
  // container: { flex: 1, paddingHorizontal: wp('4%') },
  headerSection: {
    marginTop: hp('4.5%'),
    marginVertical: hp('2%'),
    paddingBottom: hp('3%'),
    borderColor: '#D4E8E2',
    borderBottomWidth: 1,
  },
  heading: {
    fontSize: wp('6.7%'),
    fontWeight: 'bold',
    color: '#2B4E48',
  },
  pictureContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: hp('2%'),
  },
  profileImage: {
    width: wp('50%'),
    height: wp('50%'),
    borderRadius: wp('25%'),
    resizeMode: 'cover',
  },
  clientName: {
    color: '#A07E4A',
    fontSize: hp('2.5%'),
    fontWeight: '500',
    marginTop: hp('1%'),
    textAlign: 'center',
  },
  clientAddress: {
    color: '#2B4E48',
    fontSize: wp('4.2%'),
    fontWeight: '400',
    marginTop: hp('2%'),
    textAlign: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#C8D8D3',
    width: '100%',
    marginVertical: hp('1.5%'),
    marginTop: hp('3.2%'),
  },
  assistanceView: { marginTop: hp('3%') },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  emailButtonText: { color: '#fff', fontWeight: '700', fontSize: wp('4%') },
  phoneButtonText: { color: '#fff', fontWeight: '700', fontSize: wp('4%') },
  emailButton: {
    backgroundColor: '#A07E4A',
    paddingVertical: hp('1.5%'),
    borderRadius: 5,
    marginBottom: hp('1.5%'),
    paddingHorizontal: wp('2.5%'),
  },
  phoneButton: {
    backgroundColor: '#2B4E48',
    paddingVertical: hp('1.5%'),
    borderRadius: 5,
    paddingHorizontal: wp('2.5%'),
    flexDirection: 'row',
    gap: wp('2%'),
    alignItems: 'center',
  },
  shimmerHeaderLarge: {
    width: wp('50%'),
    height: hp('3%'),
    borderRadius: 4,
    marginBottom: hp('1%'),
  },
  shimmerChart: {
    width: '100%',
    height: hp('36%'),
    borderRadius: 8,
    marginVertical: hp('3%'),
  },
});
