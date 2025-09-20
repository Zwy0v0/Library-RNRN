import { Tabs } from 'expo-router';
import { StatusBar } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';


export default function TabLayout() {
  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1890ff"
        translucent={false}
      />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#dee7f1',
          headerStyle: {
            backgroundColor: '#1890ff',
          },
          headerShadowVisible: false,
          headerTintColor: '#fff',
          tabBarStyle: {
            backgroundColor: '#1890ff',
          },
        }}
      >
        <Tabs.Screen
          name="books"
          options={{
            title: 'Books',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'book' : 'book-outline'} color={color} size={24} />
            ),
          }}
        />
        <Tabs.Screen
          name="category"
          options={{
            title: 'Category',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'albums' : 'albums-outline'} color={color} size={24} />
            ),
          }}
        />
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'home-sharp' : 'home-outline'} color={color} size={24} />
            ),
          }}
        />
        <Tabs.Screen
          name="borrow"
          options={{
            title: 'Borrow',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'time-sharp' : 'time-outline'} color={color} size={24} />
            ),
          }}
        />
        <Tabs.Screen
          name="user"
          options={{
            title: 'Users',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'person' : 'person-outline'} color={color} size={24} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}
