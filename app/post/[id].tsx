import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getUserById } from '../service/auth';
import { commentApi } from '../service/commentApi';
import { postApi } from '../service/postApi';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams();
  const [post, setPost] = useState<any>(null);
  const [author, setAuthor] = useState('');
  const [comments, setComments] = useState<any[]>([]);
  const [commentAuthors, setCommentAuthors] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  const [isAuthor, setIsAuthor] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedContent, setEditedContent] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const postData = await postApi.findOne(Number(id));
        setPost(postData);

        const user = await getUserById(postData.personid);
        setAuthor(user.name || `Pessoa ${postData.personid}`);

        const storedId = await AsyncStorage.getItem('userId');
        const currentUserId = storedId ? parseInt(storedId) : null;
        setIsAuthor(currentUserId === postData.personid);

        setEditedTitle(postData.title);
        setEditedContent(postData.content);

        const postComments = await commentApi.findAllByPostId(postData.id);
        setComments(postComments);

        const authorMap: Record<number, string> = {};
        for (const comment of postComments) {
          if (!authorMap[comment.personid]) {
            const user = await getUserById(comment.personid);
            authorMap[comment.personid] = user.name || `Pessoa ${comment.personid}`;
          }
        }
        setCommentAuthors(authorMap);
      } catch (error) {
        console.error('Erro ao carregar detalhes:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [id]);

  const handleSaveEdit = async () => {
    try {
      await postApi.update(post.id, {
        title: editedTitle,
        content: editedContent,
      });
      setPost({ ...post, title: editedTitle, content: editedContent });
      setEditMode(false);
    } catch (error) {
      console.error('Erro ao salvar edição:', error);
    }
  };

  if (loading || !post) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando post...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.postCard}>
        <View style={styles.authorRow}>
          <Image
            source={{ uri: 'https://ui-avatars.com/api/?name=' + author }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.authorName}>{author}</Text>
            <Text style={styles.postMeta}>Publicado por usuário #{post.personid}</Text>
          </View>
        </View>

        {editMode ? (
          <>
            <TextInput
              style={styles.inputTitle}
              value={editedTitle}
              onChangeText={setEditedTitle}
              placeholder="Título"
            />
            <TextInput
              style={styles.inputContent}
              value={editedContent}
              onChangeText={setEditedContent}
              placeholder="Conteúdo"
              multiline
            />
            <TouchableOpacity style={styles.saveButton} onPress={handleSaveEdit}>
              <Text style={styles.saveButtonText}>Salvar</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.postTitle}>{post.title}</Text>
            <Text style={styles.postContent}>{post.content}</Text>
            {isAuthor && (
              <TouchableOpacity onPress={() => setEditMode(true)}>
                <Text style={styles.editLink}>Editar post</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>

      <Text style={styles.commentHeader}>Comentários</Text>
      {comments.length === 0 ? (
        <Text style={styles.noComments}>Nenhum comentário ainda.</Text>
      ) : (
        comments.map((comment) => (
          <View key={comment.id} style={styles.commentBubble}>
            <Text style={styles.commentAuthor}>{commentAuthors[comment.personid]}</Text>
            <Text style={styles.commentText}>{comment.content}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F0F2F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#555',
  },
  postCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 12,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  postMeta: {
    fontSize: 12,
    color: '#888',
  },
  postTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    color: '#222',
  },
  postContent: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
  },
  inputTitle: {
    fontSize: 18,
    fontWeight: '700',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  inputContent: {
    fontSize: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    height: 120,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  editLink: {
    color: '#007AFF',
    marginTop: 10,
    fontSize: 14,
    fontWeight: '500',
  },
  commentHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  noComments: {
    fontSize: 14,
    color: '#777',
    marginBottom: 20,
  },
  commentBubble: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  commentAuthor: {
    fontWeight: '600',
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: '#333',
  },
});