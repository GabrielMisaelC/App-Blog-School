import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getUserById } from '../service/auth';
import { commentApi, CreateCommentDto } from '../service/commentApi';
import { postApi } from '../service/postApi';

export default function FeedScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [comments, setComments] = useState<Record<number, any[]>>({});
  const [authors, setAuthors] = useState<Record<number, string>>({});
  const [commentAuthors, setCommentAuthors] = useState<Record<number, string>>({});
  const [newComments, setNewComments] = useState<Record<number, string>>({});
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const loadFeed = async () => {
    try {
      const storedId = await AsyncStorage.getItem('userId');
      if (storedId) setUserId(parseInt(storedId));

      const postList = await postApi.findAll();
      await hydrateFeed(postList);
    } catch (error) {
      console.error('Erro ao carregar feed:', error);
    }
  };

  const hydrateFeed = async (postList: any[]) => {
    const authorMap: Record<number, string> = {};
    const commentMap: Record<number, any[]> = {};
    const commentAuthorMap: Record<number, string> = {};

    for (const post of postList) {
      if (!authorMap[post.personid]) {
        const user = await getUserById(post.personid);
        authorMap[post.personid] = user.name || `Pessoa ${post.personid}`;
      }

      const postComments = await commentApi.findAllByPostId(post.id);
      commentMap[post.id] = postComments;

      for (const comment of postComments) {
        if (!commentAuthorMap[comment.personid]) {
          const user = await getUserById(comment.personid);
          commentAuthorMap[comment.personid] = user.name || `Pessoa ${comment.personid}`;
        }
      }
    }

    setPosts(postList);
    setAuthors(authorMap);
    setComments(commentMap);
    setCommentAuthors(commentAuthorMap);
  };

  useFocusEffect(
    useCallback(() => {
      loadFeed();
    }, [])
  );

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadFeed();
      setLoading(false);
    };
    init();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFeed();
    setRefreshing(false);
  };

  const handleComment = async (postId: number) => {
    if (!userId || !newComments[postId]) return;

    Keyboard.dismiss();

    const newComment: CreateCommentDto = {
      content: newComments[postId],
      published: true,
      postid: postId,
      personid: userId,
    };

    try {
      await commentApi.create(newComment);
      const updatedComments = await commentApi.findAllByPostId(postId);

      const commentAuthorMap = { ...commentAuthors };
      for (const comment of updatedComments) {
        if (!commentAuthorMap[comment.personid]) {
          const user = await getUserById(comment.personid);
          commentAuthorMap[comment.personid] = user.name || `Pessoa ${comment.personid}`;
        }
      }

      setComments((prev) => ({ ...prev, [postId]: updatedComments }));
      setCommentAuthors(commentAuthorMap);
      setNewComments((prev) => ({ ...prev, [postId]: '' }));
    } catch (error) {
      console.error('Erro ao comentar:', error);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (searchTimeout) clearTimeout(searchTimeout);

    const timeout = setTimeout(async () => {
      try {
        if (query.trim() === '') {
          await loadFeed();
          return;
        }

        const result = await postApi.search(query);
        await hydrateFeed(result);
      } catch (error) {
        console.error('Erro na busca:', error);
      }
    }, 500);

   // setSearchTimeout(timeout);
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
  onPress={() =>
    router.push({
      pathname: '/post/[id]',
      params: { id: String(item.id) },
    })
  }
>
      <View style={styles.card}>
        <Text style={styles.author}>{authors[item.personid]}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.content}>
          {item.content.length > 120 ? item.content.slice(0, 120) + '...' : item.content}
        </Text>

        {comments[item.id]?.length > 0 && (
          <View style={styles.commentList}>
            {comments[item.id].map((comment) => (
              <View key={comment.id} style={styles.commentItem}>
                <Text style={styles.commentAuthor}>{commentAuthors[comment.personid]}</Text>
                <Text style={styles.commentText}>{comment.content}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.commentSection}>
          <TextInput
            style={styles.commentInput}
            placeholder="Comente algo..."
            value={newComments[item.id] || ''}
            onChangeText={(text) =>
              setNewComments((prev) => ({ ...prev, [item.id]: text }))
            }
          />
          <TouchableOpacity style={styles.commentButton} onPress={() => handleComment(item.id)}>
            <Text style={styles.commentButtonText}>Enviar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando feed...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar posts..."
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#555' },
  searchContainer: {
    padding: 12,
    backgroundColor: '#F9F9F9',
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  author: { fontSize: 14, fontWeight: '600', color: '#007AFF', marginBottom: 6 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 4, color: '#333' },
  content: { fontSize: 15, color: '#555', marginBottom: 12 },
  commentList: { marginTop: 8 },
  commentItem: { marginBottom: 6 },
  commentAuthor: { fontWeight: '600', fontSize: 14, color: '#444' },
  commentText: { fontSize: 14, color: '#555' },
  commentSection: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  commentInput: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
  },
  commentButton: {
    marginLeft: 8,
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    shadowColor: '#007AFF',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  commentButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});


