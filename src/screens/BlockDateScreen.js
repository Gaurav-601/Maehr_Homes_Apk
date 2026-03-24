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
import api from '../api/axiosConfig';
import { Calendar } from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

const CHANNEL_COLORS = {
  app: {
    bg: '#EFE8DC',
    text: '#2B2B2B',
  },

  booking: {
    bg: '#b4e4d4',
    text: '#2B4E48',
  },

  pms: {
    bg: '#fddbd3',
    text: '#1F3A35',
  },
};

const BlockDateScreen = ({ route, navigation }) => {
  const { mobileNo, property_unique_id, unitId } = route.params || {};
  const isPropertyAvailable = !!property_unique_id;
  const [screenLoading, setScreenLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [markedDates, setMarkedDates] = useState({});
  const [showUnblockModal, setShowUnblockModal] = useState(false);
  const [blockedDates, setBlockedDates] = useState({});
  const [unblockFrom, setUnblockFrom] = useState(null);
  const [unblockTo, setUnblockTo] = useState(null);
  const [unblockMode, setUnblockMode] = useState(false);
  const [blockName, setBlockName] = useState('');
  const [blockMessage, setBlockMessage] = useState('');
  const [successModal, setSuccessModal] = useState(false);
  const [userBlockedDates, setUserBlockedDates] = useState({});
  const [nameError, setNameError] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const fetchAvailabilityDates = async (month, year, isInitial = false) => {
    try {
      if (isInitial) {
        setScreenLoading(true);
      } else {
        setCalendarLoading(true);
      }

      const monthYear = formatMonthYear(month, year);

      const response = await api.get(
        `/getAvailabilityDate/${property_unique_id}/${monthYear}`,
      );

      applyAvailabilityDates(
        response.data?.data || [],
        response.data?.blockdates,
      );
    } catch (error) {
      console.log(error);
    } finally {
      setScreenLoading(false);
      setCalendarLoading(false);
    }
  };

  useEffect(() => {
    if (property_unique_id) {
      fetchAvailabilityDates(currentMonth, currentYear, true);
    } else {
      setScreenLoading(false);
    }
  }, [property_unique_id]);

  const formatMonthYear = (month, year) => {
    const paddedMonth = String(month).padStart(2, '0');
    return `${paddedMonth}/${year}`;
  };

  const combinedMarkedDates = {
    ...blockedDates,
    ...userBlockedDates,
    ...markedDates,
  };

  const applyAvailabilityDates = (data, blockdates) => {
    if (!Array.isArray(data)) return;

    let normalBlocked = {};
    let ownerBlocked = {};

    const normalDates = data
      .filter(
        item =>
          item.is_available === 'no' && (!item.channel || item.channel === ''),
      )
      .map(item => item.availability_date)
      .sort();

    buildRanges(normalDates, normalBlocked, '#E5E7EB', '#9CA3AF');

    if (blockdates) {
      Object.values(blockdates)
        .flat()
        .forEach(item => {
          const channel = item.channel || 'app';

          const colors = CHANNEL_COLORS[channel] || CHANNEL_COLORS.app;

          markRange(
            ownerBlocked,
            item.date_from,
            item.date_to,
            colors.bg,
            colors.text,
            item.id,
            channel,
          );
        });
    }

    setMarkedDates({});
    setBlockedDates(normalBlocked);
    setUserBlockedDates(ownerBlocked);
  };

  const buildRanges = (dates, targetObj, color, textColor) => {
    let start = null;
    let prev = null;

    dates.forEach(date => {
      if (!start) {
        start = date;
        prev = date;
      } else {
        const diff = (new Date(date) - new Date(prev)) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
          prev = date;
        } else {
          markRange(targetObj, start, prev, color, textColor);
          start = date;
          prev = date;
        }
      }
    });
    if (start) markRange(targetObj, start, prev, color, textColor);
  };

  const markRange = (
    obj,
    start,
    end,
    color,
    textColor,
    blockId = null,
    channel = null,
  ) => {
    let current = new Date(start);
    const last = new Date(end);

    while (current <= last) {
      const d = current.toISOString().split('T')[0];

      obj[d] = {
        color,
        textColor,
        startingDay: d === start,
        endingDay: d === end,
        blockId,
        channel,
      };

      current.setDate(current.getDate() + 1);
    }
  };

  //   const submitBlockDates = async () => {
  //      if (!isPropertyAvailable) {
  //     Alert.alert('Booking Not Allowed', 'This property is not for booking');
  //     return;
  //   }

  //   // ✅ NAME MANDATORY
  //   if (!blockName || blockName.trim().length === 0) {
  //     Alert.alert('Required', 'Please enter name');
  //     return;
  //   }

  //   if (!fromDate || !toDate) {
  //     Alert.alert('Error', 'Please select check-in and check-out dates');
  //     return;
  //   }

  //   const alreadyBlockedDate = isRangeBlocked(fromDate, toDate);

  // if (alreadyBlockedDate) {
  //   Alert.alert(
  //     'Date Not Available',
  //     `Selected range includes an already blocked date (${formatIndianDateForModal(
  //       alreadyBlockedDate,
  //     )})`,
  //   );
  //   return;
  // }

  //     try {
  //       const payload = {
  //         property_unique_id,
  //         fromDate,
  //         toDate,
  //         is_available: 'no',
  //         name: blockName,
  //         comment: blockMessage,
  //         channel: 'app',
  //       };

  //       await api.post(
  //         `/BlockUnblockAvailabilityDate/${property_unique_id}`,
  //         payload,
  //       );

  //       const userBlockedRange = getRange(fromDate, toDate, '#FEE2E2');

  //       setMarkedDates(prev => ({
  //         ...prev,
  //         ...userBlockedRange,
  //       }));

  //       setFromDate(null);
  //       setToDate(null);
  //       setBlockName('');
  //       setBlockMessage('');

  //       fetchAvailabilityDates(currentMonth, currentYear);

  //       setSuccessModal(true);
  //     } catch (error) {
  //       console.log(error);
  //       Alert.alert('Error', 'Something went wrong');
  //     }
  //   };

  const submitBlockDates = async () => {
    if (!blockName || blockName.trim().length === 0) {
      setNameError(true);
      Alert.alert('Required', 'Please enter name');
      return;
    }

    setNameError(false);

    if (!fromDate || !toDate) {
      Alert.alert('Error', 'Please select check-in and check-out dates');
      return;
    }

    if (new Date(toDate) <= new Date(fromDate)) {
      Alert.alert('Invalid Date', 'Check-out date must be after check-in date');
      return;
    }

    const alreadyBlockedDate = isRangeBlocked(fromDate, toDate);
    if (alreadyBlockedDate) {
      Alert.alert(
        'Date Not Available',
        `Blocked date: ${formatIndianDateForModal(alreadyBlockedDate)}`,
      );
      return;
    }

    try {
      await api.post(`/BlockUnblockAvailabilityDate/${property_unique_id}`, {
        property_unique_id,
        fromDate,
        toDate,
        is_available: 'no',
        name: blockName.trim(),
        comment: blockMessage,
        channel: 'app',
      });

      setSuccessModal(true);
      setFromDate(null);
      setToDate(null);
      setBlockName('');
      setBlockMessage('');

      fetchAvailabilityDates(currentMonth, currentYear);
    } catch (e) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const isRangeBlocked = (start, end) => {
    let current = new Date(start);
    const last = new Date(end);

    while (current <= last) {
      const d = current.toISOString().split('T')[0];

      if (blockedDates[d] || userBlockedDates[d]) {
        return d;
      }

      current.setDate(current.getDate() + 1);
    }
    return null;
  };

 const onDayPress = day => {
  const date = day.dateString;

  // 🔹 CASE 1: Same date tapped again → reset & allow reselect
  if (fromDate && !toDate && date === fromDate) {
    setFromDate(date); // reselect as fresh check-in
    setToDate(null);
    setMarkedDates({
      ...blockedDates,
      ...userBlockedDates,
      [date]: {
        startingDay: true,
        endingDay: true,
        color: '#D7EAE3',
        textColor: '#2B4E48',
      },
    });
    return;
  }

  // 🔹 CASE 2: Click on user-blocked date (unblock flow)
  const clickedDateData = userBlockedDates[date];
  if (clickedDateData && clickedDateData.blockId && !unblockMode) {
    const targetId = clickedDateData.blockId;
    const sameIdDates = Object.keys(userBlockedDates)
      .filter(d => userBlockedDates[d].blockId === targetId)
      .sort();

    if (sameIdDates.length > 0) {
      const start = sameIdDates[0];
      const end = sameIdDates[sameIdDates.length - 1];

      setUnblockFrom(start);
      setUnblockTo(end);

      const highlightRange = getRange(start, end, '#D1FAE5');
      setMarkedDates({
        ...blockedDates,
        ...userBlockedDates,
        ...highlightRange,
      });

      setShowUnblockModal(true);
      return;
    }
  }

  // 🔹 CASE 3: Start fresh selection
  if (!fromDate || (fromDate && toDate)) {
    setFromDate(date);
    setToDate(null);
    setMarkedDates({
      ...blockedDates,
      ...userBlockedDates,
      [date]: {
        startingDay: true,
        endingDay: true,
        color: '#D7EAE3',
        textColor: '#2B4E48',
      },
    });
    return;
  }

  // 🔹 CASE 4: Selecting check-out
  if (new Date(date) <= new Date(fromDate)) {
   Alert.alert(
  'Invalid Date Selection',
  'Check-out date must be after check-in date',
  [
    {
      text: 'OK',
      onPress: () => {
        resetSelection();
      },
    },
  ],
);
return;
  }

  const blockedDate = isRangeBlocked(fromDate, date);
  if (blockedDate) {
    Alert.alert(
  'Date Not Available',
  `Selected range includes a blocked date (${formatIndianDateForModal(
    blockedDate,
  )})`,
  [
    {
      text: 'OK',
      onPress: () => {
        resetSelection();
      },
    },
  ],
);
return;
  }

  const range = getRange(fromDate, date, '#E9F3EF');
  setToDate(date);
  setMarkedDates({
    ...blockedDates,
    ...userBlockedDates,
    ...range,
  });
};

const resetSelection = () => {
  setFromDate(null);
  setToDate(null);
  setMarkedDates({
    ...blockedDates,
    ...userBlockedDates,
  });
};

  const getRange = (start, end, color) => {
    let range = {};
    let current = new Date(start);
    const last = new Date(end);

    while (current <= last) {
      const d = current.toISOString().split('T')[0];

      range[d] = {
        color,
        textColor: '#7C2D12',
        startingDay: d === start,
        endingDay: d === end,
      };

      current.setDate(current.getDate() + 1);
    }
    return range;
  };

  // useEffect(() => {
  //   if (unblockFrom && unblockTo) {
  //     setShowUnblockModal(true);
  //   }
  // }, [unblockTo]);

  const formatIndianDateForModal = dateString => {
    if (!dateString) return '--';
    const [year, month, day] = dateString.split('-');
    return `${day}-${month}-${year}`;
  };

  console.log('USER BLOCKED:', userBlockedDates);
  console.log('API BLOCKED:', blockedDates);

  const submitUnblockDates = async () => {
    try {
      const payload = {
        property_unique_id,
        fromDate: unblockFrom,
        toDate: unblockTo,
        is_available: 'yes',
      };

      await api.post(
        `/BlockUnblockAvailabilityDate/${property_unique_id}`,
        payload,
      );

      setUnblockMode(false);
      setUnblockFrom(null);
      setUnblockTo(null);
      setFromDate(null);
      setToDate(null);
      setMarkedDates({});
      setBlockedDates({});
      setUserBlockedDates({});

      fetchAvailabilityDates(currentMonth, currentYear);
    } catch (error) {
      console.log('❌ UNBLOCK ERROR:', error?.response?.data || error.message);
      Alert.alert('Error', 'Something went wrong while unblocking');
    }
  };
  const calendarMarkedDates = isPropertyAvailable
    ? combinedMarkedDates
    : markedDates;

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
      {/* <Navbar /> */}
        {screenLoading ? (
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
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginTop: hp('2%') }}
            >
              <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
            </TouchableOpacity>
            <View style={styles.headerSection}>
              <Text style={styles.heading}>Block Dates</Text>
            </View>

            <View style={styles.wrapper}>
              <View style={styles.calendarCard}>
                {screenLoading ? (
                  <ShimmerPlaceholder
                    LinearGradient={LinearGradient}
                    style={{
                      width: '100%',
                      height: hp('35%'),
                      borderRadius: 16,
                    }}
                  />
                ) : (
                  <Calendar
                    markingType="period"
                    markedDates={calendarMarkedDates}
                    onDayPress={onDayPress}
                    minDate={new Date().toISOString().split('T')[0]}
                    disableAllTouchEventsForDisabledDays
                    onMonthChange={month => {
                      if (
                        month.month !== currentMonth ||
                        month.year !== currentYear
                      ) {
                        setCurrentMonth(month.month);
                        setCurrentYear(month.year);
                        fetchAvailabilityDates(month.month, month.year);
                      }
                    }}
                    theme={{
                      backgroundColor: '#fff',
                      calendarBackground: '#fff',
                      todayTextColor: '#5F9786',
                      arrowColor: '#5F9786',
                      monthTextColor: '#2B4E48',
                      textDayFontWeight: '500',
                      textMonthFontWeight: '700',
                      textDayHeaderFontWeight: '600',
                    }}
                  />
                )}

                <Modal visible={successModal} transparent animationType="fade">
                  <View style={styles.overlay}>
                    <View style={styles.successBox}>
                      <Ionicons
                        name="checkmark-circle"
                        size={60}
                        color="#16A34A"
                      />
                      <Text style={styles.successTitle}>Dates Blocked!</Text>
                      <Text style={styles.successText}>
                        Selected dates have been blocked successfully.
                      </Text>

                      <TouchableOpacity
                        style={styles.successBtn}
                        onPress={() => setSuccessModal(false)}
                      >
                        <Text style={styles.successBtnText}>Okay</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              </View>

              <View style={styles.dateRow}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateLabel}>Check-In</Text>
                  <Text style={styles.dateValue}>
                    {formatIndianDateForModal(fromDate)}
                  </Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.dateBox}>
                  <Text style={styles.dateLabel}>Check-Out</Text>
                  <Text style={styles.dateValue}>
                    {formatIndianDateForModal(toDate)}
                  </Text>
                </View>
              </View>

              <TextInput
                placeholder="Name"
                value={blockName}
                onChangeText={text => {
                  setBlockName(text);
                  if (text.trim().length > 0) setNameError(false);
                }}
                style={styles.input}
                placeholderTextColor="#9CA3AF"
              />

              <TextInput
                placeholder="Message"
                value={blockMessage}
                onChangeText={setBlockMessage}
                style={[styles.input, styles.textArea]}
                placeholderTextColor="#9CA3AF"
                multiline
              />

              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  !isPropertyAvailable && { backgroundColor: '#9CA3AF' },
                ]}
                onPress={submitBlockDates}
              >
                <Text style={styles.submitText}>Submit</Text>
              </TouchableOpacity>

              <View style={styles.hintBox}>
                <View style={styles.legendBox}>
                  <Text style={styles.legendTitle}>Guide</Text>

                  <View style={styles.legendRow}>
                    <View
                      style={[
                        styles.legendStrip,
                        { backgroundColor: '#EFE8DC' },
                      ]}
                    />
                    <Text style={styles.legendText}>Blocked by Owner</Text>
                  </View>

                  <View style={styles.legendRow}>
                    <View
                      style={[
                        styles.legendStrip,
                        { backgroundColor: '#b4e4d4' },
                      ]}
                    />
                    <Text style={styles.legendText}>Bookings</Text>
                  </View>

                  <View style={styles.legendRow}>
                    <View
                      style={[
                        styles.legendStrip,
                        { backgroundColor: '#fddbd3' },
                      ]}
                    />
                    <Text style={styles.legendText}>Maintenance Blocks</Text>
                  </View>
                </View>
              </View>
            </View>

            <Modal
              visible={showUnblockModal}
              transparent
              animationType="fade"
              onRequestClose={() => setShowUnblockModal(false)}
            >
              <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                  <Text style={styles.modalTitle}>Confirm Unblock</Text>
                  <Text style={styles.modalText}>
                    Do you want to unblock dates from{' '}
                    <Text style={{ fontWeight: '700' }}>
                      {formatIndianDateForModal(unblockFrom)}
                    </Text>{' '}
                    to{' '}
                    <Text style={{ fontWeight: '700' }}>
                      {formatIndianDateForModal(unblockTo)}
                    </Text>
                    ?
                  </Text>

                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.button, styles.cancelButton]}
                      onPress={() => setShowUnblockModal(false)}
                    >
                      <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.button, styles.confirmButton]}
                      onPress={() => {
                        submitUnblockDates();
                        setShowUnblockModal(false);
                      }}
                    >
                      <Text style={styles.buttonText}>Confirm</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </ScrollView>
        )}
      {/* </LinearGradient> */}
    </SafeAreaView>
    </AppBackground>
  );
};

