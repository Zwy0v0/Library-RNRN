import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import request from '../../utils/request';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [nickName, setNickname] = useState('');
  const [sex, setSex] = useState('male');

  const register = async () => {
    if (!name || !password || !nickName) {
      Alert.alert('Incomplete Form', 'Please fill in all fields.');
      return;
    }

    try {
      const res = await request.post('/api/users', {
        name,
        password,
        nickName,
        sex,
      });

      Alert.alert('Success', 'Successfully create a new member!', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (error) {
      // console.error('注册失败:', error);
      Alert.alert('Registration Failed', 'This account already exists, you cannot register a duplicate username');
    }
  };

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#dee7f1"
        translucent={false}
      />
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Create New Account</Text>
          <Text style={styles.subtitle}>Please fill the form to register</Text>

          <TextInput
            placeholder="Username"
            value={name}
            onChangeText={setName}
            style={styles.input}
            placeholderTextColor="#999"
          />
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            placeholderTextColor="#999"
          />
          <TextInput
            placeholder="Nickname"
            value={nickName}
            onChangeText={setNickname}
            style={styles.input}
            placeholderTextColor="#999"
          />

          <View style={styles.sexContainer}>
            <Text style={styles.sexLabel}>Sex:</Text>
            <TouchableOpacity onPress={() => setSex('male')} style={[styles.sexButton, sex === 'male' && styles.sexSelected]}>
              <Text style={styles.sexText}>Male</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSex('female')} style={[styles.sexButton, sex === 'female' && styles.sexSelected]}>
              <Text style={styles.sexText}>Female</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={register} style={styles.button}>
            <Text style={styles.buttonText}>Create</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#dee7f1',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f1f3f6',
    padding: 12,
    marginVertical: 10,
    borderRadius: 8,
    fontSize: 16,
    color: '#333',
  },
  sexContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  sexLabel: {
    fontSize: 16,
    color: '#333',
    marginRight: 12,
  },
  sexButton: {
    padding: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    marginHorizontal: 5,
  },
  sexSelected: {
    backgroundColor: '#1890ff',
  },
  sexText: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#1890ff',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
