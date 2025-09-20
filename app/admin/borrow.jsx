import { View, Text, TouchableOpacity, StyleSheet, Alert, StatusBar } from 'react-native';
import { useEffect, useState } from 'react';
import { Picker } from '@react-native-picker/picker'; // 安装此库
import { useRouter } from 'expo-router';
import request from '../../utils/request';

export default function BorrowScreen() {
  const router = useRouter();
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    // 获取图书列表
    request.get('/api/books', { params: { current: 1, pageSize: 1000 } }).then((res) => setBooks(res.data));
    // 获取用户列表
    request.get('/api/users', { params: { current: 1, pageSize: 1000 } }).then((res) => setUsers(res.data));
  }, []);

  useEffect(() => {
    const book = books.find((b) => b._id === selectedBookId);
    setSelectedBook(book || null);
  }, [selectedBookId]);

  const handleBorrow = async () => {
    if (!selectedBookId || !selectedUserId) {
      Alert.alert('Incomplete Form', 'Please select both book and user.');
      return;
    }

    try {
      await request.post('/api/borrows', {
        book: selectedBookId,
        user: selectedUserId,
      });
      Alert.alert('Success', 'Book successfully borrowed.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (error) {
      Alert.alert('Borrow Failed', 'An error occurred while borrowing.');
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
          <Text style={styles.title}>Borrow Book</Text>
          <Text style={styles.subtitle}>Select a book and a user to proceed</Text>

          <Text style={styles.label}>Select Book:</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedBookId}
              onValueChange={(value) => setSelectedBookId(value)}
            >
              <Picker.Item label="-- Choose a Book --" value="" />
              {books.map((book) => (
                <Picker.Item key={book._id} label={book.name} value={book._id} />
              ))}
            </Picker>
          </View>

          {selectedBook && (
            <Text style={styles.stockText}>
              Stock: {selectedBook.stock > 0 ? selectedBook.stock : 'Out of stock'}
            </Text>
          )}

          <Text style={styles.label}>Select User:</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedUserId}
              onValueChange={(value) => setSelectedUserId(value)}
            >
              <Picker.Item label="-- Choose a User --" value="" />
              {users.map((user) => (
                <Picker.Item key={user._id} label={user.name} value={user._id} />
              ))}
            </Picker>
          </View>

          <TouchableOpacity
            onPress={handleBorrow}
            style={[
              styles.button,
              (!selectedBook || selectedBook.stock <= 0) && styles.buttonDisabled,
            ]}
            disabled={!selectedBook || selectedBook.stock <= 0}
          >
            <Text style={styles.buttonText}>
              {selectedBook?.stock > 0 ? 'Borrow' : 'Cannot Borrow'}
            </Text>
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
  label: {
    fontSize: 16,
    marginBottom: 4,
    color: '#333',
  },
  pickerContainer: {
    backgroundColor: '#f1f3f6',
    borderRadius: 8,
    marginBottom: 16,
  },
  stockText: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#1890ff',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
