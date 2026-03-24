import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';

import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import Payments from '../../assets/images/handover/Payments.svg';
import Revenue from '../../assets/images/handover/Revenue.svg';
import Dates from '../../assets/images/handover/Dates.svg';
import Services from '../../assets/images/handover/Services.svg';
import Cleaning from '../../assets/images/handover/Cleaning.svg';
import ExploreGoa from '../../assets/images/handover/Explore-Goa.svg';
import Sustainability from '../../assets/images/handover/Sustainability.svg';

import Progress from '../../assets/images/progress.svg';
import Payment from '../../assets/images/payment.svg';
import Docs from '../../assets/images/docs.svg';
import Handover from '../../assets/images/handover.svg';

import api from '../api/axiosConfig';
import { COLORS } from '../theme/Theme';
import AppBackground from '../common/AppBackground';
import Navbar from '../common/NavBar';

const MenuItem = ({ icon: Icon, title, onPress, gradient }) => {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
      <LinearGradient colors={gradient} style={styles.menuItem}>
        <View style={styles.menuLeft}>
          <Icon width={22} height={22} />
          <Text style={styles.menuText}>{title}</Text>
        </View>

        <MaterialIcons name="chevron-right" size={24} color="#3A5F5A" />
      </LinearGradient>
    </TouchableOpacity>
  );
};

const PropertyDetail = ({ route, navigation }) => {
  const { propertyId, unitId, property_unique_id } = route.params || {};

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userMobile, setUserMobile] = useState(null);

  const selectedUnit = property?.units?.find(
    u => String(u.id) === String(unitId),
  );

  const isHandoverEnabled =
    selectedUnit && Number(selectedUnit?.handover_status) === 1;

  const fetchPropertyDetail = async () => {
    try {
      const response = await api.get('/user-app');

      if (response.data?.status && response.data.user) {
        const user = response.data.user;

        setUserMobile(user.mobile_no);

        const allProperties = user.properties || [];

        const selectedProperty = allProperties.find(p => p.id === propertyId);

        if (selectedProperty) {
          setProperty(selectedProperty);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load property');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPropertyDetail();
  }, []);

  if (loading) {
    return (
      <AppBackground>
        <SafeAreaView style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </SafeAreaView>
      </AppBackground>
    );
  }

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <Navbar />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: wp('1%') }}
        >
          {/* PROPERTY IMAGE */}

          <View style={styles.imageCard}>
            <Image
              source={
                property?.image
                  ? { uri: property.image }
                  : require('../../assets/images/property01.png')
              }
              style={styles.propertyImage}
            />

            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.imageGradient}
            />

            <View style={styles.imageOverlay}>
              <Text style={styles.propertyTitle}>
                {property?.name || 'Villa Amelia'}
              </Text>

              <View style={styles.locationTag}>
                <Text style={styles.locationText}>
                  {property?.location || 'ANJUNA'}
                </Text>
              </View>
            </View>
          </View>

          {/* MENU */}

          <View style={{ marginTop: hp('3%') }}>
            {isHandoverEnabled ? (
              <>
                <MenuItem
                  icon={Payments}
                  title="Payments"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('PostHandoverPayment', {
                      propertyId,
                      unitId,
                      // property_unique_id,
                    })
                  }
                />

                <MenuItem
                  icon={Revenue}
                  title="Revenue"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('Revenue', {
                      propertyId,
                      unitId,
                      property_unique_id
                    })
                  }
                />

                <MenuItem
                  icon={Dates}
                  title="Block Dates"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('BlockDate', {
                      propertyId,
                      unitId,
                    })
                  }
                />

                <MenuItem
                  icon={Services}
                  title="Services"
                   gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('ServiceScreen', {
                      propertyId,
                      unitId,
                      mobileNo: userMobile,
                    })
                  }
                />

                <MenuItem
                  icon={Cleaning}
                  title="Cleaning"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('CleaningScreen', {
                      propertyId,
                      unitId,
                    })
                  }
                />

                <MenuItem
                  icon={ExploreGoa}
                  title="Local Picks"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('ExploreGoa', {
                      propertyId,
                      unitId,
                    })
                  }
                />

                <MenuItem
                  icon={Sustainability}
                  title="Sustainability"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('SustainbilityScreen', {
                      propertyId,
                      unitId,
                    })
                  }
                />
              </>
            ) : (
              <>
                <MenuItem
                  icon={Progress}
                  title="Construction"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('ProgressScreen', {
                      propertyId,
                      unitId,
                    })
                  }
                />

                <MenuItem
                  icon={Payment}
                  title="Payments"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('PaymentScreen', {
                      propertyId,
                      unitId,
                    })
                  }
                />

                <MenuItem
                  icon={Docs}
                  title="Agreements"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('DocumentScreen', {
                      propertyId,
                      unitId,
                    })
                  }
                />

                <MenuItem
                  icon={Handover}
                  title="Possession"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('HandOverScreen', {
                      propertyId,
                      unitId,
                    })
                  }
                />
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

export default PropertyDetail;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1, 
     backgroundColor: 'transparent',
     paddingHorizontal: wp('2%'), 
     paddingBottom:hp('5.5%')
  },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp('1%'),
    paddingHorizontal: wp('4%'),
    borderRadius: wp('3%'),
    marginBottom: hp('1.6%'),
  },

  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  menuText: {
    fontSize: wp('4%'),
    fontWeight: '600',
    color: '#2B4E48',
  },

  imageCard: {
    width: '100%',
    height: hp('28%'),
    borderRadius: wp('4%'),
    overflow: 'hidden',
  },

  propertyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    marginTop:hp('1%')
  },

  imageGradient: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: '40%',
  },

  imageOverlay: {
    position: 'absolute',
    bottom: hp('2%'),
    left: wp('4%'),
    right: wp('4%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  propertyTitle: {
    fontSize: wp('5.5%'),
    fontWeight: 'bold',
    color: COLORS.white,
  },

  locationTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.77)',
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('0.6%'),
    borderRadius: wp('6%'),
  },

  locationText: {
    fontSize: wp('3.2%'),
    fontWeight: '700',
    color: COLORS.secondary,
  },
});