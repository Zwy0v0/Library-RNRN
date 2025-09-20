import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import request from '../../utils/request';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchName, setSearchName] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async (nextPage = 1, reset = false) => {
    if (loading || (!hasMore && !reset)) return;
    setLoading(true);
    try {
      const params = {
        current: nextPage,
        pageSize: 10,
      };
      if (searchName) params.name = searchName;
      if (roleFilter !== 'all') params.role = roleFilter;

      const res = await request.get('/api/users', { params });
      const newData = res.data || [];

      if (reset) {
        setUsers(newData);
      } else {
        setUsers(prev => [...prev, ...newData]);
      }

      setPage(nextPage);
      setHasMore(newData.length === 10);
    } catch (err) {
      // console.error('获取用户失败', err);
      AsyncStorage.removeItem('userToken');
      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1, true);
  }, [searchName, roleFilter]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>👤 {item.nickName}</Text>
      <Text style={styles.nick}>Account: {item.name}</Text>
      <Text style={styles.info}>userRole: {item.role === 'admin' ? 'Admin' : 'User'}</Text>
      <Text style={[styles.info, item.status === 'forbidden' && styles.statusForbidden]}>
        status: {item.status === 'forbidden' ? 'Frobidden' : 'normal'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        <TextInput
          placeholder="Searching by account..."
          value={searchName}
          onChangeText={setSearchName}
          style={styles.search}
        />
        <View style={styles.roleFilter}>
          {['all', 'admin', 'user'].map(r => (
            <TouchableOpacity
              key={r}
              onPress={() => setRoleFilter(r)}
              style={[
                styles.roleButton,
                roleFilter === r && styles.roleButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.roleText,
                  roleFilter === r && styles.roleTextActive,
                ]}
              >
                {r === 'all' ? 'All' : r === 'admin' ? 'Admin' : 'User'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={renderItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.list}
        onEndReached={() => fetchUsers(page + 1)}
        onEndReachedThreshold={0.2}
        ListFooterComponent={loading && <ActivityIndicator size="small" color="#888" />}
        ListEmptyComponent={!loading && <Text style={styles.empty}>There is no User</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f2f4f7',
  },
  filterRow: {
    marginBottom: 12,
  },
  search: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 14,
    marginBottom: 10,
  },
  roleFilter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  roleButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#e4e4e4',
    borderRadius: 6,
  },
  roleButtonActive: {
    backgroundColor: '#1890ff',
  },
  roleText: {
    fontSize: 14,
    color: '#333',
  },
  roleTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
    elevation: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#1890ff',
  },
  nick: {
    fontSize: 14,
    marginBottom: 4,
    color: '#555',
  },
  info: {
    fontSize: 13,
    color: '#666',
  },
  statusForbidden: {
    color: '#d9363e',
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16,
  },
});
