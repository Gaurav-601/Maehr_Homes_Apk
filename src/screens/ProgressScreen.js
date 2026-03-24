import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  FlatList,
  Image,
} from 'react-native';
import { Linking, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Navbar from '../common/NavBar';
import LinearGradient from 'react-native-linear-gradient';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { BarChart } from 'react-native-gifted-charts';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import api from '../api/axiosConfig';
import { useRoute } from '@react-navigation/native';
import { COLORS, FONT_SIZE } from '../theme/Theme';
import ImageView from 'react-native-image-viewing';
import InternetWrapper from '../common/CheckNet';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

const SCREEN_WIDTH = Dimensions.get('window').width;
const isLargeScreen = SCREEN_WIDTH > 360;

const ProgressScreen = ({ navigation }) => {
  const route = useRoute();
  const { propertyId } = route.params || {};
  const pdfListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [pdfFiles, setPdfFiles] = useState([]);

  const defaultData = {
    property_name: 'Project',
    project_intro: 'No introduction available.',
    foundation_percentage: 0,
    structure_percentage: 0,
    finishing_percentage: 0,
    interiors_percentage: 0,
    handover_percentage: 0,
    foundation_comment: 'No update available.',
    structure_comment: 'No update available.',
    finishing_comment: 'No update available.',
    interiors_comment: 'No update available.',
    handover_comment: 'No update available.',
  };

  const usedData = progressData || defaultData;

  const fetchProgress = async () => {
    try {
      setLoading(true);

      const response = await api.get('/property-progress');
      console.log("Progress Data", response)
      if (response.data?.status && response.data.user) {
        const propertyData = response.data.user.properties.find(
          prop => String(prop.id) === String(propertyId),
        );

        if (!propertyData) {
          setProgressData(null);
          setGalleryImages([]);
          return;
        }

        // console.log for debugging
        console.log('progress data is', propertyData);

        const progress = propertyData?.progress?.[0] || {};

        // Map API images to { uri, caption }
        // const imgArray =
        //   (propertyData?.images || []).map(img => ({
        //     uri: `https://app.maehrhomes.com/storage/propertiesimages/${img.image}`,
        //     caption: img.caption || '',
        //   })) || [];

        // setGalleryImages(imgArray);

        const pdfArray =
          (propertyData?.docs || []).map(doc => ({
            id: doc.id,
            uri: doc.pdf_path,
            title: doc.caption || '',
            position: doc.position,
          })) || [];

        setPdfFiles(pdfArray);

        const finalData = {
          property_name: propertyData?.name || 'Project',
          project_intro: progress.project_intro || null,
          foundation_percentage: Number(progress.foundation_percentage) || 0,
          structure_percentage: Number(progress.structure_percentage) || 0,
          finishing_percentage: Number(progress.finishing_percentage) || 0,
          interiors_percentage: Number(progress.interiors_percentage) || 0,
          handover_percentage: Number(progress.handover_percentage) || 0,
          foundation_comment:
            progress.foundation_comment ||
            'Groundwork, excavation, and structural base completed with precision to ensure long- term strength and durability.',
          structure_comment:
            progress.structure_comment ||
            'Framework, columns, and slabs built using premium materials under strict quality supervision.',
          finishing_comment:
            progress.finishing_comment ||
            'External plastering, flooring, painting, and fittings executed to reflect superior craftsmanship.',
          interiors_comment:
            progress.interiors_comment ||
            'Custom-designed spaces completed with fixtures, lighting, and detailing as per approved plans.',
          handover_comment:
            progress.handover_comment ||
            'Final inspection, documentation, and possession process upon completion and OC approval.',
        };

        setProgressData(finalData);
      } else {
        // API responded but no data
        setProgressData(null);
        setGalleryImages([]);
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Failed to fetch progress data.');
      setProgressData(null);
      setGalleryImages([]);
    } finally {
      setLoading(false);
    }
  };

  const openPDF = async url => {
    try {
      const encodedUrl = encodeURI(url);

      // 📄 OPEN only (no download)
      const viewerUrl = `https://docs.google.com/gview?embedded=true&url=${encodedUrl}`;

      await Linking.openURL(viewerUrl);
    } catch (err) {
      console.log('PDF open error:', err);
      Alert.alert('Error', 'Unable to open PDF');
    }
  };

  useEffect(() => {
    fetchProgress();
  }, [propertyId]);

  const toggleAccordion = index => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const openViewer = index => {
    setViewerIndex(index);
    setViewerVisible(true);
  };

  const chartData = [
    {
      value: usedData.foundation_percentage,
      label: 'Foundation',
      frontColor: '#0D7C47',
    },
    {
      value: usedData.structure_percentage,
      label: 'Structure',
      frontColor: '#0D7C47',
    },
    {
      value: usedData.finishing_percentage,
      label: 'Finishing',
      frontColor: '#0D7C47',
    },
    {
      value: usedData.interiors_percentage,
      label: 'Interiors',
      frontColor: '#0D7C47',
    },
    {
      value: usedData.handover_percentage,
      label: 'Handover',
      frontColor: '#0D7C47',
    },
  ];

  const milestones = [
    { title: 'Foundation', description: usedData.foundation_comment },
    { title: 'Structure', description: usedData.structure_comment },
    { title: 'Finishing', description: usedData.finishing_comment },
    { title: 'Interiors', description: usedData.interiors_comment },
    { title: 'Handover', description: usedData.handover_comment },
  ];

  const scrollLeft = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      pdfListRef.current?.scrollToIndex({
        index: newIndex,
        animated: true,
      });
      setCurrentIndex(newIndex);
    }
  };

  const scrollRight = () => {
    if (currentIndex < pdfFiles.length - 1) {
      const newIndex = currentIndex + 1;
      pdfListRef.current?.scrollToIndex({
        index: newIndex,
        animated: true,
      });
      setCurrentIndex(newIndex);
    }
  };

  return (
    <InternetWrapper onRefresh={fetchProgress}>
    <AppBackground>
        <SafeAreaView style={styles.safeArea}>
        {/* <Navbar /> */}
          {loading ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ marginTop: hp('4%') }}
            >
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerHeaderLarge}
              />
              <ShimmerPlaceholder
                LinearGradient={LinearGradient}
                style={styles.shimmerHeaderSmall}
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
              contentContainerStyle={{ paddingBottom: hp('5%') }}
            >
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{ marginTop: hp('2%') }}
              >
                <MaterialIcons name="arrow-back" size={24} color="#2B4E48" />
              </TouchableOpacity>
              <View style={styles.headerSection}>
                <Text style={styles.subheading}>{usedData.property_name}</Text>
                <Text style={styles.heading}>Construction</Text>
              </View>

              <Text style={styles.progressText}>
                {usedData?.project_intro ||
                  'Our construction process is designed to ensure transparency, quality, and timely delivery. Every stage is executed with meticulous attention to detail and adherence to the highest standards of excellence.'}
              </Text>

              {/* CHART */}
              <View style={styles.chartWrapper}>
                <BarChart
                  data={chartData}
                  barWidth={wp('9%')}
                  spacing={wp('6%')}
                  barBorderRadius={6}
                  frontColor="#0D7C47"
                  yAxisTextStyle={{ color: '#2B4E48', fontSize: hp('1.5%') }}
                  xAxisLabelTextStyle={{
                    color: '#2B4E48',
                    paddingTop: hp('0.8%'),
                    fontSize: wp('2.4%'),
                    transform: [{ rotate: '-35deg' }],
                    textAlign: 'center',
                    width: wp('18%'),
                  }}
                  height={hp('36%')}
                  maxValue={100}
                  noOfSections={5}
                  showValuesAsTopLabel
                  valueTextStyle={{
                    color: '#000',
                    fontSize: hp('1.7%'),
                    fontWeight: 'bold',
                  }}
                  yAxisLabelWidth={20}
                />
              </View>

              {/* GALLERY */}
              {/* <View style={styles.galleryContainer}>
                <Text style={styles.galleryHeading}>Progress Images</Text>

                {galleryImages.length > 0 ? (
                  <>
                    <FlatList
                      data={galleryImages}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      keyExtractor={(_, index) => index.toString()}
                      contentContainerStyle={{ paddingHorizontal: wp('1%') }}
                      renderItem={({ item, index }) => (
                        <TouchableOpacity
                          onPress={() => openViewer(index)}
                          activeOpacity={0.9}
                        >
                          <Image
                            source={{ uri: item.uri }}
                            style={styles.thumbImage}
                            resizeMode="cover"
                          />
                        </TouchableOpacity>
                      )}
                    />

                    <ImageView
                      images={galleryImages.map(img => ({ uri: img.uri }))}
                      imageIndex={viewerIndex}
                      visible={viewerVisible}
                      onRequestClose={() => setViewerVisible(false)}
                      swipeToCloseEnabled
                      doubleTapToZoomEnabled
                    />
                  </>
                ) : (
                  <Text style={styles.noImageText}>No images available.</Text>
                )}
              </View> */}
              {/* DOCUMENTS */}
              <View style={styles.galleryContainer}>
                {/* <Text style={styles.galleryHeading}>Documents</Text> */}

                <View style={styles.pdfWrapper}>
                  {pdfFiles.length > 3 && (
                    <TouchableOpacity
                      style={styles.arrowLeft}
                      onPress={scrollLeft}
                    >
                      <MaterialIcons
                        name="chevron-left"
                        size={28}
                        color="#2B4E48"
                      />
                    </TouchableOpacity>
                  )}

                  <FlatList
                    ref={pdfListRef}
                    data={pdfFiles}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={item => item.id.toString()}
                    getItemLayout={(data, index) => ({
                      length: wp('28%') + wp('4%'),
                      offset: (wp('28%') + wp('4%')) * index,
                      index,
                    })}
                    onMomentumScrollEnd={e => {
                      const index = Math.round(
                        e.nativeEvent.contentOffset.x / (wp('28%') + wp('4%')),
                      );
                      setCurrentIndex(index);
                    }}
                    renderItem={({ item }) => (
                      <View
                        style={[
                          styles.pdfCard,
                          { width: isLargeScreen ? wp('20%') : wp('28%') },
                        ]}
                      >
                        <MaterialIcons
                          name="picture-as-pdf"
                          size={25}
                          color="#C62828"
                        />

                        <Text style={styles.pdfTitle} numberOfLines={2}>
                          {item.title || ''}
                        </Text>

                        <TouchableOpacity
                          style={styles.eyeBtn}
                          onPress={() => openPDF(item.uri)}
                        >
                          <MaterialIcons
                            name="visibility"
                            size={12}
                            color="#fff"
                          />
                        </TouchableOpacity>
                      </View>
                    )}
                  />

                  {pdfFiles.length > 3 && (
                    <TouchableOpacity
                      style={styles.arrowRight}
                      onPress={scrollRight}
                    >
                      <MaterialIcons
                        name="chevron-right"
                        size={28}
                        color="#2B4E48"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* ACCORDION */}
              <View style={styles.accordionContainer}>
                <View style={styles.headerSection}>
                  <Text style={styles.heading2}>Milestones:</Text>
                </View>

                {milestones.map((item, index) => (
                  <View key={index} style={styles.accordionItem}>
                    <TouchableOpacity
                      onPress={() => toggleAccordion(index)}
                      style={styles.accordionHeader}
                    >
                      <Text style={styles.accordionTitle}>{item.title}</Text>
                      <Text style={styles.accordionIndicator}>
                        {activeIndex === index ? '-' : '+'}
                      </Text>
                    </TouchableOpacity>

                    {activeIndex === index && (
                      <View style={styles.accordionContent}>
                        <Text style={styles.accordionText}>
                          {item.description}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
    
      </SafeAreaView>
    </AppBackground>
    </InternetWrapper>
  );
};

export default ProgressScreen;

const styles = StyleSheet.create({
  safeArea: {
   flex: 1, 
     backgroundColor: 'transparent',
     paddingHorizontal: wp('4%'), 
     paddingBottom:hp('5.5%')
  },
  gradientBackground: {
    flex: 1,
    paddingHorizontal: wp('4%'),
  },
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
  progressText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    marginTop: hp('1%'),
  },
  chartWrapper: {
    marginTop: hp('4%'),
    alignItems: 'center',
  },

  /* Gallery */
  galleryContainer: {
    marginTop: hp('4%'),
    // marginBottom: hp('3%'),
  },
  galleryHeading: {
    fontSize: FONT_SIZE.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: hp('2%'),
  },
  thumbImage: {
    width: wp('40%'),
    height: hp('20%'),
    borderRadius: 12,
    marginRight: wp('3%'),
    backgroundColor: '#e8e8e8',
  },
  noImageText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.secondary,
  },
  pdfCard: {
    width: wp('22%'),
    height: hp('11%'),
    backgroundColor: '#e3eed9',
    borderRadius: 16,
    marginRight: wp('4%'),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    // elevation: 3,
  },

  pdfTitle: {
    marginTop: hp('1%'),
    fontSize: wp('3%'),
    color: COLORS.primary,
    textAlign: 'center',
    paddingHorizontal: wp('2%'),
  },

  eyeBtn: {
    position: 'absolute',
    top: hp('1.5%'),
    right: wp('3%'),
    backgroundColor: '#2B4E48',
    padding: wp('2.2%'),
    borderRadius: 50,
  },
  pdfWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  arrowLeft: {
    padding: wp('1%'),
  },

  arrowRight: {
    padding: wp('1%'),
  },

  /* Accordion */
  // accordionContainer: { marginTop: hp('2%') },
  heading2: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.primaryLight,
    fontWeight: 'bold',
    // marginBottom: hp('2%'),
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
    fontSize: FONT_SIZE.sm,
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
  accordionContent: {
    paddingVertical: hp('1%'),
    paddingBottom: hp('2.5%'),
  },
  accordionText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    lineHeight: hp('2.5%'),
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
