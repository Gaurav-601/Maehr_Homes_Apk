import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  Animated, 
  Dimensions, 
  Alert 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Shell from '../../assets/images/shell.svg';

const { height } = Dimensions.get('window');

const SettingsBottomSheet = forwardRef((props, ref) => {
  const navigation = useNavigation(); // Safe navigation
  const [visible, setVisible] = useState(false);
  const translateY = useRef(new Animated.Value(height)).current;

  const navbarHeight = hp('8%');
  const sheetHeight = height * 0.9 + navbarHeight;

 const menuItems = [
  { id: 1, title: 'Client Details', route: 'ClientScreen' },
  { id: 4, title: 'Relationship Manager', route: 'RelationshipScreen' },
  { id: 5, title: 'Log Out', route: 'LOGOUT' }
];

  useImperativeHandle(ref, () => ({
    expand: () => openSheet(),
    close: () => closeSheet(),
  }));

  const openSheet = () => {
    setVisible(true);
    Animated.timing(translateY, {
      toValue: height - sheetHeight,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  // const handleMenuItemPress = (item) => {
  //   if (item.title === 'Log Out') {
  //     Alert.alert(
  //       'Confirm Logout',
  //       'Are you sure you want to logout?',
  //       [
  //         { text: 'Cancel', style: 'cancel' },
  //         {
  //           text: 'Yes',
  //           onPress: async () => {
  //             try {
  //               await AsyncStorage.removeItem('token');
  //               await AsyncStorage.removeItem('rememberMe');

  //               Alert.alert('Logged Out', 'You have been logged out successfully.', [
  //                 {
  //                   text: 'OK',
  //                   onPress: () => navigation.replace('Login'),
  //                 },
  //               ]);
  //             } catch (error) {
  //               console.log('Logout error:', error);
  //               Alert.alert('Error', 'Failed to logout.');
  //             }
  //           },
  //         },
  //       ],
  //       { cancelable: true }
  //     );
  //   } else {
  //     console.log('Selected:', item.title);
  //     navigation.navigate('ClientScreen')
  //   }
  // };
const handleMenuItemPress = (item) => {
  if (item.route === 'LOGOUT') {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('rememberMe');
            navigation.replace('Login');
          },
        },
      ],
      { cancelable: true }
    );
    return;
  }

  closeSheet();
  navigation.navigate(item.route);
};



  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={closeSheet}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeSheet} />
      
      <Animated.View style={[styles.sheet, { transform: [{ translateY }], height: sheetHeight, top: navbarHeight }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings & Profile</Text>
        </View>
        
        <View style={styles.contentContainer}>
          <View style={styles.content}>
            {menuItems.map((item, index) => (
              <TouchableOpacity 
                key={item.id}
                style={[styles.menuItem, index === menuItems.length - 1 && styles.lastMenuItem]}
                onPress={() => handleMenuItemPress(item)}
              >
                <Text style={styles.menuText}>{item.title}</Text>
                <MaterialIcons name="keyboard-arrow-right" size={wp('6%')} color="#FFFFFF" />
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.shellContainer}>
            <Shell width={wp('25%')} height={hp('12%')} style={styles.shellImage} />
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
});

export default SettingsBottomSheet;

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  sheet: { 
    position: 'absolute',
    width: '100%', 
    backgroundColor: '#EEFBF7',
    overflow: 'hidden', 
  },
  header: { 
    backgroundColor: '#EEFBF7', 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: hp('2%'), 
    paddingHorizontal: wp('5%'), 
    borderBottomWidth: wp('0.25%'), 
    borderBottomColor: '#E8E8E8' 
  },
  title: { fontSize: wp('5.5%'), fontWeight: 'bold', color: '#5F9786' },
  contentContainer: {
    flex: 1,
    backgroundColor: '#5F9786',
    borderTopLeftRadius: wp('4%'),
    borderTopRightRadius: wp('4%'),
    overflow: 'hidden',
  },
  content: { flex: 1 },
  menuItem: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp('2%'), 
    paddingHorizontal: wp('5%'), 
    borderBottomWidth: wp('0.25%'), 
    borderBottomColor: 'rgba(255,255,255,0.3)' 
  },
  lastMenuItem: { borderBottomWidth: 0 },
  menuText: { fontSize: wp('4.4%'), color: '#FFFFFF', fontWeight: '500', flex: 1 },
  shellContainer: { position: 'absolute', bottom: hp('10%'), right: wp('5%'), alignItems: 'flex-end' },
  shellImage: { opacity: 0.7 },
});
