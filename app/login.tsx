import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { getAllVisitors } from '@/database/database';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function LoginScreen() {
  const { user, login, logout } = useAuth();
  const router = useRouter();
  const { showAlert, AlertComponent } = useCustomAlert();
  const [name, setName] = useState('');
  const [congregation, setCongregation] = useState('');
  const [todayStats, setTodayStats] = useState({ total: 0, evangelicos: 0, primeiraVez: 0 });

  const loadTodayStats = async () => {
    try {
      const allVisitors = await getAllVisitors();
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayVisitors = allVisitors.filter(v => {
        const visitorDate = new Date(v.dataCadastro);
        visitorDate.setHours(0, 0, 0, 0);
        return visitorDate.getTime() === today.getTime();
      });

      setTodayStats({
        total: todayVisitors.length,
        evangelicos: todayVisitors.filter(v => v.evangelico === 'Sim').length,
        primeiraVez: todayVisitors.filter(v => v.primeiraVez === 'Sim').length
      });
    } catch (error) {
      console.error('Error loading today stats:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadTodayStats();
      }
    }, [user])
  );

  const handleLogin = () => {
    if (!name.trim() || !congregation.trim()) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Por favor, preencha todos os campos',
      });
      return;
    }
    login(name, congregation);
    setName('');
    setCongregation('');
  };

  const handleLogout = () => {
    logout();
  };

  if (user) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.profileCard}>
          <View style={styles.logoCircle}>
            <Image source={require('@/assets/images/adsede.png')} style={styles.logoImage} resizeMode="contain" />
          </View>
          <Text style={styles.profileTitle}>Bem-vindo ao Sistema!</Text>
          <Text style={styles.welcomeMessage}>
            Sistema de Cadastro de Visitantes da Assembleia de Deus em Chã do Pilar
          </Text>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Nome</Text>
            <Text style={styles.value}>{user.name}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Congregação</Text>
            <Text style={styles.value}>{user.congregation}</Text>
          </View>

          <View style={styles.todayStatsContainer}>
            <Text style={styles.todayStatsTitle}>📊 Cadastros de Hoje</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{todayStats.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{todayStats.evangelicos}</Text>
                <Text style={styles.statLabel}>Evangélicos</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{todayStats.primeiraVez}</Text>
                <Text style={styles.statLabel}>1ª Vez</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.aboutButton} onPress={() => router.push('/about')}>
            <Text style={styles.aboutButtonText}>ℹ️ Sobre o App</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topSpacer} />
      <View style={styles.logoWrap}>
        <View style={styles.logoCircle}>
          <Image source={require('@/assets/images/adsede.png')} style={styles.logoImage} resizeMode="contain" />
        </View>
        <Text style={styles.title}>Bem-vindo(a)!</Text>
        <Text style={styles.subtitle}>Acesse para gerenciar os visitantes.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          placeholder="Digite seu nome"
          style={styles.input}
          placeholderTextColor="#8e98a8"
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { marginTop: 20 }]}>Nome da Congregação</Text>
        <TextInput
          placeholder="Digite o nome da sua congregação"
          style={styles.input}
          placeholderTextColor="#8e98a8"
          value={congregation}
          onChangeText={setCongregation}
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Entrar</Text>
        </TouchableOpacity>
      </View>
      {AlertComponent}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: Colors.light.background,
    flexGrow: 1,
    justifyContent: 'flex-start',
  },
  topSpacer: { height: 20 },
  logoWrap: { alignItems: 'center', marginTop: 20, marginBottom: 24 },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#e9f0f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  logoImage: {
    width: 60,
    height: 60,
  },
  title: { fontSize: 32, fontWeight: '700', color: Colors.light.text },
  subtitle: { fontSize: 16, color: '#6f7a8a', marginTop: 6 },
  form: { marginTop: 12 },
  label: { color: Colors.light.text, marginBottom: 8, fontWeight: '600' },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#e1e6ec',
    borderRadius: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  button: {
    marginTop: 28,
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginTop: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    elevation: 4,
    alignItems: 'center',
  },
  profileTitle: { fontSize: 24, fontWeight: '700', marginBottom: 12, color: Colors.light.text, textAlign: 'center' },
  welcomeMessage: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  infoBox: { marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#e1e6ec', width: '100%' },
  value: { fontSize: 16, fontWeight: '600', color: Colors.light.tint, marginTop: 4 },
  logoutButton: {
    marginTop: 28,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#ff4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayStatsContainer: {
    marginTop: 24,
    width: '100%',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e1e6ec',
  },
  todayStatsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.tint,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  aboutButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignSelf: 'center',
  },
  aboutButtonText: {
    color: Colors.light.text,
    fontWeight: '600',
    fontSize: 14,
  },
});