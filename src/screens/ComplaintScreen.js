import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Animated,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { Picker } from '@react-native-picker/picker';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import Ionicons from 'react-native-vector-icons/Ionicons';
import api from '../api/axiosConfig';
import Upcomming from '../common/ComplaintList';
import { COLORS } from '../theme/Theme';
import AppBackground from '../common/AppBackground';

const ComplaintScreen = ({ route }) => {
  const { mobileNo } = route.params || {};
  const [refreshKey, setRefreshKey] = useState(0);
  const [phone, setPhone] = useState(mobileNo || '');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const scaleAnim = useState(new Animated.Value(0))[0];
  const [complaintType, setComplaintType] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    fetchCategories();

    return () => clearTimeout(timer);
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('support-categories');
      if (res.data?.data) {
        setCategories(res.data.data);
      }
    } catch (error) {
      console.log('CATEGORY API ERROR', error);
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchCategories();
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      console.log('REFRESH ERROR', error);
    } finally {
      setRefreshing(false);
    }
  };

  const submitComplaint = async () => {
    if (!complaintType) {
      Alert.alert('Error', 'Please select complaint type');
      return;
    }

    if (!title) {
      Alert.alert('Error', 'Please enter title');
      return;
    }

    if (!description) {
      Alert.alert('Error', 'Please describe your issue');
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        category_id: complaintType,
        title,
        description,
      };

      const res = await api.post('complaints', payload);

      if (res.data?.status) {
        setComplaintType('');
        setTitle('');
        setDescription('');
        setRefreshKey(prev => prev + 1);
        triggerSuccess();
      }
    } catch (error) {
      console.log('API ERROR', error?.response?.data);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Something went wrong',
      );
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

    setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  };

  const renderHeader = () => (
    <>
      <View style={styles.headerSection}>
        <Text style={styles.heading}>Raise Complaint</Text>
      </View>

      <View style={styles.pickupForm}>
        <View style={styles.inputContainer}>
          <Picker
            selectedValue={complaintType}
            onValueChange={itemValue => setComplaintType(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Select Complaint Type" value="" />
            {categories.map(item => (
              <Picker.Item key={item.id} label={item.name} value={item.id} />
            ))}
          </Picker>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Title"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
            placeholderTextColor="#6b7280"
          />
        </View>

        <View style={styles.inputContainer2}>
          <TextInput
            placeholder="Describe your issue"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
            style={styles.textArea}
            placeholderTextColor="#6b7280"
          />
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={submitComplaint}
          disabled={submitting}
        >
          <Text style={styles.btnText}>
            {submitting ? 'Submitting...' : 'Submit'}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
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
          <>
            <Upcomming
              refreshKey={refreshKey}
              refreshing={refreshing}
              onRefresh={onRefresh}
              ListHeaderComponent={renderHeader}
            />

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
                    Complaint request sent successfully
                  </Text>
                </Animated.View>
              </View>
            </Modal>
          </>
        )}
      </SafeAreaView>
    </AppBackground>
  );
};

export default ComplaintScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
     paddingBottom: hp('1%'),
  },

  headerSection: {
    marginTop: hp('3%'),
    marginVertical: hp('2%'),
    paddingBottom: hp('2%'),
    borderColor: '#D4E8E2',
    borderBottomWidth: 1,
  },

  heading: {
    fontSize: wp('6.7%'),
    fontWeight: 'bold',
    color: '#5F9786',
  },

  pickupForm: {},

  picker: {
    flex: 1,
    color: '#374151',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2B4E48',
    borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'),
    marginBottom: hp('1.5%'),
    height: hp('6.2%'),
  },

  inputContainer2: {
    borderWidth: 1,
    borderColor: '#2B4E48',
    borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('1.5%'),
    marginBottom: hp('1.5%'),
    minHeight: hp('14%'),
    justifyContent: 'flex-start',
  },

  input: {
    flex: 1,
    fontSize: wp('3.8%'),
    color: '#111827',
    paddingVertical: 0,
  },

  textArea: {
    flex: 1,
    fontSize: wp('3.8%'),
    color: '#111827',
    textAlignVertical: 'top',
    minHeight: hp('12%'),
    paddingVertical: 0,
  },

  submitBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: hp('2%'),
    borderRadius: wp('10%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },

  btnText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: wp('4%'),
  },

  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  successBox: {
    width: wp('80%'),
    backgroundColor: '#fff',
    borderRadius: wp('5%'),
    paddingVertical: hp('4%'),
    paddingHorizontal: wp('5%'),
    alignItems: 'center',
  },

  tickCircle: {
    width: wp('20%'),
    height: wp('20%'),
    borderRadius: wp('10%'),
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
    borderRadius: wp('1%'),
    marginBottom: hp('1%'),
  },

  shimmerChart: {
    width: '100%',
    height: hp('36%'),
    borderRadius: wp('2%'),
    marginVertical: hp('3%'),
  },
});
