import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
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
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import api from '../api/axiosConfig';
import { useRoute } from '@react-navigation/native';
import { COLORS, FONT_SIZE } from '../theme/Theme';
import Share from 'react-native-share';
import AppBackground from '../common/AppBackground';
// import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const PaymentScreen = ({ navigation }) => {
  const route = useRoute();
  const { propertyId, unitId } = route.params || {}; // ✅ add unitId here

  console.log('🟢 Navigated to PaymentScreen with unitId:', unitId);

  const [loading, setLoading] = useState(true);
  const [propertyData, setPropertyData] = useState(null);
  const [milestones, setMilestones] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
  const fetchDocuments = async () => {
    try {
      setLoading(true);

      console.log('🔹 Sending unitId to API:', unitId);

      const response = await api.get(`/payment?unit_id=${unitId}`);
      console.log('✅ API Response payment:', response.data);

      if (response.data?.status && response.data.user?.properties) {
        const prop = response.data.user.properties.find(
          p => p.id === propertyId,
        );

        if (!prop) {
          setPropertyData(null);
          setMilestones([]);
          return;
        }

        setPropertyData(prop);

        const allReceiptsDemands = prop.receipts_demands || [];
        const receipts = allReceiptsDemands.filter(
          d => d.type === 'Payment',
        );

        setMilestones(receipts);
      } else {
        setPropertyData(null);
        setMilestones([]);
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
      setPropertyData(null);
      setMilestones([]);
    } finally {
      setLoading(false);
    }
  };

  fetchDocuments();
}, [propertyId, unitId]);

  const paymentDocuments =
    milestones[0]?.documents?.length > 0
      ? milestones[0].documents
      : [{ title: 'No Document Uploaded Yet', pdf_url: null }];

  const handleDownloadDocument = pdf_url => {
    if (pdf_url) Linking.openURL(pdf_url);
  };

  const handleShareDocument = async doc => {
    if (!doc?.pdf_url) {
      Alert.alert('Error', 'Document not available');
      return;
    }

    try {
      await Share.open({
        title: doc.title,
        url: doc.pdf_url,
        type: 'application/pdf',
        failOnCancel: false,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        {/* <Navbar /> */}
        {/* <SafeAreaView> */}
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
            {Array.from({ length: 5 }).map((_, index) => (
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                key={index}
                style={{
                  width: '100%',
                  height: hp('4%'),
                  borderRadius: 4,
                  marginBottom: hp('1.5%'),
                }}
              />
            ))}
          </ScrollView>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: hp('5%'),
              paddingTop: hp('2%'),
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginTop: hp('2%') }}
            >
              <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
            </TouchableOpacity>
            <View style={styles.headerSection}>
              <Text style={styles.subheading}>
                {propertyData?.name || 'Payment'}
              </Text>
              <Text style={styles.heading}>Payments</Text>
            </View>

            <Text style={styles.paymentText}>
              {milestones[0]?.documents[0]?.introduction_receip_demand_text ||
                'Maehr Homes ensures full transparency in every payment. Each transaction generates an e-receipt and demand note, detailing the amount, date, and construction stage. View, download, or email your documents anytime for effortless tracking.'}
            </Text>

            <View style={styles.separator} />

            <View style={{ marginTop: hp('2%') }}>
  {milestones?.length > 0 ? (
    milestones.map((doc, docIndex) => (
      <LinearGradient
        key={docIndex}
        colors={['#FFF6E8', '#FFFFFF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.documentBox}
      >
        <View style={styles.documentItem}>
          <View style={styles.documentInfo}>
            <Text style={styles.documentTitle}>
              {doc.title || 'Payment Document'}
            </Text>
          </View>

          <View style={styles.documentActions}>
            <TouchableOpacity
              style={styles.iconButtonCenter}
              onPress={() => handleDownloadDocument(doc.pdf_url)}
            >
              <Feather
                name="download"
                size={wp('4.5%')}
                color="#2B4E48"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => handleShareDocument(doc)}
            >
              <MaterialIcons
                name="send"
                size={wp('4.5%')}
                color="#2B4E48"
              />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    ))
  ) : (
    <View style={styles.emptyStateBox}>
      <Ionicons
        name="folder-open-outline"
        size={wp('14%')}
        color="#7FA49B"
        style={styles.emptyIcon}
      />
      <Text style={styles.emptyTitle}>
        No payment documents uploaded yet
      </Text>
    </View>
  )}
</View>

            {/* Assistance Section */}
            <View style={styles.assistanceView}>
              <Text style={styles.assistanceTitle}>Need Assistance?</Text>
              <Text style={styles.assistanceSubTitle}>
                Contact our Finance Team
              </Text>

              <TouchableOpacity
                style={styles.emailButton}
                onPress={() => Linking.openURL('mailto:info@maehrhomes.com')}
              >
                <View style={styles.buttonContent}>
                  <Entypo name="mail" size={wp('5%')} color="#fff" />
                  <Text style={styles.emailButtonText}>
                    info@maehrhomes.com
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.phoneButton}
                onPress={() => Linking.openURL('tel:+919718909529')}
              >
                <View style={styles.buttonContent}>
                  <Ionicons name="call" size={wp('5%')} color="#fff" />
                  <Text style={styles.phoneButtonText}>+91 9718909529</Text>
                </View>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </AppBackground>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },
  container: { flex: 1, paddingHorizontal: wp('4%') },
  headerSection: {
    marginTop: hp('4.5%'),
    marginVertical: hp('2%'),
    paddingBottom: hp('3%'),
    borderColor: '#D4E8E2',
    borderBottomWidth: 1,
  },
  heading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  subheading: {
    fontSize: FONT_SIZE.sm,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginTop: hp('0.8%'),
  },
  paymentText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    marginTop: hp('1%'),
  },
  separator: {
    height: 1,
    backgroundColor: '#C8D8D3',
    width: '100%',
    marginVertical: hp('1.5%'),
    marginTop: hp('3.2%'),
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
  accordionItem: {
    marginBottom: hp('1%'),
    borderColor: '#D4E8E2',
    borderBottomWidth: 1,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp('1%'),
    flexWrap: 'wrap',
  },
  accordionTitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.primary,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  accordionIndicator: {
    fontSize: wp('3.8%'),
    color: '#2B4E48',
    fontWeight: 'bold',
    marginLeft: wp('2%'),
  },
  accordionContent: { paddingVertical: hp('1%'), paddingBottom: hp('2.5%') },
  documentBox: {
    borderWidth: 1,
    borderColor: '#EEE4D5',
    borderRadius: 8,
    marginBottom: hp('2%'),
    padding: wp('4%'),
  },
  documentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  documentInfo: { flex: 1 },
  documentTitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: hp('0.5%'),
  },
  documentDate: { fontSize: wp('3.2%'), color: '#5F9786', fontWeight: '500' },
  documentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('3%'),
    paddingHorizontal: wp('2%'),
    borderColor: '#EEE4D5',
    borderWidth: 1,
    borderRadius: 16,
  },
  iconButton: { padding: wp('1.5%'), borderRadius: 5 },
  iconButtonCenter: {
    padding: wp('1.5%'),
    borderRightWidth: 1,
    // borderLeftWidth: 1,
    borderColor: '#EEE4D5',
  },
  assistanceView: { marginTop: hp('4.4%') },
  assistanceTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: hp('3%'),
  },
  assistanceSubTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    color: COLORS.primaryLight,
    marginBottom: hp('2%'),
  },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: wp('3%') },
  emailButtonText: { color: '#fff', fontWeight: '700', fontSize: wp('4%') },
  phoneButtonText: { color: '#fff', fontWeight: '700', fontSize: wp('4%') },
  emailButton: {
    backgroundColor: '#A07E4A',
    paddingVertical: hp('1.5%'),
    borderRadius: 5,
    marginBottom: hp('1.5%'),
    paddingHorizontal: wp('2.5%'),
  },
  phoneButton: {
    backgroundColor: '#2B4E48',
    paddingVertical: hp('1.5%'),
    borderRadius: 5,
    paddingHorizontal: wp('2.5%'),
    flexDirection: 'row',
    gap: wp('2%'),
    alignItems: 'center',
  },
  shimmerHeaderLarge: {
    width: wp('50%'),
    height: hp('3%'),
    borderRadius: 4,
    marginBottom: hp('1%'),
  },
  shimmerHeaderSmall: {
    width: wp('30%'),
    height: hp('2%'),
    borderRadius: 4,
    marginBottom: hp('2%'),
  },
  shimmerChart: {
    width: '100%',
    height: hp('36%'),
    borderRadius: 8,
    marginVertical: hp('3%'),
  },
});
