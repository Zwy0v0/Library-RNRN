import { View, Text, FlatList, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import request from '../../utils/request';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 两个卡片 + 间距（左右各16，卡片间16）

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchCategories = async (nextPage = 1) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await request.get(`/api/categories?current=${nextPage}&pageSize=10`);
      const newData = res.data || [];
      setCategories(prev => [...prev, ...newData]);
      setPage(nextPage);
      if (newData.length < 10) setHasMore(false);
    } catch (err) {
      // console.error('获取分类失败', err);
      AsyncStorage.removeItem('userToken');
      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.level}>Level: {item.level}</Text>
      {item.level === 2 && item.parent?.name && (
        <Text style={styles.parent}>Parent: {item.parent.name}</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        onEndReached={() => fetchCategories(page + 1)}
        onEndReachedThreshold={0.2}
        ListFooterComponent={
          loading ? <ActivityIndicator style={{ marginVertical: 16 }} /> : null
        }
        ListEmptyComponent={<Text style={styles.empty}>There is no Category</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f7',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  list: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH - 60,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  name: {
    marginTop: 8,
    color: '#1890ff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  level: {
    fontSize: 14,
    color: '#666',
  },
  parent: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 50,
  },
});

