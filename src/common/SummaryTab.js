import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

/* CONSTANT HEIGHT (MOST IMPORTANT) */
const ROW_HEIGHT = hp('5.2%');

const DATA = [
  { label: 'No. of Nights', apr: 18, may: 18, jun: 18 },
  { label: 'No. of Bookings', apr: 5, may: 5, jun: 5 },
  { label: 'Net revenue', apr: '1,57,980', may: '1,57,980', jun: '1,57,980' },
  { label: 'Additional Revenue', apr: 0, may: 0, jun: 0 },
  { label: 'Total revenue', apr: '1,10,560', may: '1,10,560', jun: '1,10,560' },
  { label: 'GST', apr: '19,905', may: '19,905', jun: '19,905' },
  { label: 'Invoice Amount', apr: '1,30,419', may: '1,30,419', jun: '1,30,419' },
  { label: 'Owner revenue', apr: '1,30,419', may: '1,30,419', jun: '1,30,419' },
  { label: 'Expenses', apr: 0, may: 0, jun: 0 },
  { label: 'Miscellaneous', apr: 0, may: 0, jun: 0 },
  { label: 'TDS', apr: 0, may: 0, jun: 0 },
];

const RevenueSummaryScreen = () => {
  const [activeTab, setActiveTab] = useState('summary');
  const [scrollX, setScrollX] = useState(0);
  const horizontalRef = useRef(null);

  /* scroll logic */
  const COLUMN_WIDTH = wp('22%');
  const TOTAL_COLUMNS = 3;
  const CONTENT_WIDTH = COLUMN_WIDTH * TOTAL_COLUMNS;
  const SCREEN_WIDTH = wp('55%');

  const canScrollLeft = scrollX > 0;
  const canScrollRight = scrollX < CONTENT_WIDTH - SCREEN_WIDTH;

  return (
    <View style={styles.container}>
      {/* TABS */}
      <View style={styles.tabWrapper}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'summary' && styles.activeTab]}
          onPress={() => setActiveTab('summary')}
        >
          <Text style={[styles.tabText, activeTab === 'summary' && styles.activeText]}>
            Summary
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'monthly' && styles.activeTab]}
          onPress={() => setActiveTab('monthly')}
        >
          <Text style={[styles.tabText, activeTab === 'monthly' && styles.activeText]}>
            Monthly
          </Text>
        </TouchableOpacity>
      </View>

      {/* TABLE */}
      <ScrollView>
        <View style={styles.tableWrapper}>
          {/* LEFT STICKY COLUMN */}
          <View style={styles.leftColumn}>
            <View style={styles.headerCellSticky} />
            {DATA.map((item, index) => (
              <View key={index} style={styles.stickyRow}>
                <Text style={styles.label}>{item.label}</Text>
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
          >
            <View>
              {/* HEADER */}
              <View style={styles.headerRow}>
                <Text style={[styles.headerCell, styles.aprBg]}>APR</Text>
                <Text style={styles.headerCell}>MAY</Text>
                <Text style={[styles.headerCell, styles.junBg]}>JUN</Text>
              </View>

              {/* ROWS */}
              {DATA.map((item, index) => (
                <View key={index} style={styles.row}>
                  <Text style={[styles.value, styles.aprBg]}>{item.apr}</Text>
                  <Text style={styles.value}>{item.may}</Text>
                  <Text style={[styles.value, styles.junBg]}>{item.jun}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      {/* ARROWS */}
      <View style={styles.arrowRow}>
        <TouchableOpacity
          style={[
            styles.arrowBtn,
            { backgroundColor: canScrollLeft ? '#9C7A3A' : '#F3EFE8' },
          ]}
          onPress={() =>
            horizontalRef.current?.scrollTo({ x: 0, animated: true })
          }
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
          onPress={() =>
            horizontalRef.current?.scrollTo({ x: COLUMN_WIDTH, animated: true })
          }
        >
          <Ionicons
            name="chevron-forward"
            size={22}
            color={canScrollRight ? '#fff' : '#7A9A8B'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default RevenueSummaryScreen;

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp('4%'),
    backgroundColor: '#fff',
  },

  /* TABS */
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
  activeTab: {
    backgroundColor: '#2B4E48',
  },
  tabText: {
    fontSize: wp('3.8%'),
    fontWeight: '600',
    color: '#6B8F85',
  },
  activeText: {
    color: '#fff',
  },

  /* TABLE */
  tableWrapper: {
    flexDirection: 'row',
  },

  leftColumn: {
    width: wp('45%'),
  },

  headerCellSticky: {
    height: ROW_HEIGHT,
  },

  stickyRow: {
    height: ROW_HEIGHT,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },

  label: {
    fontSize: wp('3.5%'),
    color: '#374151',
  },

  headerRow: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerCell: {
    width: wp('22%'),
    textAlign: 'center',
    fontWeight: '700',
    fontSize: wp('3.5%'),
    color: '#2B4E48',
  },

  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },

  value: {
    width: wp('22%'),
    textAlign: 'center',
    fontSize: wp('3.5%'),
    color: '#111827',
  },

  aprBg: {
    backgroundColor: '#ECF7F3',
  },

  junBg: {
    backgroundColor: '#FFF6E8',
  },

  /* ARROWS */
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
});
