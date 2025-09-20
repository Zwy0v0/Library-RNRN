import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import request from '../../utils/request';

export default function BorrowList() {
  const [borrows, setBorrows] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'on' | 'off'

  const fetchBorrows = async (nextPage = 1) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await request.get(`/api/borrows?current=${nextPage}&pageSize=10`);
      const newData = res.data || [];
      setBorrows(prev => {
        const ids = new Set(prev.map(item => item._id));
        const uniqueNewData = newData.filter(item => !ids.has(item._id));
        return [...prev, ...uniqueNewData];
      });

      setPage(nextPage);
      if (newData.length < 10) setHasMore(false);
    } catch (err) {
      // console.error('获取借阅记录失败', err);
      AsyncStorage.removeItem('userToken');
      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrows();
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp) return '--';
    const d = new Date(timestamp);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };

  const returnBook = async (id) => {
    try {
      await request.put(`/api/borrows/back/${id}`);
      Alert.alert('Return book successfully!');
      setBorrows(prev =>
        prev.map(b => b._id === id ? { ...b, status: 'off', backAt: Date.now() } : b)
      );
    } catch (err) {
      // console.error('归还失败', err);
      Alert.alert('归还失败', '请稍后再试');
    }
  };

  const filteredBorrows = borrows.filter(borrow => {
    if (filterStatus === 'all') return true;
    return borrow.status === filterStatus;
  });

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>📖 {item.book?.name || 'unKnow Book'}</Text>
      <Text style={styles.user}>👤 Borrower: {item.user?.name || 'unKnow User'}</Text>
      <Text style={[styles.status, item.status === 'on' ? styles.statusOn : styles.statusOff]}>
        Status: {item.status === 'on' ? 'unReturned' : 'Returned'}
      </Text>
      <Text style={styles.backAt}>backAt: {formatDate(item.backAt)}</Text>
      {item.status === 'on' && (
        <TouchableOpacity onPress={() => returnBook(item._id)} style={styles.button}>
          <Text style={styles.buttonText}>Return Book</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'all' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('all')}
        >
          <Text style={styles.filterText}>ALL</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'on' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('on')}
        >
          <Text style={styles.filterText}>unReturned</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'off' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('off')}
        >
          <Text style={styles.filterText}>Returned</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredBorrows}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.list}
        onEndReached={() => fetchBorrows(page + 1)}
        onEndReachedThreshold={0.2}
        ListEmptyComponent={<Text style={styles.empty}>There is no Borrow Records</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1890ff',
    marginBottom: 8,
  },
  user: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  status: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  statusOn: {
    color: '#d9363e', // 红色
  },
  statusOff: {
    color: '#999',
  },
  backAt: {
    fontSize: 13,
    color: '#888',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#1890ff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 50,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 8,
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  filterButtonActive: {
    backgroundColor: '#1890ff',
    borderColor: '#1890ff',
  },
  filterText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },
});
