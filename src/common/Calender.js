import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import api from '../api/axiosConfig';

const Calender = ({ unitId }) => {
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (unitId) {
      fetchCleaningDetail();
    }
  }, [unitId]);

  // 🔁 DD-MM-YYYY → YYYY-MM-DD
  const formatDateForCalendar = dateStr => {
    const [dd, mm, yyyy] = dateStr.split('-');
    return `${yyyy}-${mm}-${dd}`;
  };

  const fetchCleaningDetail = async () => {
    try {
      setLoading(true);

      console.log('🧹 Fetch cleaning for unit:', unitId);

      const response = await api.get(`/cleaning?unit_id=${unitId}`);

      console.log('🧹 CLEANING RESPONSE:', response.data);

      const cleaningSheets =
        response.data?.cleaningData?.[0]?.cleaning?.[0]?.cleaningSheets || [];

      const formatted = {};

      cleaningSheets.forEach(item => {
        const formattedDate = formatDateForCalendar(item.date);

        if (item.status === 1) {
          formatted[formattedDate] = { status: 'success' };
        } else if (item.status === 2) {
          formatted[formattedDate] = { status: 'fail' };
        }
        // status 0 → kuch nahi dikhana
      });

      console.log('📅 MARKED DATES:', formatted);

      setMarkedDates(formatted);
    } catch (error) {
      console.log('❌ CLEANING ERROR:', error?.response?.data || error.message);
      Alert.alert('Error', 'Failed to load cleaning data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Calendar
        theme={{
          calendarBackground: '#FFFFFF',
          monthTextColor: '#2D543D',
          textMonthFontWeight: '700',
          textMonthFontSize: wp('4.5%'),
          arrowColor: '#9EB1A6',
          textDayFontSize: wp('3.5%'),
          textDayHeaderFontSize: wp('3%'),
        }}
        dayComponent={({ date, state }) => {
          const dayData = markedDates[date.dateString];
          const isSuccess = dayData?.status === 'success';
          const isFail = dayData?.status === 'fail';

          return (
            <TouchableOpacity style={styles.dayWrapper}>
              <View
                style={[
                  styles.dayCircle,
                  isSuccess && styles.successBg,
                  isFail && styles.failBg,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    state === 'disabled' && styles.disabledText,
                  ]}
                >
                  {date.day}
                </Text>

                {isSuccess && (
                  <Icon name="check" size={wp('3%')} color="#8B5A2B" />
                )}

                {isFail && (
                  <Icon name="close" size={wp('3%')} color="#E63946" />
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.legendBox}>
        <View style={styles.legendRow}>
          <View style={[styles.legendIcon, styles.successBg]}>
            <Icon name="check" size={wp('4%')} color="#8B5A2B" />
          </View>
          <Text style={styles.legendText}>Cleaning done</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.legendRow}>
          <View style={[styles.legendIcon, styles.failBg]}>
            <Icon name="close" size={wp('4%')} color="#E63946" />
          </View>
          <Text style={styles.legendText}>Cleaning not done</Text>
        </View>
      </View>
    </View>
  );
};

export default Calender;

const styles = StyleSheet.create({
  container: {
    marginTop: hp('2%'),
    paddingHorizontal: wp('3%'),
  },

  dayWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: wp('12%'),
    height: hp('7%'),
  },

  dayCircle: {
    width: wp('9%'),
    height: wp('9%'),
    borderRadius: wp('4.5%'),
    alignItems: 'center',
    justifyContent: 'center',
  },

  dayText: {
    fontSize: wp('3.5%'),
    fontWeight: '600',
    color: '#2D4150',
  },

  disabledText: {
    color: '#D1D5DB',
  },

  successBg: {
    backgroundColor: '#FFF6E8', // ✔️ cleaned
  },

  failBg: {
    backgroundColor: '#FFE9E9', // ❌ missed
  },
  legendBox: {
  backgroundColor: '#FFFFFF',
  borderRadius: wp('3%'),
  marginTop: hp('2.5%'),
  borderWidth: 1,
  borderColor: '#E5E7EB',
  overflow: 'hidden',
},

legendRow: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: hp('1.8%'),
  paddingHorizontal: wp('4%'),
},

legendIcon: {
  width: wp('9%'),
  height: wp('9%'),
  borderRadius: wp('4.5%'),
  justifyContent: 'center',
  alignItems: 'center',
  marginRight: wp('4%'),
},

legendText: {
  fontSize: wp('4%'),
  color: '#374151',
  fontWeight: '500',
},

divider: {
  height: 1,
  backgroundColor: '#E5E7EB',
},

});
