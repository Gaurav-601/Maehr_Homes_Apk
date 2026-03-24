import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  TextInput,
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
import Icon from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';
import Calender from '../common/Calender'
import { COLORS, FONT_SIZE } from '../theme/Theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

const CleaningScreen = ({ route, navigation }) => {
  // const { mobileNo } = route.params || {};
  const { mobileNo, propertyId, unitId } = route.params || {};

  const [phone, setPhone] = useState(mobileNo || '');
  const [loading, setLoading] = useState(true);
  const [flightNumber, setFlightNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [handoverList, setHandoverList] = useState([]);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) setTime(selectedTime);
  };


  const formatDate = d => {
  if (!d) return null;

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  return `${day}-${month}-${year}`; 
};


const formatTime = t => {
  if (!t) return null;

  const hours = String(t.getHours()).padStart(2, '0');
  const minutes = String(t.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`; 
};


  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

 const submitAirportPickup = async () => {
  if (!date || !time || !phone || !flightNumber) {
    Alert.alert('Required', 'Please fill all required fields');
    return;
  }

  try {
    setSubmitting(true);

    const payload = {
      property_id: propertyId,
      unit_id: unitId,
      contact_number: phone,
      flight_number: flightNumber,
        arrival_date: formatDate(date),   
  arrival_time: formatTime(time),
    };

    console.log('FINAL PAYLOAD', payload);

    console.log('📦 Airport Pickup Payload:', payload);

    const response = await api.post('/airport-pickup', payload);

    console.log('✅ Airport Pickup Success:', response.data);

    Alert.alert('Success', 'Airport pickup request submitted successfully');

    setFlightNumber('');
    setDate(null);
    setTime(null);
  } catch (error) {
    console.log('❌ ERROR:', error?.response?.data);

    Alert.alert(
      'Error',
      JSON.stringify(error?.response?.data?.errors || 'Something went wrong')
    );
  } finally {
    setSubmitting(false);
  }
};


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
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
             <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop:hp('2%')}}>
                <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
              </TouchableOpacity>
            <View style={styles.headerSection}>
              <Text style={styles.heading}>Cleaning</Text>
            </View>

            {/* <Text style={styles.innerText}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </Text> */}

            <View style={styles.CleaningCalender}>
              <Calender unitId={unitId}/>
            </View>
          </ScrollView>
        )}
    </SafeAreaView>
    </AppBackground>
  );
};

export default CleaningScreen;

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
  pickupForm: {
    // padding: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2B4E48',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  submitBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: hp('2%'),
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: COLORS.white,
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
