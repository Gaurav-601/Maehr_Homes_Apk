import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';

import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import Airport from '../../assets/images/airport.svg';
import Groceries from '../../assets/images/groceries.svg';
import Laundry from '../../assets/images/laundry.svg';
import Taxi from '../../assets/images/taxi.svg';

import api from '../api/axiosConfig';
import { COLORS, FONT_SIZE } from '../theme/Theme';

import InternetWrapper from '../common/CheckNet';
import AppBackground from '../common/AppBackground';


/* ---------- MENU ITEM COMPONENT ---------- */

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


/* ---------- MAIN SCREEN ---------- */

const ServiceScreen = ({ route, navigation }) => {
  const { mobileNo, propertyId, unitId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState(null);

  const selectedUnit = property?.units?.find(
    u => String(u.id) === String(unitId),
  );

  const fetchPropertyDetail = async () => {
    try {
      setLoading(true);

      const response = await api.get('/user-app');

      if (response.data?.status && response.data.user) {
        const allProperties = response.data.user.properties || [];
        const selectedProperty = allProperties.find(p => p.id === propertyId);

        if (selectedProperty) {
          setProperty(selectedProperty);
        } else {
          Alert.alert('Not Found', 'Property details not found.');
        }
      } else {
        Alert.alert('Error', 'Unable to fetch property data.');
      }
    } catch (error) {
      console.log(error.response?.data || error.message);
      Alert.alert('Error', 'Failed to load property details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPropertyDetail();
  }, [propertyId]);

  const shimmerColors = ['#e8fdf4', '#d1f2e4', '#e8fdf4'];

  return (
    <InternetWrapper onRefresh={fetchPropertyDetail}>
      <AppBackground>
        <SafeAreaView style={styles.safeArea}>

          {loading ? (
            <ScrollView showsVerticalScrollIndicator={false}>

              <View style={{ marginTop: hp('4%') }}>
                <ShimmerPlaceholder
                  shimmerColors={shimmerColors}
                  LinearGradient={LinearGradient}
                  style={{
                    width: wp('40%'),
                    height: hp('3.5%'),
                    borderRadius: 6,
                  }}
                />
              </View>

              {[1, 2, 3, 4].map(i => (
                <ShimmerPlaceholder
                  key={i}
                  shimmerColors={shimmerColors}
                  LinearGradient={LinearGradient}
                  style={{
                    width: '100%',
                    height: hp('7%'),
                    borderRadius: wp('3%'),
                    marginTop: hp('2%'),
                  }}
                />
              ))}

            </ScrollView>
          ) : property ? (
            <ScrollView showsVerticalScrollIndicator={false}>

              {/* BACK BUTTON */}

              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{ marginTop: hp('2%') }}
              >
                <MaterialIcons
                  name="arrow-back"
                  size={24}
                  color="#2B4E48"
                />
              </TouchableOpacity>


              {/* HEADER */}

              <View style={styles.headerSection}>
                <Text style={styles.heading}>Services</Text>
              </View>


              {/* SERVICE LIST */}

              <View style={{ marginTop: hp('2%') }}>

                <MenuItem
                  icon={Airport}
                  title="Airport Pickup"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('AirportPickup', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      mobileNo,
                    })
                  }
                />

                <MenuItem
                  icon={Groceries}
                  title="Groceries"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'groceries',
                    })
                  }
                />

                <MenuItem
                  icon={Laundry}
                  title="Laundry"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'laundry',
                    })
                  }
                />

                <MenuItem
                  icon={Taxi}
                  title="Taxi"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'taxi',
                    })
                  }
                />

              </View>

            </ScrollView>
          ) : (
            <View style={{ marginTop: hp('10%'), alignItems: 'center' }}>
              <Text style={{ color: '#2B4E48', fontSize: wp('4%') }}>
                Property not found
              </Text>
            </View>
          )}

        </SafeAreaView>
      </AppBackground>
    </InternetWrapper>
  );
};

export default ServiceScreen;


/* ---------- STYLES ---------- */

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },

  headerSection: {
    marginVertical: hp('2%'),
  },

  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: 'bold',
    color: COLORS.primaryLight,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: hp('1.6%'),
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

});