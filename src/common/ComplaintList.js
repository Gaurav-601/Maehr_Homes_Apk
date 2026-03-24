import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Alert,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import api from '../api/axiosConfig';

const PAGE_SIZE = 5;
const DESCRIPTION_LIMIT = 10;

const UpcommingTrip = ({
  refreshKey,
  ListHeaderComponent,
  refreshing = false,
  onRefresh = () => {},
}) => {
  const [allComplaints, setAllComplaints] = useState([]);
  const [visibleComplaints, setVisibleComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const setInitialPagedData = complaints => {
    const initialData = complaints.slice(0, PAGE_SIZE);
    setAllComplaints(complaints);
    setVisibleComplaints(initialData);
    setPage(1);
    setHasMore(complaints.length > PAGE_SIZE);
  };

  const fetchUpcomingTrips = async () => {
    try {
      setLoading(true);
      const response = await api.get('/complaints/list');
      const complaints = response?.data?.complaint || [];
      setInitialPagedData(complaints);
    } catch (error) {
      console.log('LIST ERROR', error?.response?.data);
      Alert.alert('Error', 'Unable to load complaints');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUpcomingTrips();
    }, [refreshKey]),
  );

  const handleLoadMore = () => {
    if (loadingMore || loading || !hasMore) return;

    setLoadingMore(true);

    setTimeout(() => {
      const nextPage = page + 1;
      const nextItems = allComplaints.slice(0, nextPage * PAGE_SIZE);

      setVisibleComplaints(nextItems);
      setPage(nextPage);
      setHasMore(nextItems.length < allComplaints.length);
      setLoadingMore(false);
    }, 500);
  };

  const truncateText = text => {
    if (!text) return '';
    if (text.length <= DESCRIPTION_LIMIT) return text;
    return text.slice(0, DESCRIPTION_LIMIT) + '...';
  };

  const openComplaintModal = item => {
    setSelectedComplaint(item);
    setModalVisible(true);
  };

  const closeComplaintModal = () => {
    setModalVisible(false);
    setSelectedComplaint(null);
  };

  const renderComplaintCard = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => openComplaintModal(item)}
      style={styles.bookingCard}
    >
      <View style={styles.rowBetween}>
        <Text style={styles.bookingDate}>Complaint 
          {/* #{item.id} */}
          </Text>

        <View
          style={[
            styles.statusBadge,
            item.complaint_status === 1
              ? styles.statusCompleted
              : styles.statusPending,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: item.complaint_status === 1 ? '#065F46' : '#92400E' },
            ]}
          >
            {item.complaint_status === 1 ? 'Completed' : 'Pending'}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="construct" size={wp('4%')} color="#5F9786" />
        <Text style={styles.infoText}>Category: {item.name}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="document-text" size={wp('4%')} color="#5F9786" />
        <Text style={styles.infoText}>{item.title}</Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="chatbox-ellipses" size={wp('4%')} color="#5F9786" />
        <Text style={styles.infoText}>
          {truncateText(item.description)}
        </Text>
      </View>

      {item.description?.length > DESCRIPTION_LIMIT ? (
        <Text style={styles.readMoreText}>Tap to view full details</Text>
      ) : null}
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!loadingMore) return <View style={{ height: hp('2%') }} />;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#5F9786" />
        <Text style={styles.footerText}>Loading more...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>No Complaints</Text>
      </View>
    );
  };

  if (loading && visibleComplaints.length === 0) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#5F9786" />
      </View>
    );
  }

  return (
    <>
      <FlatList
        data={visibleComplaints}
        keyExtractor={item => item.id.toString()}
        renderItem={renderComplaintCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {ListHeaderComponent ? ListHeaderComponent() : null}
            <Text style={styles.upcomingTitle}>Complaints</Text>
          </View>
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        refreshing={refreshing}
        onRefresh={onRefresh}
        maxToRenderPerBatch={5}
        initialNumToRender={5}
        windowSize={7}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeComplaintModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Complaint Details</Text>
              <TouchableOpacity onPress={closeComplaintModal}>
                <Ionicons name="close" size={wp('6%')} color="#2B4E48" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.detailCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.detailId}>
                    Complaint
                     {/* #{selectedComplaint?.id} */}
                  </Text>

                  <View
                    style={[
                      styles.statusBadge,
                      selectedComplaint?.complaint_status === 1
                        ? styles.statusCompleted
                        : styles.statusPending,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            selectedComplaint?.complaint_status === 1
                              ? '#065F46'
                              : '#92400E',
                        },
                      ]}
                    >
                      {selectedComplaint?.complaint_status === 1
                        ? 'Completed'
                        : 'Pending'}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="construct" size={wp('4.5%')} color="#5F9786" />
                  <Text style={styles.infoText}>
                    Category: {selectedComplaint?.name || 'N/A'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="document-text"
                    size={wp('4.5%')}
                    color="#5F9786"
                  />
                  <Text style={styles.infoText}>
                    Title: {selectedComplaint?.title || 'N/A'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons
                    name="chatbox-ellipses"
                    size={wp('4.5%')}
                    color="#5F9786"
                  />
                  <Text style={styles.infoText}>
                    {selectedComplaint?.description || 'No Description'}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default UpcommingTrip;

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: hp('3%'),
    flexGrow: 1,
  },
  upcomingTitle: {
    fontSize: wp('5%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginBottom: hp('2%'),
    marginTop: hp('2%'),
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
    flex: 1,
    paddingRight: wp('2%'),
  },
  statusBadge: {
    paddingVertical: hp('0.5%'),
    paddingHorizontal: wp('3%'),
    borderRadius: wp('10%'),
  },
  statusPending: {
    backgroundColor: '#FFF3CD',
  },
  statusCompleted: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    fontSize: wp('3%'),
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: hp('1.5%'),
  },
  infoText: {
    flex: 1,
    fontSize: wp('3.5%'),
    color: '#374151',
    fontWeight: '500',
    marginLeft: wp('3%'),
    lineHeight: hp('2.5%'),
  },
  readMoreText: {
    marginTop: hp('1.2%'),
    fontSize: wp('3.2%'),
    color: '#5F9786',
    fontWeight: '600',
    textAlign: 'right',
  },
  loader: {
    flex: 1,
    marginTop: hp('5%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLoader: {
    paddingVertical: hp('2%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    marginTop: hp('0.8%'),
    fontSize: wp('3.3%'),
    color: '#6B7280',
    fontWeight: '500',
  },
  emptyBox: {
    marginTop: hp('4%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: wp('4%'),
    color: '#9CA3AF',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: wp('6%'),
    borderTopRightRadius: wp('6%'),
    maxHeight: hp('75%'),
    padding: wp('5%'),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },
  modalTitle: {
    fontSize: wp('4.8%'),
    fontWeight: '700',
    color: '#2B4E48',
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: wp('4%'),
    padding: wp('4%'),
    elevation: 2,
    marginBottom: hp('2%'),
  },
  detailId: {
    fontSize: wp('4%'),
    fontWeight: '700',
    color: '#2B4E48',
    flex: 1,
    paddingRight: wp('2%'),
  },
});