import api from './axiosConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const loginUser = async (email, password) => {
  try {
    const response = await api.post('/login-app', {
      email,
      password,
    });

    if (response.data?.token) {
      await AsyncStorage.setItem('token', response.data.token);
    }

    return response.data;
  } catch (error) {
    console.error('Login error:', error.response?.data || error.message);
    throw error.response?.data || { message: 'Something went wrong' };
  }
};
