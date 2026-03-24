import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
// Note: Assuming you have wrapped your root component in <SafeAreaProvider>
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import Entypo from 'react-native-vector-icons/Entypo';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import api from '../api/axiosConfig';
import Navbar from '../common/NavBar';
import { COLORS, FONT_SIZE } from '../theme/Theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import InternetWrapper from '../common/CheckNet';
import AppBackground from '../common/AppBackground';

const MyPropertiesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [propertyUnits, setPropertyUnits] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const shimmerColors = ['#e8fdf4', '#d1f2e4', '#e8fdf4'];

  const fetchProperties = async (isPullToRefresh = false) => {
    try {
      if (isPullToRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get('/user-app');

      console.log('response', response);

      if (response.data?.user?.status === 0) {
        await AsyncStorage.removeItem('token');

        Alert.alert(
          'Inactive Account',
          'You are an inactive user. Please contact support.',
          [
            {
              text: 'OK',
              onPress: () => navigation.replace('Login'),
            },
          ],
        );

        return;
      }

      if (response.data?.status && response.data.user) {
        const user = response.data.user;

        const properties = user.properties || [];
        const unitsList = properties.flatMap(property =>
          property.units.map(unit => ({
            ...unit,
            property_unique_id: unit.property_unique_id,
            property,
          })),
        );
        setPropertyUnits(unitsList);

        const userNotifications = user.notifications || [];
        setNotifications(userNotifications);
      }
    } catch (error) {
      console.log(error.response?.data || error.message);
      Alert.alert('Error', 'Failed to fetch data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const onRefresh = useCallback(() => {
    fetchProperties(true);
  }, []);

  const renderItem = ({ item }) => {
    const property = item.property;
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate('PropertyDetail', {
            propertyId: property.id,
            unitId: item.id,
            property_unique_id: item.property_unique_id,
          })
        }
      >
        <Image
          source={
            property?.image
              ? {
                  uri: property.image,
                }
              : require('../../assets/images/property01.png')
          }
          style={styles.image}
        />

        <View style={styles.infoContainer}>
          <View>
            <Text style={styles.name}>
              {property.name} - {item.unit_name}
            </Text>
            <Text style={styles.location}>{property.location}</Text>
          </View>
          <Entypo name="chevron-right" size={wp('6%')} color="#2B4E48" />
        </View>
      </TouchableOpacity>
    );
  };

  const renderSkeleton = () => (
    <View>
      {[1, 2, 3].map((_, index) => (
        <View key={index} style={styles.card}>
          <ShimmerPlaceholder
            shimmerColors={shimmerColors}
            LinearGradient={LinearGradient}
            style={styles.image}
          />
          <View style={styles.infoContainer}>
            <View>
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={{
                  width: wp('40%'),
                  height: hp('2%'),
                  borderRadius: wp('2%'),
                  marginTop: hp('1%'),
                }}
              />
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={{
                  width: wp('30%'),
                  height: hp('1.5%'),
                  borderRadius: wp('2%'),
                  marginTop: hp('0.8%'),
                }}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <AppBackground>
      <InternetWrapper onRefresh={fetchProperties}>
        <SafeAreaView style={styles.safeArea}>
          <Navbar notifications={notifications} />

          <Text style={styles.heading}>My Properties</Text>

          {loading ? (
            renderSkeleton()
          ) : (
            <FlatList
              data={propertyUnits}
              renderItem={renderItem}
              keyExtractor={item => item.id.toString()}
              contentContainerStyle={{ paddingBottom: hp('8%') }}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={COLORS.primary}
                />
              }
            />
          )}
        </SafeAreaView>
      </InternetWrapper>
    </AppBackground>
  );
};

export default MyPropertiesScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },
  gradientBackground: {
    flex: 1,
    paddingHorizontal: wp('4%'),
  },
  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: 'bold',
    marginVertical: hp('2.5%'),
    color: COLORS.primary,
  },
  card: {
    marginBottom: hp('2%'),
    borderRadius: wp('4%'),
    borderWidth: 1,
    borderColor: '#D4E8E2',
    backgroundColor: '#fff',
  },
  image: {
    width: '100%',
    height: hp('25%'),
    resizeMode: 'cover',
    borderRadius: wp('3%'),
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.8%'),
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontWeight: 'bold',
    color: COLORS.primaryLight,
  },
  location: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.secondary,
    marginTop: hp('0.5%'),
    fontWeight: 'bold',
  },
});