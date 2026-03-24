import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const MONTH_NAMES = {
  '01': 'Jan',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Apr',
  '05': 'May',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Aug',
  '09': 'Sep',
  '10': 'Oct',
  '11': 'Nov',
  '12': 'Dec',
};

const MonthlyTabScreen = ({ property_unique_id }) => {
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    if (property_unique_id) {
      fetchMonthlyData();
    } else {
      setLoading(false);
      setMonthlyData([]);
    }
  }, [property_unique_id]);

  const fetchMonthlyData = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `https://maehrrentals.tempsite.in/api/revenueApi/${property_unique_id}`
      );

      const apiMonthly = response?.data?.monthly;
      const data = Array.isArray(apiMonthly) ? [...apiMonthly] : [];

      data.sort((a, b) => {
        const dateA = new Date(a?.month || 0);
        const dateB = new Date(b?.month || 0);
        return dateA - dateB;
      });

      setMonthlyData(data);
      setOpenIndex(data.length > 0 ? 0 : null);
    } catch (err) {
      console.error('API error:', err.response?.data || err.message);
      setMonthlyData([]);
      setOpenIndex(null);
      Alert.alert('Error', 'Failed to fetch monthly revenue');
    } finally {
      setLoading(false);
    }
  };

  const formatMonth = monthStr => {
    if (!monthStr || typeof monthStr !== 'string') return 'Invalid Month';

    const parts = monthStr.split('-');
    if (parts.length < 2) return monthStr;

    const [year, month] = parts;
    return `${MONTH_NAMES[month] || month} ${year}`;
  };

  const renderRow = (label, value, isCurrency = true) => (
    <View style={styles.detailRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {isCurrency ? '₹' : ''}
        {Number(value || 0)}
      </Text>
    </View>
  );

  const totalRevenue = monthlyData.reduce(
    (sum, item) => sum + Number(item?.owner_revenue || 0),
    0
  );

  const isMonthlyEmpty = !loading && monthlyData.length === 0;

  if (loading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color="#2B4E48" />
      </View>
    );
  }

  if (isMonthlyEmpty) {
    return (
      <View style={styles.emptyStateBox}>
        <Ionicons
          name="calendar-outline"
          size={wp('14%')}
          color="#7FA49B"
          style={styles.emptyIcon}
        />
        <Text style={styles.emptyTitle}>No Monthly Revenue Available</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: hp('10%') }}>
        {monthlyData.map((item, index) => {
          const isOpen = openIndex === index;

          return (
            <View key={index} style={styles.card}>
              <TouchableOpacity
                style={styles.header}
                onPress={() => setOpenIndex(isOpen ? null : index)}
              >
                <View style={styles.row}>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#8B6B2E"
                  />
                  <Text style={styles.month}>
                    {formatMonth(item?.month)}
                  </Text>
                </View>

                <Text style={styles.amount}>
                  ₹{Number(item?.owner_revenue || 0)}
                </Text>
              </TouchableOpacity>

              {isOpen && (
                <View style={styles.expandBox}>
                  {renderRow('NET REVENUE', item?.net_revenue)}
                  {renderRow('OWNER SHARE', item?.owner_share)}
                  {renderRow('EXPENSES', item?.expenses)}
                  {renderRow('OWNER REVENUE', item?.owner_revenue)}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.totalBar}>
        <Text style={styles.totalText}>Total Revenue</Text>
        <Text style={styles.totalText}>₹{totalRevenue}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loaderWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  card: {
    borderWidth: 1,
    borderColor: '#EAD9C0',
    borderRadius: 10,
    marginBottom: hp('1.5%'),
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: wp('4%'),
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2%'),
  },
  month: {
    fontSize: wp('3.8%'),
    color: '#8B6B2E',
    fontWeight: '600',
  },
  amount: {
    fontSize: wp('3.8%'),
    color: '#8B6B2E',
    fontWeight: '600',
  },
  expandBox: {
    borderTopWidth: 1,
    borderColor: '#EAD9C0',
    padding: wp('4%'),
    backgroundColor: '#F7FBF9',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('0.8%'),
  },
  label: {
    fontSize: wp('3.2%'),
    color: '#5F9786',
  },
  value: {
    fontSize: wp('3.2%'),
    color: '#5F9786',
    fontWeight: '600',
  },
  totalBar: {
    position: 'absolute',
    bottom: hp('1.5%'),
    left: wp('4%'),
    right: wp('4%'),
    backgroundColor: '#2B4E48',
    borderRadius: 10,
    padding: wp('4%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  totalText: {
    color: '#fff',
    fontSize: wp('4%'),
    fontWeight: '700',
  },
  emptyStateBox: {
    marginTop: hp('2%'),
    backgroundColor: '#F4FBF8',
    borderWidth: 1,
    borderColor: '#D4E8E2',
    borderStyle: 'solid',
    borderRadius: wp('4%'),
    paddingVertical: hp('4%'),
    paddingHorizontal: wp('6%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    marginBottom: hp('1.5%'),
  },
  emptyTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#2B4E48',
    textAlign: 'center',
    marginBottom: hp('0.8%'),
  },
  emptySubtitle: {
    fontSize: wp('3.6%'),
    fontWeight: '500',
    color: '#5F9786',
    textAlign: 'center',
    lineHeight: hp('2.5%'),
  },
});

export default MonthlyTabScreen;