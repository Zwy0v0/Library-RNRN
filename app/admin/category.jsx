import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import request from '../../utils/request';
import { Picker } from '@react-native-picker/picker';

export default function CategoryScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [level, setLevel] = useState(1);
  const [parentId, setParentId] = useState(null);
  const [level1Categories, setLevel1Categories] = useState([]);

  // 获取所有 Level 1 分类
  useEffect(() => {
    request.get('/api/categories', { params: { level: 1, page: 1, pageSize: 1000 } })
      .then((res) => {
        setLevel1Categories(res.data);
      });
  }, []);

  const submit = async () => {
    if (!name) {
      Alert.alert('Validation Error', 'Please enter the category name.');
      return;
    }

    if (level === 2 && !parentId) {
      Alert.alert('Validation Error', 'Please select a parent category for level 2.');
      return;
    }

    try {
      await request.post('/api/categories', {
        name,
        level,
        parent: level === 2 ? parentId : null, // 如果是2级分类，绑定父分类的_id
      });

      Alert.alert('Success', 'Category created successfully.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Cannot add duplicate categories.');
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
          <Text style={styles.title}>Add New Category</Text>

          <TextInput
            placeholder="Category Name"
            value={name}
            onChangeText={setName}
            style={styles.input}
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Select Level:</Text>
          <Picker
            selectedValue={level}
            onValueChange={(value) => {
              setLevel(value);
              if (value === 1) setParentId(null); // 重置 parentId
            }}
            style={styles.picker}
          >
            <Picker.Item label="Level 1" value={1} />
            <Picker.Item label="Level 2" value={2} />
          </Picker>

          {level === 2 && (
            <>
              <Text style={styles.label}>Select Parent Category:</Text>
              <Picker
                selectedValue={parentId}
                onValueChange={setParentId}
                style={styles.picker}
              >
                <Picker.Item label="Please select..." value={null} />
                {level1Categories.map((cat) => (
                  <Picker.Item key={cat._id} label={cat.name} value={cat._id} />
                ))}
              </Picker>
            </>
          )}

          <TouchableOpacity onPress={submit} style={styles.button}>
            <Text style={styles.buttonText}>Add Category</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

// 样式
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
    fontSize: 24,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f1f3f6',
    padding: 12,
    marginBottom: 16,
    borderRadius: 8,
    fontSize: 16,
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
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