export default BlockDateScreen;

const styles = StyleSheet.create({
  safeArea: {flex: 1, 
     backgroundColor: 'transparent',
     paddingHorizontal: wp('4%'), 
     paddingBottom:hp('5.5%')},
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
  comingSoonWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('6%'),
    paddingHorizontal: wp('6%'),
  },

  lottie: {
    width: wp('70%'),
    height: wp('70%'),
  },

  comingTitle: {
    fontSize: wp('5.5%'),
    fontWeight: '700',
    color: '#3E7C6A',
    marginTop: hp('2%'),
  },

  comingDesc: {
    fontSize: wp('3.8%'),
    color: '#6B9085',
    textAlign: 'center',
    marginTop: hp('1%'),
    lineHeight: hp('2.6%'),
  },

  wrapper: {
    padding: wp('2%'),
    // backgroundColor: '#fff',
  },

  calendarCard: {
    borderRadius: 16,
    // backgroundColor: '#fff',
    // elevation: 3,
    paddingBottom: hp('1%'),
  },

  dateRow: {
    flexDirection: 'row',
    marginTop: hp('2%'),
    borderWidth: 1,
    borderColor: '#D7EAE3',
    borderRadius: 12,
    overflow: 'hidden',
  },

  dateBox: {
    flex: 1,
    padding: wp('4%'),
  },

  divider: {
    width: 1,
    backgroundColor: '#D7EAE3',
  },

  dateLabel: {
    fontSize: wp('3.5%'),
    color: '#5F9786',
    marginBottom: 4,
  },

  dateValue: {
    fontSize: wp('4%'),
    fontWeight: '600',
    color: '#2B4E48',
  },

  input: {
    borderWidth: 1,
    borderColor: '#D7EAE3',
    borderRadius: 12,
    padding: wp('4%'),
    marginTop: hp('2%'),
    fontSize: wp('3.8%'),
    color: '#111827',
  },

  textArea: {
    height: hp('10%'),
    textAlignVertical: 'top',
  },

  submitBtn: {
    backgroundColor: '#5F9786',
    marginTop: hp('3%'),
    paddingVertical: hp('2%'),
    borderRadius: 50,
    alignItems: 'center',
  },

  submitText: {
    color: '#fff',
    fontSize: wp('4.5%'),
    fontWeight: '700',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: wp('5%'),
    fontWeight: '700',
    color: '#065F46',
    marginBottom: hp('1.5%'),
    textAlign: 'center',
  },
  modalText: {
    fontSize: wp('4%'),
    color: '#2B4E48',
    textAlign: 'center',
    marginBottom: hp('3%'),
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    paddingVertical: hp('1.8%'),
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: wp('1%'),
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
  },
  confirmButton: {
    backgroundColor: '#5F9786',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: wp('4%'),
  },

  successBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: wp('5%'),
    fontWeight: '700',
    color: '#065F46',
    marginTop: hp('1.5%'),
  },
  successText: {
    fontSize: wp('3.8%'),
    color: '#374151',
    textAlign: 'center',
    marginVertical: hp('1.5%'),
  },
  successBtn: {
    backgroundColor: '#5F9786',
    marginTop: hp('2%'),
    paddingVertical: hp('1.6%'),
    paddingHorizontal: wp('10%'),
    borderRadius: 30,
  },
  successBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: wp('4%'),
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
  legendBox: {
    marginTop: hp('3%'),
    padding: wp('4%'),
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  legendTitle: {
    fontSize: wp('4%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginBottom: hp('1.5%'),
  },

  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp('1.2%'),
  },

  legendStrip: {
    width: wp('10%'),
    height: hp('1.8%'),
    borderRadius: 6,
    marginRight: wp('4%'),
  },

  legendText: {
    fontSize: wp('3.5%'),
    color: '#374151',
    fontWeight: '500',
  },
});
