import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { Card, Button, Text, ActivityIndicator } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, 
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Index() {
  const [userInfo, setUserInfo] = useState(null);
  const router = useRouter();
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const json = await AsyncStorage.getItem('userInfo');
        if (json) {
          setUserInfo(JSON.parse(json));
        }
      } catch (e) {
        console.error('读取用户信息失败', e);
      }
    };

    const prepareNotifications = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Notification permission not granted');
      }

      // Android: 设置通知通道
      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
    };

    loadUserInfo();
    prepareNotifications();

  }, []);

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userInfo');
      router.replace('/login');
    } catch (e) {
      Alert.alert('logout failure', e.message);
    }
  };

  const showDatePicker = () => setShowPicker(true);
  const scheduleNotification = async () => {
    const seconds = Math.floor((date.getTime() - Date.now()) / 1000);

    if (seconds <= 0) {
      Alert.alert('Invalid time', 'Please select a future time for the reminder.');
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📚 Time to read!',
        body: 'Don’t forget your reading plan!',
      },
      trigger: {
        seconds,
        repeats: false,
      }, // 使用用户选定的时间
    });
    Alert.alert('Reminder set!', `You'll be reminded on ${date.toLocaleString()}`);
  };

  const search = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission error', 'Please allow access to location information to use this feature');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // 使用 Google Maps 打开附近的图书馆搜索
      const query = `https://www.google.com/maps/search/library/@${latitude},${longitude},14z`;
      Linking.openURL(query);
    } catch (error) {
      console.error('获取位置失败', error);
      Alert.alert('Error', 'Unable to get current location, please try again');
    }
  };

  if (!userInfo) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator animating={true} color="#1890ff" size="large" />
        <Text style={{ marginTop: 10 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.title}>
            <MaterialIcons name="person" size={26} color="#1890ff" /> Welcome, {userInfo.nickName || userInfo.name}!
          </Text>
          <Text style={styles.paragraph}>
            Welcome to our Library Corner! Hope you enjoy reading here!
          </Text>

          <View style={styles.infoBlock}>
            <Text style={styles.info}><MaterialIcons name="account-circle" size={20} /> userName: {userInfo.name}</Text>
            <Text style={styles.info}><MaterialIcons name="badge" size={20} /> nickName: {userInfo.nickName}</Text>
            <Text style={styles.info}><MaterialIcons name="admin-panel-settings" size={20} /> userRole: {userInfo.role}</Text>
            <Text style={styles.info}><MaterialIcons name="verified-user" size={20} /> status: {userInfo.status}</Text>
          </View>

          <Text style={[styles.paragraph, { textAlign: 'center' }]}>
            If the books here don't meet your needs, try searching for a library near you.
          </Text>

          <Button
            mode="contained"
            icon="map-marker"
            onPress={search}
            style={styles.button}
          >
            Search Libraries Near Me
          </Button>
          <Text style={[styles.paragraph, { marginTop: 20 }, { textAlign: 'center' }]}>
            You can also choose a time for Library to remind you of your reading time!
          </Text>
          <Button mode="contained" icon="clock" onPress={showDatePicker} style={styles.button}>
            Pick Reminder Time
          </Button>

          {showPicker && (
            <DateTimePicker
              value={date}
              mode="datetime"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                // setShowPicker(false);
                if (selectedDate) setDate(selectedDate);
              }}
            />
          )}

          <Button mode="contained" icon="alarm" onPress={scheduleNotification} style={styles.button}>
            Set Reading Reminder
          </Button>

          {/* Admin管理模块 */}
          {userInfo.role === 'admin' && (
            <View style={styles.adminSection}>
              <Text style={styles.adminTitle}>Admin Management</Text>
              <Button
                mode="outlined"
                icon="book"
                onPress={() => router.push('/admin/book')}
                style={styles.adminButton}
              >
                Add Books
              </Button>
              <Button
                mode="outlined"
                icon="shape"
                onPress={() => router.push('/admin/category')}
                style={styles.adminButton}
              >
                Add Categories
              </Button>
              <Button
                mode="outlined"
                icon="clipboard-list"
                onPress={() => router.push('/admin/borrow')}
                style={styles.adminButton}
              >
                Add Borrow Records
              </Button>
              <Button
                mode="outlined"
                icon="account-plus"
                onPress={() => router.push('/admin/user')}
                style={styles.adminButton}
              >
                Create New User
              </Button>
            </View>
          )}

          <Button
            mode="contained"
            icon="logout"
            onPress={logout}
            style={[styles.button, { marginTop: 10 }]}
          >
            Log out
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#dee7f1',
  },
  container: {
    padding: 20,
    backgroundColor: '#dee7f1',
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#fff',
    elevation: 4,
  },
  title: {
    fontSize: 22,
    marginBottom: 10,
    color: '#1890ff',
  },
  paragraph: {
    fontSize: 16,
    color: '#444',
  },
  infoBlock: {
    marginTop: 20,
    marginBottom: 20,
  },
  info: {
    fontSize: 16,
    marginBottom: 6,
    color: '#333',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#1890ff',
  },
  adminSection: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: 20,
  },
  adminTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#d32f2f', // 红色醒目提示管理员
  },
  adminButton: {
    marginVertical: 6,
  },
});
