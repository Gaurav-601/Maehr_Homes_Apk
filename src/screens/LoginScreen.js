import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Image,
  View,
  TouchableOpacity,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Animated,
  Modal,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput } from 'react-native-paper';
import RememberMeCheckbox from '../common/Checkbox';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';
import Logo from '../../assets/images/logo-svg.svg';
import api from '../api/axiosConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppBackground from '../common/AppBackground';

const Popup = ({ visible, type = 'success', message, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.popupOverlay}>
        <View
          style={[
            styles.popupBox,
            { borderColor: type === 'error' ? '#ff4d4d' : '#2B4E48' },
          ]}
        >
          <Text
            style={[
              styles.popupTitle,
              { color: type === 'error' ? '#ff4d4d' : '#2B4E48' },
            ]}
          >
            {type === 'error' ? 'Error' : 'Success'}
          </Text>

          <Text style={styles.popupMessage}>{message}</Text>

          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.popupButton,
              { backgroundColor: type === 'error' ? '#ff4d4d' : '#2B4E48' },
            ]}
          >
            <Text style={styles.popupButtonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const [popupVisible, setPopupVisible] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [popupType, setPopupType] = useState('success');

  const showPopup = (type, msg) => {
    setPopupType(type);
    setPopupMessage(msg);
    setPopupVisible(true);
  };

  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          navigation.replace('MainTabs');
        }
      } catch (error) {
        console.error('Token Check Error:', error);
      }
    };
    checkLoginStatus();
  }, []);

  useEffect(() => {
    (async () => {
      const savedUsername = await AsyncStorage.getItem('username');
      const savedPassword = await AsyncStorage.getItem('password');
      const savedRemember = await AsyncStorage.getItem('remember');

      if (savedRemember === 'true') {
        setUsername(savedUsername || '');
        setPassword(savedPassword || '');
        setRemember(true);
      }
    })();
  }, []);

  // Keyboard animation
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () =>
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }).start(),
    );

    const hide = Keyboard.addListener('keyboardDidHide', () =>
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 10,
        useNativeDriver: true,
      }).start(),
    );

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const handleLogin = async () => {
    if (!username || !password) {
      showPopup('error', 'Please enter both username and password.');
      return;
    }

    try {
      const response = await api.post('/login-app', {
        email: username,
        password: password,
      });

      const data = response.data;
      const user = data?.user;

      if (user && user.status === 0) {
        await AsyncStorage.removeItem('token');
        showPopup('error', 'You are an inactive user.');
        return;
      }

      if (data?.token) {
        await AsyncStorage.setItem('token', data.token);
        showPopup('success', 'Login Successful');

        setTimeout(() => {
          setPopupVisible(false);
          navigation.replace('MainTabs');
        }, 1200);
        return;
      }

      if (data?.message) {
        showPopup('error', data.message);
        return;
      }

      showPopup('error', 'Unexpected response from server');
    } catch (error) {
      const serverMessage =
        error.response?.data?.message ||
        JSON.stringify(error.response?.data?.errors) ||
        'Server returned an error';

      showPopup('error', serverMessage);
    }
  };

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <Popup
          visible={popupVisible}
          type={popupType}
          message={popupMessage}
          onClose={() => setPopupVisible(false)}
        />

        <KeyboardAvoidingView
          style={{ flex: 1, width: '100%' }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.innerContainer}>
              <Logo style={styles.logo} />
              {/* <Image
              source={require('../../assets/images/logo.png')}
              style={styles.logo}
            /> */}

              <TextInput
                label="Username"
                mode="outlined"
                outlineColor="#2B4E48"
                activeOutlineColor="#2B4E48"
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                theme={{
                  colors: {
                    text: '#000',
                    background: '#fff',
                    surface: '#fff',
                  },
                }}
              />

              <TextInput
                label="Password"
                mode="outlined"
                secureTextEntry
                outlineColor="#2B4E48"
                activeOutlineColor="#2B4E48"
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                theme={{
                  colors: {
                    text: '#000',
                    background: '#fff',
                    surface: '#fff',
                  },
                }}
              />

              <RememberMeCheckbox
                checked={remember}
                onChange={() => setRemember(!remember)}
              />

              <TouchableOpacity onPress={handleLogin} style={styles.button}>
                <Text style={styles.btnText}>Login</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <Animated.View style={[styles.bottomImage, { opacity: fadeAnim }]}>
          <Image
            source={require('../../assets/images/bottom.png')}
            style={{ width: wp('25%'), height: hp('23%') }}
            resizeMode="contain"
          />
        </Animated.View>
      </SafeAreaView>
    </AppBackground>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('5.5%'),
  },
  container: { flex: 1 },
  popupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popupBox: {
    width: '75%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  popupTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  popupMessage: { fontSize: 16, textAlign: 'center', marginBottom: 15 },
  popupButton: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 8,
  },
  popupButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerContainer: { width: wp('85%'), alignItems: 'center' },
  logo: { width: wp('40%'), height: hp('20%'), marginBottom: hp('5%') },
  input: {
    width: '100%',
    marginBottom: hp('2%'),
    backgroundColor: '#fff', // ← DO NOT REMOVE
  },
  button: {
    width: '100%',
    backgroundColor: '#2B4E48',
    paddingVertical: hp('1.5%'),
    marginTop: hp('2%'),
    borderRadius: 6,
  },
  btnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bottomImage: { position: 'absolute', bottom: 0, right: 0, height: hp('18%') },
});
