import { useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet, Image, TouchableOpacity, Share, ScrollView, StatusBar } from 'react-native';
import { useEffect, useState } from 'react';
import request from '../../utils/request';

export default function BookDetail() {
  const { id } = useLocalSearchParams();
  const [book, setBook] = useState(null);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await request.get(`/api/books/${id}`);
        setBook(res.data);
      } catch (error) {
        console.error('获取图书详情失败', error);
      }
    };

    fetchBook();
  }, [id]);

  const handleShare = async () => {
    if (!book) return;
    try {
      await Share.share({
        message: `📚《${book.name}》 by ${book.author}\nCategory：${book.category?.name || 'No Category'}\nDescription：${book.description || 'No Description'}`
      });
    } catch (error) {
      console.error('分享失败', error);
    }
  };

  if (!book) return <Text style={{ textAlign: 'center', marginTop: 50 }}>Loading...</Text>;

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#f0f4f8"
        translucent={false}
      />
      <ScrollView contentContainerStyle={styles.container} >
        <View style={styles.card}>
          <Image
            source={book.cover ? { uri: book.cover } : require('../../assets/images/icon.png')}
            style={styles.cover}
          />
          <Text style={styles.title}>{book.name}</Text>
          <Text style={styles.label}>Author: <Text style={styles.value}>{book.author}</Text></Text>
          <Text style={styles.label}>Category: <Text style={styles.value}>{book.category?.name || 'No Category'}</Text></Text>
          <Text style={styles.label}>PublishAt: <Text style={styles.value}>{book.publishAt ? new Date(book.publishAt).toLocaleDateString() : 'unKnow'}</Text></Text>
          <Text style={styles.label}>Stock: <Text style={styles.value}>{book.stock ?? 'unKnow'}</Text></Text>
          <Text style={styles.label}>Description:</Text>
          <Text style={styles.description}>{book.description || 'No Description'}</Text>
          <Text style={styles.label}>CreateAt: <Text style={styles.value}>{new Date(book.createAt).toLocaleDateString()}</Text></Text>

          <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
            <Text style={styles.shareButtonText}>📤 Share</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f0f4f8',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  cover: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
    resizeMode: 'cover',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#444',
    marginTop: 10,
  },
  value: {
    fontWeight: '400',
    color: '#666',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 6,
  },
  shareButton: {
    marginTop: 24,
    backgroundColor: '#1890ff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
