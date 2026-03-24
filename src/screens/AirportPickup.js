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
  Animated,
  Modal,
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
import Upcomming from '../common/UpcommingTrip';
import { COLORS, FONT_SIZE } from '../theme/Theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const AirportPickupScreen = ({ route, navigation  }) => {
  // const { mobileNo } = route.params || {};
  const { mobileNo, propertyId, unitId } = route.params || {};
const [refreshUpcoming, setRefreshUpcoming] = useState(0);
  const [phone, setPhone] = useState(mobileNo || '');
  const [loading, setLoading] = useState(true);
  const [flightNumber, setFlightNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [handoverList, setHandoverList] = useState([]);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const scaleAnim = useState(new Animated.Value(0))[0];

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

    return `${day}-${month}-${year}`; // ✅ d-m-Y
  };

  const formatTime = t => {
    if (!t) return null;

    const hours = String(t.getHours()).padStart(2, '0');
    const minutes = String(t.getMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`; // ✅ HH:mm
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

    const response = await api.post('/airport-pickup', payload);

    if (response.data?.status) {
      triggerSuccess();

      // ✅ CLEAR FORM
      setFlightNumber('');
      setDate(null);
      setTime(null);

      // ✅ IMPORTANT: REFRESH UPCOMING LIST
      setRefreshUpcoming(prev => prev + 1);
    }
  } catch (error) {
    Alert.alert('Error', 'Something went wrong');
  } finally {
    setSubmitting(false);
  }
};


  const triggerSuccess = () => {
    setShowSuccess(true);
    scaleAnim.setValue(0);

    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();

    // auto close after 2 sec
    setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  };

  return (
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
              <Text style={styles.heading}>Airport Pick Up</Text>
            </View>

            <Text style={styles.innerText}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </Text>

            <View style={styles.pickupForm}>
              <TouchableOpacity
                style={styles.inputContainer}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.8}
              >
                <TextInput
                  placeholder="Date of Arrival"
                  value={formatDate(date)}
                  editable={false}
                  style={styles.input}
                  placeholderTextColor="#6b7280"
                />
                <Icon name="calendar-outline" size={20} color="#374151" />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={date || new Date()}
                  mode="date"
                  minimumDate={new Date()}
                  onChange={onDateChange}
                />
              )}
              {showTimePicker && (
                <DateTimePicker
                  value={time || new Date()}
                  mode="time"
                  minimumDate={new Date()}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onTimeChange}
                />
              )}
              <TouchableOpacity
                style={styles.inputContainer}
                onPress={() => setShowTimePicker(true)}
                activeOpacity={0.8}
              >
                <TextInput
                  placeholder="Time of Arrival"
                  value={formatTime(time)}
                  editable={false}
                  style={styles.input}
                  placeholderTextColor="#6b7280"
                />
                <Icon name="time-outline" size={20} color="#374151" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.inputContainer}
                activeOpacity={0.8}
              >
                <TextInput
                  placeholder="Flight Number"
                  keyboardType="default"
                  value={flightNumber}
                  onChangeText={setFlightNumber}
                  style={styles.input}
                  placeholderTextColor="#6b7280"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.inputContainer}
                activeOpacity={0.8}
              >
                <TextInput
                  placeholder="Phone Number"
                  keyboardType="numeric"
                  value={phone}
                  onChangeText={setPhone}
                  editable={true}
                  style={styles.input}
                  placeholderTextColor="#6b7280"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={submitAirportPickup}
                disabled={submitting}
              >
                <Text style={styles.btnText}>
                  {submitting ? 'Submitting...' : 'Submit'}
                </Text>
              </TouchableOpacity>
            </View>
            <Modal transparent visible={showSuccess} animationType="fade">
              <View style={styles.successOverlay}>
                <Animated.View
                  style={[
                    styles.successBox,
                    { transform: [{ scale: scaleAnim }] },
                  ]}
                >
                  <View style={styles.tickCircle}>
                    <Ionicons name="checkmark" size={50} color="#fff" />
                  </View>

                  <Text style={styles.successTitle}>Request Submitted 🎉</Text>
                  <Text style={styles.successText}>
                    Airport pickup request sent successfully
                  </Text>
                </Animated.View>
              </View>
            </Modal>

            <Upcomming refreshKey={refreshUpcoming}/>
          </ScrollView>
        )}
    </SafeAreaView>
  );
};

export default AirportPickupScreen;

const styles = StyleSheet.create({
  safeArea: {flex: 1, 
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
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  successBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: hp('4%'),
    paddingHorizontal: wp('5%'),
    alignItems: 'center',
  },

  tickCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#5F9786',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },

  successTitle: {
    fontSize: wp('5%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginBottom: hp('1%'),
  },

  successText: {
    fontSize: wp('3.5%'),
    color: '#555',
    textAlign: 'center',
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
