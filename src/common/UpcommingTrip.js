import React, { useEffect, useState, useCallback  } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import api from '../api/axiosConfig';

const UpcommingTrip = ({ refreshKey }) => {
  const [upcomingList, setUpcomingList] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUpcomingTrips = async () => {
    try {
      setLoading(true);
      const response = await api.get('/airport-pickups/my-upcoming');
      console.log("upcoming tour", response)
      if (response.data?.status) {
        setUpcomingList(response.data.data || []);
      } else {
        setUpcomingList([]);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to load upcoming pickups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUpcomingTrips();
  }, [refreshKey]);

 
  useEffect(() => {
    fetchUpcomingTrips();
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#5F9786" />
      </View>
    );
  }

  if (!upcomingList.length) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>No upcoming pickups</Text>
      </View>
    );
  }

  return (
    <View style={styles.upcomingWrapper}>
      <Text style={styles.upcomingTitle}>Upcoming Pickups</Text>

      {upcomingList.map(item => (
        <View key={item.id} style={styles.bookingCard}>
          {/* DATE + STATUS */}
          <View style={styles.rowBetween}>
            <Text style={styles.bookingDate}>
              {item.arrival_date} • {item.arrival_time}
            </Text>

            {/* <View
              style={[
                styles.statusBadge,
                item.status === 'Confirmed'
                  ? styles.statusConfirmed
                  : styles.statusPending,
              ]}
            >
              <Text style={styles.statusText}>{item.status}</Text>
            </View> */}
          </View>

          {/* FLIGHT */}
          <View style={styles.infoRow}>
            <Ionicons
              name="airplane"
              size={wp('4%')}
              color="#5F9786"
            />
            <Text style={styles.infoText}>
              Flight: {item.flight_number}
            </Text>
          </View>

          {/* PHONE */}
          <View style={styles.infoRow}>
            <Ionicons
              name="call"
              size={wp('4%')}
              color="#5F9786"
            />
            <Text style={styles.infoText}>
              {item.contact_number}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

export default UpcommingTrip;

const styles = StyleSheet.create({
  upcomingWrapper: {
    marginTop: hp('4%'),
  },

  upcomingTitle: {
    fontSize: wp('5%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginBottom: hp('2%'),
  },

  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    padding: wp('4%'),
    marginBottom: hp('2%'),
    elevation: 3,
  },

  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  bookingDate: {
    fontSize: wp('3.8%'),
    fontWeight: '600',
    color: '#2B4E48',
  },

  statusBadge: {
    paddingVertical: hp('0.4%'),
    paddingHorizontal: wp('3%'),
    borderRadius: wp('10%'),
  },

  statusPending: {
    backgroundColor: '#FFF3CD',
  },

  statusConfirmed: {
    backgroundColor: '#D1FAE5',
  },

  statusText: {
    fontSize: wp('3%'),
    fontWeight: '700',
    color: '#065F46',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: hp('1.5%'),
    gap: wp('3%'),
  },

  infoText: {
    fontSize: wp('3.5%'),
    color: '#374151',
    fontWeight: '500',
  },

  loader: {
    marginTop: hp('5%'),
    alignItems: 'center',
  },

  emptyBox: {
    marginTop: hp('4%'),
    alignItems: 'center',
  },

  emptyText: {
    fontSize: wp('4%'),
    color: '#9CA3AF',
    fontWeight: '500',
  },
});
