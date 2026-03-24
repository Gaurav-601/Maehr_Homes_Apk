import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import api from '../api/axiosConfig';

const BlockCalendar = ({ propertyId }) => {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [markedDates, setMarkedDates] = useState({});

  const [currentMonth, setCurrentMonth] = useState(
    new Date().getMonth() + 1,
  );
  const [currentYear, setCurrentYear] = useState(
    new Date().getFullYear(),
  );


 const fetchAvailabilityDates = async (month, year) => {
  try {
    console.log('🏠 PROPERTY ID:', propertyId);
    console.log(`📅 getAvailabilityDate → ${propertyId}/${month}/${year}`);

    const response = await api.get(
      `/getAvailabilityDate/${propertyId}/${month}/${year}`,
    );

    console.log('✅ AVAILABILITY RESPONSE:', response.data);
  } catch (error) {
    console.log(
      '❌ AVAILABILITY ERROR:',
      error?.response?.data || error.message,
    );
  }
};

  /* ---------------- INITIAL LOAD ---------------- */
  useEffect(() => {
     console.log('🏠 PROPERTY ID:', propertyId);
    if (propertyId) {
      fetchAvailabilityDates(currentMonth, currentYear);
    }
  }, [propertyId]);

  /* ---------------- DATE SELECTION LOGIC (UNCHANGED) ---------------- */
  const onDayPress = day => {
    const date = day.dateString;

    if (!fromDate || (fromDate && toDate)) {
      setFromDate(date);
      setToDate(null);
      setMarkedDates({
        [date]: {
          startingDay: true,
          endingDay: true,
          color: '#D7EAE3',
          textColor: '#2B4E48',
        },
      });
      return;
    }

    if (date < fromDate) {
      setFromDate(date);
      setMarkedDates({
        [date]: {
          startingDay: true,
          endingDay: true,
          color: '#D7EAE3',
          textColor: '#2B4E48',
        },
      });
      return;
    }

    const range = getRange(fromDate, date);
    setToDate(date);
    setMarkedDates(range);
  };

  const getRange = (start, end) => {
    let range = {};
    let current = new Date(start);
    const last = new Date(end);

    while (current <= last) {
      const date = current.toISOString().split('T')[0];

      range[date] = {
        color: '#E9F3EF',
        textColor: '#2B4E48',
        startingDay: date === start,
        endingDay: date === end,
      };

      current.setDate(current.getDate() + 1);
    }

    return range;
  };

  const formatIndianDate = dateString => {
    if (!dateString) return '--';
    const [year, month, day] = dateString.split('-');
    return `${day}-${month}-${year}`;
  };

  return (
    <View style={styles.wrapper}>
      {/* CALENDAR */}
      <View style={styles.calendarCard}>
        <Calendar
          markingType="period"
          markedDates={markedDates}
          onDayPress={onDayPress}
          onMonthChange={month => {
            setCurrentMonth(month.month);
            setCurrentYear(month.year);
            fetchAvailabilityDates(month.month, month.year);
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
      </View>

      {/* CHECK IN / OUT */}
      <View style={styles.dateRow}>
        <View style={styles.dateBox}>
          <Text style={styles.dateLabel}>Check-In</Text>
          <Text style={styles.dateValue}>
            {formatIndianDate(fromDate)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.dateBox}>
          <Text style={styles.dateLabel}>Check-Out</Text>
          <Text style={styles.dateValue}>
            {formatIndianDate(toDate)}
          </Text>
        </View>
      </View>

      {/* INPUTS */}
      <TextInput
        placeholder="Name"
        style={styles.input}
        placeholderTextColor="#9CA3AF"
      />
      <TextInput
        placeholder="Message"
        style={[styles.input, styles.textArea]}
        placeholderTextColor="#9CA3AF"
        multiline
      />

      {/* SUBMIT */}
      <TouchableOpacity style={styles.submitBtn}>
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

export default BlockCalendar;

/* ---------------- STYLES (UNCHANGED) ---------------- */
const styles = StyleSheet.create({
  wrapper: {
    padding: wp('2%'),
    backgroundColor: '#fff',
  },

  calendarCard: {
    borderRadius: 16,
    backgroundColor: '#fff',
    elevation: 3,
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
});
