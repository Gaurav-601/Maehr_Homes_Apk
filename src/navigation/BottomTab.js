import React, { useState, useEffect, useCallback } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

// API
import api from '../api/axiosConfig';

// HOME SCREENS
import DashboardScreen from '../screens/Properties';
import PropertyDetail from '../screens/PropertyDetail';
import ProgressScreen from '../screens/ProgressScreen';
import DocumentScreen from '../screens/DocumentScreen';
import PaymentScreen from '../screens/PaymentScreen';
import HandOverScreen from '../screens/HandOverScreen';
import RevenueScreen from '../screens/RevenueScreen';
import SustainbilityScreen from '../screens/SustainbilityScreen';
import ExploreGoa from '../screens/ExploreGoa';
import CommonListScreen from '../screens/CommonDetailScreen';
import ServiceScreen from '../screens/ServicesScreen';
import AirportPickup from '../screens/AirportPickup';
import CleaningScreen from '../screens/CleaningScreen';
import BlockDateScreen from '../screens/BlockDateScreen';
import PostHandoverPayment from '../screens/PostHandoverPayment';
import ComplaintScreen from '../screens/ComplaintScreen';
import ProfileScreen from '../screens/ProfileScreen';

// SUPPORT
import RelationshipScreen from '../screens/RelationshipScreen';

// NOTIFICATIONS
import NotificationScreen from '../screens/NotificationScreen';
import NotificationDetail from '../screens/NotificationDetail';
import ClientDetail from '../screens/ClientDetail';
import UpcomingProject from '../screens/UpcomingProject';
import { COLORS } from '../theme/Theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={DashboardScreen} />
      <Stack.Screen name="PropertyDetail" component={PropertyDetail} />
      <Stack.Screen name="ProgressScreen" component={ProgressScreen} />
      <Stack.Screen name="DocumentScreen" component={DocumentScreen} />
      <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
      <Stack.Screen
        name="PostHandoverPayment"
        component={PostHandoverPayment}
      />
      <Stack.Screen name="HandOverScreen" component={HandOverScreen} />
      <Stack.Screen name="Revenue" component={RevenueScreen} />
      <Stack.Screen
        name="SustainbilityScreen"
        component={SustainbilityScreen}
      />
      <Stack.Screen name="ExploreGoa" component={ExploreGoa} />
      <Stack.Screen name="CommonListScreen" component={CommonListScreen} />
      <Stack.Screen name="ServiceScreen" component={ServiceScreen} />
      <Stack.Screen name="AirportPickup" component={AirportPickup} />
      <Stack.Screen name="CleaningScreen" component={CleaningScreen} />
      <Stack.Screen name="BlockDate" component={BlockDateScreen} />
    </Stack.Navigator>
  );
}

function SupportStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SupportMain" component={ComplaintScreen} />
    </Stack.Navigator>
  );
}

function NotificationStack({ route }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NotificationMain">
        {props => (
          <NotificationScreen
            {...props}
            onNotificationsSeen={route?.params?.onNotificationsSeen}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="NotificationDetail" component={NotificationDetail} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen name="ClientDetail" component={ClientDetail} />
      <Stack.Screen name="RelationshipScreen" component={RelationshipScreen} />
    </Stack.Navigator>
  );
}

const BottomTab = () => {
  const [hasNotification, setHasNotification] = useState(false);

  const getNotificationStatus = async () => {
    try {
      const saved = await AsyncStorage.getItem('readNotifications');
      const parsedReadNotifications = saved ? JSON.parse(saved) : [];

      const response = await api.get('/user-app');
      const user = response.data?.user;

      const userNotifications = user?.notifications || [];
      const propertyNotifications = [];
      const userProperties = user?.properties || [];

      userProperties.forEach(property => {
        property.notifications?.forEach(notification => {
          propertyNotifications.push({
            ...notification,
            propertyName: property.name,
          });
        });
      });

      const merged = [...userNotifications, ...propertyNotifications];

      const unique = merged.filter(
        (value, index, array) =>
          array.findIndex(item => item.id === value.id) === index,
      );

      unique.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      const unreadNotifications = unique.filter(
        item => !parsedReadNotifications.includes(item.id),
      );

      setHasNotification(unreadNotifications.length > 0);
    } catch (error) {
      console.log('Bottom tab notification error:', error?.message);
      setHasNotification(false);
    }
  };

  useEffect(() => {
    getNotificationStatus();
  }, []);

  useFocusEffect(
    useCallback(() => {
      getNotificationStatus();
    }, []),
  );

  const handleNotificationsSeen = async () => {
    await getNotificationStatus();
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard:true,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarIconStyle: {
          height: '100%',
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#B2C0B2',
        tabBarIcon: ({ color, size, focused }) => {
          let iconName;

          if (route.name === 'Home') iconName = 'home-outline';
          else if (route.name === 'Support') iconName = 'headset-outline';
          else if (route.name === 'Activity Feed') {
            iconName = 'notifications-outline';
          } else if (route.name === 'UpcomingProject') {
            iconName = 'calendar-outline';
          } else if (route.name === 'ProfileScreen') {
            iconName = 'person-outline';
          }

          const circleSize = size + 14;

          return (
            <View
              style={{
                backgroundColor: focused ? '#A07E4A' : 'transparent',
                width: circleSize,
                height: circleSize,
                borderRadius: circleSize / 2,
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 0,
              }}
            >
              <View>
                <Ionicons name={iconName} size={size} color={color} />

                {route.name === 'Activity Feed' && hasNotification && (
                  <View style={styles.badge} />
                )}
              </View>
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Support" component={SupportStack} />
      <Tab.Screen
        name="Activity Feed"
        component={NotificationStack}
        initialParams={{ onNotificationsSeen: handleNotificationsSeen }}
      />
      <Tab.Screen
        name="UpcomingProject"
        component={UpcomingProject}
        listeners={{
          tabPress: e => {
            e.preventDefault();
            Linking.openURL('https://www.maehrhomes.com/our-homes');
          },
        }}
      />
      <Tab.Screen name="ProfileScreen" component={ProfileStack} />
    </Tab.Navigator>
  );
};

export default BottomTab;

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    height: hp('7%'),
    marginHorizontal: wp('2%'),
    marginBottom: hp('2%'),
    borderRadius: wp('12%'),
    backgroundColor: '#446353',
    borderTopWidth: 0,
    elevation: 8,
    paddingBottom: 0,
    paddingTop: 0,
  },

  badge: {
    position: 'absolute',
    top: hp('0.3%'),
    right: -wp('-1%'),
    width: wp('2.2%'),
    height: wp('2.2%'),
    borderRadius: wp('1.1%'),
    backgroundColor: COLORS.white,
  },
});