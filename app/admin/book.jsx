import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import request from '../../utils/request';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddBookScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [cover, setCover] = useState('');
  const [preview, setPreview] = useState(false);
  const [publishAt, setPublishAt] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [stock, setStock] = useState(0);
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [categories, setCategories] = useState([]);

  // 获取分类列表
  useEffect(() => {
    request.get('/api/categories', { params: { page: 1, pageSize: 1000 } }).then((res) => {
      setCategories(res.data);
    });
  }, []);

  const submit = async () => {
    if (!name || !author || !categoryId) {
      Alert.alert('Validation Error', 'Name, Author & Category are mandatory.');
      return;
    }

    try {
      await request.post('/api/books', {
        name,
        author,
        cover,
        publishAt: publishAt.getTime(),
        stock: parseInt(stock),
        description,
        category: categoryId,
      });

      Alert.alert('Success', 'Book created successfully.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (err) {
      Alert.alert('Error', 'Failed to create book.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#e6eef8' }} edges={['top']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#e6eef8"
        translucent={false}
      />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>Add New Book</Text>

          <TextInput
            placeholder="Book Name"
            value={name}
            onChangeText={setName}
            style={styles.input}
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Select Category:</Text>
          <Picker
            selectedValue={categoryId}
            onValueChange={setCategoryId}
            style={styles.picker}
          >
            <Picker.Item label="Please select..." value={null} />
            {categories.map((cat) => (
              <Picker.Item key={cat._id} label={cat.name} value={cat._id} />
            ))}
          </Picker>

          <TextInput
            placeholder="Author"
            value={author}
            onChangeText={setAuthor}
            style={styles.input}
            placeholderTextColor="#999"
          />

          <TextInput
            placeholder="Cover URL"
            value={cover}
            onChangeText={setCover}
            style={styles.input}
            placeholderTextColor="#999"
          />
          <TouchableOpacity onPress={() => setPreview(true)} style={styles.buttonSmall}>
            <Text style={styles.buttonText}>Preview</Text>
          </TouchableOpacity>

          {preview && (
            <Image source={{ uri: cover }} style={styles.imagePreview} />
          )}

          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
            <Text style={styles.dateText}>📅 Publish Date: {publishAt.toDateString()}</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={publishAt}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) setPublishAt(selectedDate);
              }}
            />
          )}

          <TextInput
            placeholder="Stock (number)"
            value={stock}
            onChangeText={setStock}
            keyboardType="numeric"
            style={styles.input}
            placeholderTextColor="#999"
          />

          <TextInput
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
            placeholderTextColor="#999"
          />

          <TouchableOpacity onPress={submit} style={styles.button}>
            <Text style={styles.buttonText}>Create Book</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 20,
    backgroundColor: '#e6eef8',
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 22,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f1f3f6',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
    color: '#333',
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  picker: {
    backgroundColor: '#f1f3f6',
    borderRadius: 8,
    marginBottom: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#1890ff',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonSmall: {
    backgroundColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 16,
  },
  dateButton: {
    backgroundColor: '#f1f3f6',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
});

