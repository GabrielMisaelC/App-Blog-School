import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { getUserById } from '../service/auth';

export default function HomeScreen() {
  const [user, setUser] = useState<{
    name: string;
    isTeacher: boolean;
    isStudent: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (userId) {
          const response = await getUserById(Number(userId));
          setUser({
            name: response.name,
            isTeacher: response.isTeacher,
            isStudent: response.isStudent,
          });
        }
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  const roleText = () => {
    if (user?.isTeacher && user?.isStudent) return '👨‍🏫👨‍🎓 Professor e Aluno';
    if (user?.isTeacher) return '👨‍🏫 Professor';
    if (user?.isStudent) return '👨‍🎓 Aluno';
    return '👤 Usuário';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>🎉 Bem-vindo ao Blog da Escola!</Text>
      <Text style={styles.name}>Olá, {user?.name} 👋</Text>
      <Text style={styles.role}>{roleText()}</Text>
      <Text style={styles.status}>Você está logado com sucesso.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f2f6fc',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1a73e8',
    textAlign: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  role: {
    fontSize: 18,
    marginBottom: 8,
    color: '#555',
  },
  status: {
    fontSize: 16,
    color: '#777',
    textAlign: 'center',
  },
});