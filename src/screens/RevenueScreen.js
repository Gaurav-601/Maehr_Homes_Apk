import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import RevenueTab from '../common/RevenueTab';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppBackground from '../common/AppBackground';

const RevenueScreen = ({ navigation, route }) => {
  const { property_unique_id, propertyId, unitId } = route.params || {};

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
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
            <Text style={styles.heading}>Owner Revenue</Text>
          </View>

          <RevenueTab
            property_unique_id={property_unique_id}
            propertyId={propertyId}
            unitId={unitId}
          />
        </ScrollView>
      </SafeAreaView>
    </AppBackground>
  );
};

export default RevenueScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },
  scrollContent: {
    paddingBottom: hp('5%'),
    paddingTop: hp('2%'),
    flexGrow: 1,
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
});