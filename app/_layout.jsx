import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'react-native';

export default function RootLayout() {

  useEffect(() => {
    const checkLogin = async () => {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        router.replace('/(tabs)');
      } else {
        router.replace('/login');
      }
    };

    checkLogin();
  }, []);

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#dee7f1"
        translucent={false}
      />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}



