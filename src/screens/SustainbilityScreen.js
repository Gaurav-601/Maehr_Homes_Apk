import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  FlatList,
  VirtualizedList,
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
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import api from '../api/axiosConfig';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';


const SustainbilityScreen = ({ route, navigation }) => {
  const { propertyName, unitName, unitId, type } = route.params || {};
  // const { unitId,  } = route.params || {};
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   const timer = setTimeout(() => setLoading(false), 2500);
  //   return () => clearTimeout(timer);
  // }, []);

  const fetchData = async () => {
    setLoading(false);
    // try {
    //   let response;
    //   let formatted = [];

    //   if (type === 'restaurants') {
    //     response = await api.get(`/restaurant?unit_id=${unitId}`);
    //     formatted = formatRestaurants(response.data);
    //     console.log(response);
    //   } else if (type === 'activities') {
    //     response = await api.get(`/activities?unit_id=${unitId}`);
    //     formatted = formatActivities(response.data);
    //     console.log(response);
    //   } else if (type === 'wellness') {
    //     response = await api.get(`/wellness?unit_id=${unitId}`);
    //     formatted = formatWellness(response.data);
    //     console.log(response);
    //   } else if (type === 'localProduce') {
    //     response = await api.get(`/localProduce?unit_id=${unitId}`);
    //     formatted = formatLocalProduce(response.data);
    //     console.log(response);
    //   } else if (type === 'taxi') {
    //     response = await api.get(`/taxies?unit_id=${unitId}`);
    //     formatted = formatTaxies(response.data);
    //     console.log(response);
    //   } else if (type === 'groceries') {
    //     response = await api.get(`/groceries?unit_id=${unitId}`);
    //     formatted = formatGroceries(response.data);
    //     console.log(response);
    //   } else if (type === 'laundry') {
    //     response = await api.get(`/laundry?unit_id=${unitId}`);
    //     formatted = formatLaundry(response.data);
    //     console.log(response);
    //   }

    //   console.log('FINAL LIST', formatted);
    //   setList(formatted);
    // } catch (err) {
    //   console.log('API ERROR', err);
    //   setList([]);
    // } finally {
    //   setLoading(false);
    // }
  };

  useEffect(() => {
    fetchData();
  }, [type, unitId]);

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
      {/* <Navbar /> */}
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
            {Array.from({ length: 2 }).map((_, index) => (
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                key={index}
                style={{
                  width: '100%',
                  height: hp('15%'),
                  borderRadius: 12,
                  marginBottom: hp('2.5%'),
                }}
              />
            ))}
          </ScrollView>
        ) : (
          <>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginTop: hp('2%') }}
            >
              <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
            </TouchableOpacity>
            <View style={styles.headerSection}>
              <Text style={styles.heading}>Sustainability</Text>
            </View>

            <Text style={styles.innerText}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </Text>

            {/* Accordian Here */}
            {/* Accordian Here */}
          </>
        )}
    </SafeAreaView>
    </AppBackground>
  );
};

export default SustainbilityScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, 
     backgroundColor: 'transparent',
     paddingHorizontal: wp('4%'), 
     paddingBottom:hp('5.5%') },
  container: { flex: 1, paddingHorizontal: wp('4%') },
  scrollContent: { paddingBottom: hp('5%'), paddingTop: hp('2%'), flexGrow: 1 },
  headerSection: {
    marginTop: hp('3%'),
    marginVertical: hp('2%'),
    paddingBottom: hp('2%'),
    borderColor: '#D4E8E2',
    borderBottomWidth: 1,
  },
  heading: { fontSize: wp('6.7%'), fontWeight: 'bold', color: '#5F9786' },
  subheading: { fontSize: wp('3.8%'), fontWeight: 'bold', color: '#A07E4A' },
  innerText: {
    color: '#2B4E48',
    fontSize: hp('2%'),
    fontWeight: '500',
    marginTop: hp('1%'),
    lineHeight: hp('3.2%'),
    marginBottom: hp('3%'),
  },
  featureBox: {
    // borderWidth: 1,
    borderColor: '#EEE4D5',
    borderRadius: 12,
    marginBottom: hp('2.5%'),
    padding: wp('5%'),
    backgroundColor: '#FFF6E8',
  },
  featureBox2: {
    // borderWidth: 1,
    borderColor: '#EEFBF7',
    borderRadius: 12,
    marginBottom: hp('2.5%'),
    padding: wp('5%'),
    backgroundColor: '#EEFBF7',
  },
  featureContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  featureTextContainer: { flex: 1, marginRight: wp('3%') },
  featureTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#A07E4A',
    marginBottom: hp('1%'),
  },
  featureTitle2: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#5F9786',
    marginBottom: hp('1%'),
  },
  featureSubTitle: {
    fontSize: wp('3.5%'),
    fontWeight: '500',
    color: '#0000',
    marginBottom: hp('1%'),
  },
  featureDescription: {
    fontSize: wp('3%'),
    color: '#3D3D3D',
    fontWeight: '500',
    lineHeight: hp('2.5%'),
  },
  featureBox: {
    borderRadius: 12,
    marginBottom: hp('2.5%'),
    padding: wp('5%'),
    backgroundColor: '#FFF6E8', // 🔸 odd (default)
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('10%'),
  },

  emptyText: {
    fontSize: wp('4.2%'),
    fontWeight: '600',
    color: '#9CA3AF',
  },

  featureBoxAlt: {
    backgroundColor: '#EEFBF7', // 🔹 even
  },

  featureTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#A07E4A',
    marginBottom: hp('1%'),
  },

  featureTitleAlt: {
    color: '#5F9786',
  },
  phoneButtonText: {
    color: '#A07E4A',
    fontWeight: '700',
    fontSize: wp('3.5%'),
  },

  phoneButtonTextAlt: {
    color: '#5F9786',
  },

  borderTop: {
    borderTopWidth: 1,
    borderTopColor: '#c5c0c093',
  },

  borderTopAlt: {
    borderTopColor: '#B7DED2',
  },
  ContactInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: hp('1.2%'),
  },
  borderTop: { borderTopWidth: 1, borderTopColor: '#c5c0c093' },
  assistanceView: { marginTop: hp('4.4%') },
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
  emailButtonText: {
    color: '#A07E4A',
    fontWeight: '700',
    fontSize: wp('3.5%'),
  },
  phoneButtonText: {
    color: '#A07E4A',
    fontWeight: '700',
    fontSize: wp('3.5%'),
  },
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
