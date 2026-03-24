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
import { useRoute } from '@react-navigation/native';
import api from '../api/axiosConfig';
import { COLORS, FONT_SIZE } from '../theme/Theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

const DocumentScreen = ({ navigation }) => {
  const route = useRoute();
  const { propertyId, unitId, propertyName } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [unitData, setUnitData] = useState(null);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    const fetchDocuments = async () => {
      if (!propertyId || !unitId) return;

      try {
        setLoading(true);

        const response = await api.get(`/document-aggrement?unit_id=${unitId}`);
        console.log('API Response:', response.data);

        if (response.data?.status && response.data.user?.properties) {
          const property = response.data.user.properties.find(
            p => String(p.id) === String(propertyId),
          );
          if (!property) return;

          // Filter all documents for this unit
          const unitDocuments =
            property.document?.filter(
              doc => String(property.unit_id) === String(unitId),
            ) || [];

          if (unitDocuments.length === 0) {
            Alert.alert('No Documents', 'No documents uploaded for this unit.');
            setLoading(false);
            return;
          }

          // Set first document for unit info
          setUnitData(unitDocuments[0]);
          // Set all documents for listing
          setDocuments(unitDocuments);
        } else {
          Alert.alert('No Properties', 'No documents found for this unit.');
        }
      } catch (error) {
        console.log('Error:', error.response?.data || error.message);
        Alert.alert('Error', 'Failed to fetch documents.');
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [propertyId, unitId]);

  const handleOpenPDF = url => {
    if (url) Linking.openURL(url);
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        {/* <Navbar /> */}
        {loading ? (
          <ScrollView style={{ marginTop: hp('4%') }}>
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={styles.shimmerHeaderLarge}
            />
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={styles.shimmerHeaderSmall}
            />
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={styles.shimmerChart}
            />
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
              <Text style={styles.subheading}>{propertyName}</Text>
              <Text style={styles.heading}>Agreements</Text>
            </View>

            {/* Unit-specific intro text */}
            <Text style={styles.docsText}>
              {unitData?.introduction_text_document ||
                'Manage your documents securely — Maehr Homes guarantees full transparency.'}
            </Text>

            <View style={styles.listContainer}>
              {documents.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <Ionicons
                    name="document-text-outline"
                    size={wp('14%')}
                    color="#7FA49B"
                    style={styles.emptyIcon}
                  />
                  <Text style={styles.emptyTitle}>
                    No documents uploaded yet
                  </Text>
                </View>
              ) : (
                documents.map((item, idx) => (
                  <View key={idx}>
                    <TouchableOpacity
                      style={styles.listItem}
                      onPress={() => handleOpenPDF(item.documents)}
                      disabled={!item.documents}
                    >
                      <View
                        style={{
                          flex: 1,
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <Text style={styles.listText}>{item.title}</Text>

                        {item.documents ? (
                          <Entypo
                            name="download"
                            size={wp('5%')}
                            color="#2B4E48"
                          />
                        ) : (
                          <Text style={styles.notUploadedText}>
                            Not Uploaded
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>
                    <View style={styles.separator} />
                  </View>
                ))
              )}
            </View>

            {/* Assistance Section */}
            <View style={styles.assistanceView}>
              <Text style={styles.assistanceTitle}>Need Assistance?</Text>
              <Text style={styles.assistanceSubTitle}>
                Contact our Legal Team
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

export default DocumentScreen;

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
    borderColor: '#D4E8D2',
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
  docsText: {
    color: COLORS.primaryLight,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    marginTop: hp('1%'),
  },
  emptyStateBox: {
    marginTop: hp('3%'),
    backgroundColor: '#F4FBF8',
    borderWidth: 1,
    borderColor: '#D4E8D2',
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
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: hp('0.8%'),
  },

  emptySubtitle: {
    fontSize: wp('3.6%'),
    fontWeight: '500',
    color: COLORS.primaryLight,
    textAlign: 'center',
    lineHeight: hp('2.5%'),
  },

  notUploadedText: {
    color: '#C05656',
    fontSize: wp('3.2%'),
    fontWeight: '600',
  },
  separator: {
    height: 1,
    backgroundColor: '#C8D8D3',
    width: '100%',
    marginVertical: hp('1.5%'),
  },
  listContainer: { marginTop: hp('2.2%') },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: hp('0.8%'),
  },
  listText: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.primary,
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
  emailButton: {
    backgroundColor: '#A07E4A',
    paddingVertical: hp('1.5%'),
    borderRadius: 5,
    marginBottom: hp('1.5%'),
    paddingHorizontal: wp('2.5%'),
  },
  emailButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: wp('4%'),
    flexDirection: 'row',
    gap: wp('2%'),
    alignItems: 'center',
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
  phoneButtonText: { color: '#fff', fontWeight: '700', fontSize: wp('4%') },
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
