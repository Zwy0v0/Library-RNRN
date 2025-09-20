import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Alert } from 'react-native';

// 创建 axios 实例
const request = axios.create({
  baseURL: 'https://n11851287.ifn666.com/assessment02',
  timeout: 5000,
});

// 添加请求拦截器
request.interceptors.request.use(
  async (config) => {
    // 从 AsyncStorage 获取 token
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // 请求错误处理
    console.error('请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 添加响应拦截器
request.interceptors.response.use(
  (response) => {
    // 2xx 状态码会触发这里
    return response.data; 
  },
  (error) => {
    if (error.response) {
      const status = error.response?.status;

      if (status === 401) {
        // Alert.alert('Unauthorized', 'Token expired or unauthorized, please login');
        AsyncStorage.removeItem('userToken');
        router.replace('/login');
      } else if (status === 500) {
        //
      } else {
        Alert.alert('请求错误', error.message || '未知错误');
      }
    } else {
      AsyncStorage.removeItem('userToken');
      router.replace('/login');
    }

    return Promise.reject(error);
  }
);

export default request;
