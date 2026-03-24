// RevenueSummaryScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import MonthlyTabScreen from './MonthlyTab'; // Monthly tab component

/* CONSTANT HEIGHT */
const ROW_HEIGHT = hp('5.2%');

const ROW_KEYS = [
  { key: 'no_of_nights', label: 'No. of Nights' },
  { key: 'no_of_bookings', label: 'No. of Bookings' },
  { key: 'net_revenue', label: 'Net revenue' },
  // { key: 'gst', label: 'GST' },
  // { key: 'invoice_amount', label: 'Invoice Amount' },
  { key: 'owner_share', label: 'Owner Share' },
  { key: 'expenses', label: 'Expenses' },
  { key: 'owner_revenue', label: 'Owner revenue' },
  // { key: 'miscellaneous', label: 'Miscellaneous' },
  // { key: 'tds', label: 'TDS' },
];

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
  10: 'Oct',
  11: 'Nov',
  12: 'Dec',
};

const RevenueSummaryScreen = ({ property_unique_id }) => {
  // const [activeTab, setActiveTab] = useState('summary');
  // const [scrollX, setScrollX] = useState(0);
  // const isRevenueEmpty = !loading && (!tableMonths.length || !tableData.length);
  // const [loading, setLoading] = useState(true);
  // const [tableData, setTableData] = useState([]);
  // const [tableMonths, setTableMonths] = useState([]);

  const [activeTab, setActiveTab] = useState('summary');
  const [scrollX, setScrollX] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tableData, setTableData] = useState([]);
  const [tableMonths, setTableMonths] = useState([]);

  const isRevenueEmpty =
    !loading &&
    (!Array.isArray(tableMonths) ||
      !tableMonths.length ||
      !Array.isArray(tableData) ||
      !tableData.length);

  const horizontalRef = useRef(null);

  const LEFT_COLUMN_WIDTH = wp('30%'); // 👈 responsive & safe
  // const COLUMN_WIDTH = wp('22%'); // already good
  // const SCREEN_WIDTH = wp('100%') - LEFT_COLUMN_WIDTH - wp('8%');
  const CONTAINER_PADDING = wp('8%');
  const RIGHT_VISIBLE_WIDTH =
    wp('100%') - LEFT_COLUMN_WIDTH - CONTAINER_PADDING;

  const SCREEN_WIDTH = wp('100%');

  const MAX_COLUMNS = SCREEN_WIDTH > 380 ? 3 : 3;

  const COLUMN_WIDTH = RIGHT_VISIBLE_WIDTH / MAX_COLUMNS;

  useEffect(() => {
    if (property_unique_id) fetchRevenueData();
  }, [property_unique_id]);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `https://maehrrentals.tempsite.in/api/revenueApi/${property_unique_id}`,
      );

      const monthsData = response.data?.summary?.months || [];

      if (!monthsData.length) {
        setTableMonths([]);
        setTableData([]);
        return;
      }

      const months = monthsData.map(m => m.month).sort();
      setTableMonths(months);

      const data = ROW_KEYS.map(row => {
        const rowObj = { label: row.label };
        months.forEach(month => {
          const monthData = monthsData.find(m => m.month === month);
          rowObj[month] = monthData?.[row.key] ?? 0;
        });
        return rowObj;
      });

      setTableData(data);
    } catch (err) {
      console.error('API error:', err.response?.data || err.message);
      setTableMonths([]);
      setTableData([]);
      Alert.alert('Error', 'Failed to fetch revenue data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: 'center', alignItems: 'center' },
        ]}
      >
        <ActivityIndicator size="large" color="#2B4E48" />
      </View>
    );
  }

  const canScrollLeft = scrollX > 0;
  const totalScrollableWidth = COLUMN_WIDTH * tableMonths.length;

  const canScrollRight = scrollX < totalScrollableWidth - RIGHT_VISIBLE_WIDTH;

  const scrollBy = direction => {
    if (!horizontalRef.current) return;

    const maxScrollX = totalScrollableWidth - RIGHT_VISIBLE_WIDTH;

    const newX =
      direction === 'left'
        ? Math.max(scrollX - COLUMN_WIDTH, 0)
        : Math.min(scrollX + COLUMN_WIDTH, maxScrollX);

    horizontalRef.current.scrollTo({ x: newX, animated: true });
    setScrollX(newX);
  };

  return (
    <View style={styles.container}>
      {/* TABS */}
      <View style={styles.tabWrapper}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'summary' && styles.activeTab]}
          onPress={() => setActiveTab('summary')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'summary' && styles.activeText,
            ]}
          >
            Summary
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'monthly' && styles.activeTab]}
          onPress={() => setActiveTab('monthly')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'monthly' && styles.activeText,
            ]}
          >
            Monthly
          </Text>
        </TouchableOpacity>
      </View>

      {/* TAB CONTENT */}
      {activeTab === 'summary' ? (
        isRevenueEmpty ? (
          <View style={styles.emptyStateBox}>
            <Ionicons
              name="bar-chart-outline"
              size={wp('14%')}
              color="#7FA49B"
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No Revenue Data Available</Text>
          </View>
        ) : (
          <View style={{ flexDirection: 'row' }}>
            {/* LEFT COLUMN STICKY */}
            <View style={[styles.leftColumn, { width: LEFT_COLUMN_WIDTH }]}>
              <View style={styles.headerCellSticky} />
              {tableData.map((item, index) => (
                <View key={index} style={styles.stickyRow}>
                  <Text style={styles.label} numberOfLines={2}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* RIGHT SCROLLABLE */}
            <ScrollView
              horizontal
              ref={horizontalRef}
              showsHorizontalScrollIndicator={false}
              onScroll={e => setScrollX(e.nativeEvent.contentOffset.x)}
              scrollEventThrottle={16}
              style={{ width: RIGHT_VISIBLE_WIDTH }}
            >
              <View>
                {/* HEADER */}
                <View style={styles.headerRow}>
                  {tableMonths.map((month, index) => (
                    <Text
                      key={month}
                      style={[
                        styles.headerCell,
                        { width: COLUMN_WIDTH },
                        index % 2 === 0 ? styles.evenBg : styles.oddBg,
                      ]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {MONTH_NAMES[month.slice(5)] || month.slice(5)}
                    </Text>
                  ))}
                </View>

                {/* ROWS */}
                {tableData.map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.row}>
                    {tableMonths.map((month, colIndex) => (
                      <Text
                        key={`${rowIndex}-${month}`}
                        style={[
                          styles.value,
                          { width: COLUMN_WIDTH },
                          colIndex % 2 === 0 ? styles.evenBg : styles.oddBg,
                        ]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {row[month]}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )
      ) : (
        <MonthlyTabScreen property_unique_id={property_unique_id} />
      )}

      {/* HORIZONTAL SCROLL ARROWS */}
      {activeTab === 'summary' && !isRevenueEmpty && (
        <View style={styles.arrowRow}>
          <TouchableOpacity
            style={[
              styles.arrowBtn,
              { backgroundColor: canScrollLeft ? '#9C7A3A' : '#F3EFE8' },
            ]}
            onPress={() => scrollBy('left')}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={canScrollLeft ? '#fff' : '#7A9A8B'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.arrowBtn,
              { backgroundColor: canScrollRight ? '#9C7A3A' : '#F3EFE8' },
            ]}
            onPress={() => scrollBy('right')}
          >
            <Ionicons
              name="chevron-forward"
              size={22}
              color={canScrollRight ? '#fff' : '#7A9A8B'}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default RevenueSummaryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: wp('4%') },
  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: '#EEF6F3',
    borderRadius: 50,
    padding: wp('1%'),
    marginBottom: hp('2%'),
  },
  tabBtn: {
    flex: 1,
    paddingVertical: hp('1.2%'),
    alignItems: 'center',
    borderRadius: 50,
  },
  activeTab: { backgroundColor: '#2B4E48' },
  tabText: { fontSize: wp('3.8%'), fontWeight: '600', color: '#6B8F85' },
  activeText: { color: '#fff' },
  leftColumn: {
    // width: LEFT_COLUMN_WIDTH,
    backgroundColor: '#fff',
  },
  headerCellSticky: { height: ROW_HEIGHT },
  stickyRow: {
    height: ROW_HEIGHT,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  // label: { fontSize: wp('3.5%'), color: '#374151' },
  label: {
    fontSize: wp('3.4%'),
    color: '#374151',
    numberOfLines: 2,
  },
  headerRow: { height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  headerCell: {
    // width: wp('22%'),
    textAlign: 'center',
    fontWeight: '700',
    fontSize: wp('3.5%'),
    color: '#2B4E48',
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
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  value: {
    // width: wp('22%'),
    textAlign: 'center',
    fontSize: wp('3.5%'),
    color: '#111827',
  },
  arrowRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: wp('3%'),
    marginTop: hp('2%'),
  },
  arrowBtn: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  evenBg: { backgroundColor: '#ECF7F3' },
  oddBg: { backgroundColor: '#FFF6E8' },
});
