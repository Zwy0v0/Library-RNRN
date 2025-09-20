import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator, // 用@react-native-picker/picker 或用react-native-paper的Dropdown
} from 'react-native';
import { useRouter, router } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import request from '../../utils/request'; // 你的请求封装

export default function BookList() {
  const route = useRouter();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);


  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await request.get('/api/categories', { params: { current: 1, pageSize: 1000 } });
        // console.log(res);

        setCategories(res.data);
      } catch (error) {
        // console.error('获取分类失败', error);
        AsyncStorage.removeItem('userToken');
        router.replace('/login');
      }
    };
    fetchCategories();
  }, []);

  // 获取书籍数据
  const fetchBooks = async (reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await request.get('/api/books', {
        params: {
          name: searchName,
          category: selectedCategory,
          current: reset ? 1 : page,
          pageSize: 10,
        },
      });
      // console.log(res);
      if (reset) {
        setBooks(res.data);
        setPage(2);
      } else {
        setBooks((prev) => [...prev, ...res.data]);
        setPage((prev) => prev + 1);
      }

      setHasMore(res.data.length === 10);
    } catch (error) {
      // console.error('获取书籍失败', error);
      AsyncStorage.removeItem('userToken');
      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  // 初始化和筛选条件变化时重置
  useEffect(() => {
    fetchBooks(true);
  }, [searchName, selectedCategory]);

  // 渲染每项
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => route.push(`/books/${item._id}`)}
    >
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.info}>author: {item.author}</Text>
      <Text style={styles.info}>Category: {item.category ? item.category.name : 'No Category'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Searching by book name..."
        value={searchName}
        onChangeText={setSearchName}
        style={styles.input}
      />

      {/* 分类选择 */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedCategory}
          onValueChange={(itemValue) => setSelectedCategory(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="All category" value="" />
          {categories.map((cat) => (
            <Picker.Item key={cat._id} label={cat.name} value={cat._id} />
          ))}
        </Picker>
      </View>

      <FlatList
        data={books}
        keyExtractor={(item) => item._id.toString()}
        renderItem={renderItem}
        onEndReached={() => hasMore && fetchBooks()}
        onEndReachedThreshold={0.1}
        ListFooterComponent={loading && <ActivityIndicator size="small" color="#1890ff" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#dee7f1' },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 6,
    marginBottom: 10,
  },
  picker: {
    // height: 40,
    width: '100%',
  },
  item: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    elevation: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1890ff',
  },
  info: {
    fontSize: 14,
    color: '#333',
  },
});