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
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import api from '../api/axiosConfig';
import { useRoute } from '@react-navigation/native';
import MailIcon from '../../assets/images/mail-Icon.svg';
import CallIcon from '../../assets/images/call-Icon.svg';
import AppBackground from '../common/AppBackground';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const ClientDetail = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { propertyId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(null);
  const [userData, setUserData] = useState(null);

  const toggleAccordion = index => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await api.get('/user-app');
        console.log('✅ API Response:', response.data);

        if (response.data?.status && response.data.user) {
          const user = response.data.user;

          setUserData({
            name: user.name,
            image: user.owner_profile,
            address: user.address,
            city: user.location_name,
            state: user.state_name,
            mobile: user.mobile_no,
            email: user.email,
            country: user.country_name,
          });
        }
      } catch (error) {
        console.log('❌ Error:', error.response?.data || error.message);
        Alert.alert('Error', 'Failed to fetch documents.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [propertyId]);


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
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: hp('5%'),
              paddingTop: hp('2%'),
            }}
          >
            <View style={styles.headerSection}>
              <Text style={styles.heading}>Owner Details</Text>
            </View>

            <View style={styles.pictureContainer}>
              <Image
                source={
                  userData?.image
                    ? {
                        uri: userData.image,
                      }
                    : require('../../assets/images/manager.jpeg')
                }
                style={styles.profileImage}
              />
            </View>

            <Text style={styles.clientName}>{userData?.name}</Text>

            <Text style={styles.clientAddress}>
              {userData?.address}, {userData?.city}, {userData?.state},{' '}
              {userData?.country}
            </Text>

            <View style={styles.separator} />

            {/* Assistance Section */}
            <View style={styles.assistanceView}>
              {/* <TouchableOpacity style={styles.emailButton}> */}
              <View style={styles.buttonContent}>
                <MailIcon style={{ width: wp('1%') }} />
                <Text style={styles.emailButtonText}>{userData?.email}</Text>
              </View>
              {/* </TouchableOpacity> */}

              {/* <TouchableOpacity style={styles.phoneButton}> */}
              <View style={styles.buttonContent}>
                <CallIcon style={{ width: wp('1%') }} />
                <Text style={styles.phoneButtonText}>{userData?.mobile}</Text>
              </View>
              {/* </TouchableOpacity> */}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </AppBackground>
  );
};

export default ClientDetail;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
     paddingBottom:hp('5.5%')
  },
  container: { flex: 1, paddingHorizontal: wp('4%') },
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
  subheading: {
    fontSize: wp('3.8%'),
    fontWeight: 'bold',
    color: '#A07E4A',
    marginTop: hp('0.8%'),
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
  },
  clientAddress: {
    color: '#2B4E48',
    fontSize: wp('4.2%'),
    fontWeight: '500',
    marginTop: hp('2%'),
  },
  separator: {
    height: 1,
    backgroundColor: '#C8D8D3',
    width: '100%',
    marginVertical: hp('1.5%'),
    marginTop: hp('3.2%'),
  },
  assistanceView: { marginTop: hp('3%'), gap: hp('2%') },
  assistanceTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginTop: hp('3%'),
  },
  assistanceSubTitle: {
    fontSize: wp('3.8%'),
    fontWeight: '500',
    color: '#5F9786',
    marginBottom: hp('2%'),
  },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  emailButtonText: { color: '#A07E4A', fontWeight: '700', fontSize: wp('4%') },
  phoneButtonText: { color: '#2B4E48', fontWeight: '700', fontSize: wp('4%') },
  emailButton: {},
  phoneButton: {
    marginTop: hp('2%'),
  },
  shimmerHeaderLarge: {
    width: wp('50%'),
    height: hp('3%'),
    borderRadius: 4,
    marginBottom: hp('1%'),
  },
  shimmerHeaderSmall: {
    width: wp('30%'),
    height: hp('2%'),
    borderRadius: 4,
    marginBottom: hp('2%'),
  },
  shimmerChart: {
    width: '100%',
    height: hp('36%'),
    borderRadius: 8,
    marginVertical: hp('3%'),
  },

  logoutButton: {
    marginTop: hp('5%'),
    borderWidth: 1,
    borderColor: '#5F9786',
    backgroundColor: '#6ea795e0',
    paddingVertical: hp('1.6%'),
    borderRadius: wp('3%'),
    alignItems: 'center',
  },

  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2%'),
  },

  logoutText: {
    fontSize: wp('4%'),
    fontWeight: '700',
    color: '#fff',
  },
});
