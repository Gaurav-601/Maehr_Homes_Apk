import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
// Note: Assuming you have wrapped your root component in <SafeAreaProvider>
import { SafeAreaView } from 'react-native-safe-area-context';
import Navbar from '../common/NavBar';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
// Assuming these are correct imports for SVG assets
import Restaurant from '../../assets/images/restaurant.svg';
import Wellness from '../../assets/images/wellness.svg';
import Activities from '../../assets/images/activities.svg';
import Local from '../../assets/images/local-produce.svg';
import api from '../api/axiosConfig';
import { COLORS, FONT_SIZE } from '../theme/Theme';
import { PropertyState } from '../utils/propertyState';
import InternetWrapper from '../common/CheckNet';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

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

const ExploreGoa = ({ route, navigation }) => {
  const { propertyId, unitId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState(null);
  // const selectedUnit = property?.units?.find(u => u.id === unitId);
  const selectedUnit = property?.units?.find(
    u => String(u.id) === String(unitId),
  );

  const isHandoverEnabled = Number(selectedUnit?.handover_status) === 1;

  // ✅ FETCH FUNCTION (bahar rakho)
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
      {/* FIX: Moved SafeAreaView to the outermost layer to protect Navbar and the entire screen content */}
      <AppBackground>
        <SafeAreaView style={styles.safeArea}>
          <Navbar />
          {/* Removed inner SafeAreaView, as the outer one handles padding */}
          {loading ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* ✅ SHIMMER UI SAME */}
              <View style={{ marginTop: hp('4%') }}>
                <ShimmerPlaceholder
                  shimmerColors={shimmerColors}
                  LinearGradient={LinearGradient}
                  style={{
                    width: wp('50%'),
                    height: hp('3.5%'),
                    borderRadius: 6,
                    marginBottom: hp('1.2%'),
                  }}
                />

                <ShimmerPlaceholder
                  shimmerColors={shimmerColors}
                  LinearGradient={LinearGradient}
                  style={{
                    width: wp('25%'),
                    height: hp('2.5%'),
                    borderRadius: 6,
                  }}
                />
              </View>

              <ShimmerPlaceholder
                shimmerColors={shimmerColors}
                LinearGradient={LinearGradient}
                style={{
                  width: '100%',
                  height: hp('30%'),
                  borderRadius: wp('3%'),
                  marginTop: hp('3%'),
                }}
              />

              <View style={{ marginTop: hp('4%') }}>
                {[1, 2].map(row => (
                  <View
                    key={row}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginBottom: hp('2.5%'),
                    }}
                  >
                    {[1, 2].map(col => (
                      <View
                        key={col}
                        style={{
                          width: '48%',
                          alignItems: 'center',
                        }}
                      >
                        <ShimmerPlaceholder
                          shimmerColors={shimmerColors}
                          LinearGradient={LinearGradient}
                          style={{
                            width: wp('15%'),
                            height: wp('15%'),
                            borderRadius: 100,
                          }}
                        />

                        <ShimmerPlaceholder
                          shimmerColors={shimmerColors}
                          LinearGradient={LinearGradient}
                          style={{
                            width: wp('28%'),
                            height: hp('2%'),
                            borderRadius: 6,
                            marginTop: hp('1.5%'),
                          }}
                        />
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : property ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{ marginTop: hp('2%') }}
              >
                <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
              </TouchableOpacity>
              <View style={styles.headerSection}>
                <View>
                  <Text style={styles.heading}>Local Picks</Text>
                </View>
              </View>

              {/* ✅ Grid Section */}
              {/* <View style={styles.gridWrapper}> */}
              <View style={{ marginTop: hp('2%') }}>
                <MenuItem
                  icon={Restaurant}
                  title="Restaurants"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'restaurants',
                    })
                  }
                />

                <MenuItem
                  icon={Wellness}
                  title="Wellness"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'wellness',
                    })
                  }
                />

                <MenuItem
                  icon={Activities}
                  title="Activities"
                  gradient={['#FFFFFF', '#EEE4D5']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'activities',
                    })
                  }
                />

                <MenuItem
                  icon={Local}
                  title="Local Produce"
                  gradient={['#FFFFFF', '#D4E8E2']}
                  onPress={() =>
                    navigation.navigate('CommonListScreen', {
                      propertyId,
                      unitId,
                      propertyName: property.name,
                      unitName: selectedUnit?.unit_name,
                      type: 'localProduce',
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
          =
        </SafeAreaView>
      </AppBackground>
    </InternetWrapper>
  );
};

export default ExploreGoa;

const styles = StyleSheet.create({
  // New style for the outer SafeAreaView
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },
  // Renamed and adjusted style for the LinearGradient
  gradientBackground: {
    flex: 1,
    paddingHorizontal: wp('4%'),
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    // Removed marginTop: hp('4.5%') because SafeAreaView already handles the space
    marginVertical: hp('2%'),
  },
  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: 'bold',
    color: COLORS.primaryLight,
  },
  unitText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginTop: hp('0.8%'),
  },
  subheading: {
    fontSize: FONT_SIZE.sm,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginTop: hp('0.8%'),
  },
  image: {
    width: '100%',
    height: hp('30%'),
    borderRadius: wp('3%'),
    resizeMode: 'cover',
    marginTop: hp('1%'),
  },
  gridWrapper: { marginTop: hp('0%'), borderRadius: wp('3%') },
  gridRow: { flexDirection: 'row' },
  gridItem: {
    width: '50%',
    paddingVertical: hp('3%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  borderRight: { borderRightWidth: 1, borderRightColor: '#D4E8E2' },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: '#D4E8E2' },
  borderTop: { borderTopWidth: 1, borderTopColor: '#D4E8E2' },
  iconCircle: {
    backgroundColor: '#FFF6E9',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
    width: wp('15%'),
    height: hp('7%'),
  },
  gridText: {
    marginTop: hp('2.3%'),
    textAlign: 'center',
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  logo: {
    width: wp('3%'),
  },
  menuItem: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingVertical: hp('1.5%'),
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
