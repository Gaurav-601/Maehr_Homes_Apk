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
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Entypo from 'react-native-vector-icons/Entypo';
import api from '../api/axiosConfig';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

const HandoverScreen = ({ route, navigation }) => {
  const { propertyName, unitName, unitId } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [handoverList, setHandoverList] = useState([]);

  useEffect(() => {
    fetchHandoverData();
  }, [unitId]);

  const fetchHandoverData = async () => {
    try {
      setLoading(true);
      console.log('🔹 Sending unitId to API:', unitId);

      const response = await api.get(
        `/possession-and-handover?unit_id=${unitId}`,
      );

      console.log('🔥 FULL API Response:', response.data);

      const user = response.data?.user;
      let allHandover = [];

      user?.properties?.forEach(property => {
        property?.handover?.forEach(handoverItem => {
          allHandover.push({
            propertyName: property.name,
            unitName: unitName || property.name,
            snagFile: handoverItem.snag_file || null,
            snagFileName: handoverItem.origin_name_snag_file || null,
            saleDeedFile: handoverItem.sale_deed_tracker_file || null,
            saleDeedFileName:
              handoverItem.origin_name_sale_deed_tracker_file || null,
          });
        });
      });

      setHandoverList(allHandover);
    } catch (error) {
      console.log('❌ API Error:', error.response?.data || error.message);
      setHandoverList([]);
    } finally {
      setLoading(false);
    }
  };

  const getFileExtension = fileName => {
    if (!fileName || !fileName.includes('.')) return '';
    return fileName.split('.').pop().toLowerCase();
  };

  const openFile = (fileUrl, fileName) => {
    if (!fileUrl) {
      Alert.alert('No Document', 'Document is not available.');
      return;
    }

    const ext = getFileExtension(fileName);

    if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      Linking.openURL(fileUrl).catch(() =>
        Alert.alert('Error', 'Unable to open image'),
      );
      return;
    }

    if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext)) {
      const encodedUrl = encodeURIComponent(fileUrl);
      const viewUrl = `https://docs.google.com/gview?embedded=true&url=${encodedUrl}`;

      Linking.openURL(viewUrl).catch(() =>
        Alert.alert('Error', 'Unable to open document'),
      );
      return;
    }

    Linking.openURL(fileUrl).catch(() =>
      Alert.alert('Error', 'Unable to open file'),
    );
  };

  const getFileIcon = ext => {
    switch (ext) {
      case 'pdf':
        return { name: 'picture-as-pdf', color: '#A07E4A' };
      case 'doc':
      case 'docx':
        return { name: 'description', color: '#A07E4A' };
      case 'xls':
      case 'xlsx':
        return { name: 'table-chart', color: '#A07E4A' };
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'webp':
        return { name: 'image', color: '#A07E4A' };
      default:
        return { name: 'insert-drive-file', color: '#A07E4A' };
    }
  };

  const hasAnyFiles = handoverList.some(
    item =>
      (item.snagFile && item.snagFileName) ||
      (item.saleDeedFile && item.saleDeedFileName),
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
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ marginTop: hp('2%') }}
            >
              <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
            </TouchableOpacity>

            <View style={styles.headerSection}>
              <Text style={styles.subheading}>{propertyName}</Text>
              <Text style={styles.heading}>Possession</Text>
            </View>

            <Text style={styles.innerText}>
              Seamless possession and handover, with complete transparency from
              Maehr Homes
            </Text>

            {!hasAnyFiles ? (
              <View style={styles.emptyStateBox}>
                <Ionicons
                  name="folder-open-outline"
                  size={wp('14%')}
                  color="#7FA49B"
                  style={styles.emptyIcon}
                />
                <Text style={styles.emptyTitle}>
                  No handover documents uploaded yet
                </Text>
              </View>
            ) : (
              handoverList.map((item, index) => (
                <View key={index}>
                  {item.snagFile && item.snagFileName && (
                    <TouchableOpacity style={styles.featureBox}>
                      <View style={styles.featureContent}>
                        <View style={styles.featureTextContainer}>
                          <Text style={styles.featureTitle}>
                            Snag Reporting
                          </Text>

                          <View style={styles.docRow}>
                            {(() => {
                              const ext = getFileExtension(item.snagFileName);
                              const icon = getFileIcon(ext);
                              return (
                                <MaterialIcons
                                  name={icon.name}
                                  size={24}
                                  color={icon.color}
                                />
                              );
                            })()}

                            <TouchableOpacity
                              onPress={() =>
                                openFile(item.snagFile, item.snagFileName)
                              }
                              style={styles.fileNameWrap}
                            >
                              <Text style={styles.docStatus}>
                                {item.snagFileName}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}

                  {item.saleDeedFile && item.saleDeedFileName && (
                    <TouchableOpacity style={styles.featureBox2}>
                      <View style={styles.featureContent}>
                        <View style={styles.featureTextContainer}>
                          <Text style={styles.featureTitle}>
                            Sale Deed Tracker
                          </Text>

                          <View style={styles.docRow}>
                            {(() => {
                              const ext = getFileExtension(item.saleDeedFileName);
                              const icon = getFileIcon(ext);
                              return (
                                <MaterialIcons
                                  name={icon.name}
                                  size={24}
                                  color={icon.color}
                                />
                              );
                            })()}

                            <TouchableOpacity
                              onPress={() =>
                                openFile(
                                  item.saleDeedFile,
                                  item.saleDeedFileName,
                                )
                              }
                              style={styles.fileNameWrap}
                            >
                              <Text style={styles.docStatus}>
                                {item.saleDeedFileName}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}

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

export default HandoverScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },
  container: { flex: 1, paddingHorizontal: wp('4%') },
  scrollContent: { paddingBottom: hp('5%'), paddingTop: hp('2%'), flexGrow: 1 },
  headerSection: {
    marginTop: hp('4.5%'),
    marginVertical: hp('2%'),
    paddingBottom: hp('3%'),
    borderColor: '#D4E8E2',
    borderBottomWidth: 1,
  },
  heading: { fontSize: wp('6.7%'), fontWeight: 'bold', color: '#2B4E48' },
  subheading: { fontSize: wp('3.8%'), fontWeight: 'bold', color: '#A07E4A' },
  innerText: {
    color: '#2B4E48',
    fontSize: hp('2%'),
    fontWeight: '500',
    marginTop: hp('1%'),
    lineHeight: hp('3.2%'),
    marginBottom: hp('3%'),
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

  featureBox: {
    borderWidth: 1,
    borderColor: '#EEE4D5',
    borderRadius: 12,
    marginBottom: hp('2.5%'),
    padding: wp('5%'),
    backgroundColor: '#FFF6E8',
    borderLeftWidth: 3,
    borderLeftColor: '#EEE4D5',
  },
  featureBox2: {
    borderWidth: 1,
    borderColor: '#EEFBF7',
    borderRadius: 12,
    marginBottom: hp('2.5%'),
    padding: wp('5%'),
    backgroundColor: '#EEFBF7',
    borderLeftWidth: 3,
    borderLeftColor: '#D4E8E2',
  },
  featureContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featureTextContainer: { flex: 1, marginRight: wp('3%') },
  featureTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginBottom: hp('1%'),
  },

  assistanceView: { marginTop: hp('4.4%') },
  assistanceTitle: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#2B4E48',
    marginTop: hp('3%'),
  },
  assistanceSubTitle: {
    fontSize: wp('3.8%'),
    fontWeight: '500',
    color: '#5F9786',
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
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: hp('1.2%'),
    gap: wp('2.5%'),
  },
  fileNameWrap: {
    flex: 1,
  },
  docStatus: {
    flex: 1,
    fontSize: wp('3.4%'),
    color: '#A07E4A',
    fontWeight: '500',
  },

  shimmerHeaderLarge: {
    width: wp('50%'),
    height: hp('3%'),
    borderRadius: 4,
    marginBottom: hp('1%'),
  },
  shimmerChart: {
    width: '100%',
    height: hp('36%'),
    borderRadius: 8,
    marginVertical: hp('3%'),
  },
});