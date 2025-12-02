import { Text, View } from '@/components/Themed';
import VisitorDetailModal from '@/components/VisitorDetailModal';
import Colors from '@/constants/Colors';
import { deleteVisitor, getAllVisitors, Visitor } from '@/database/database';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function VisitorsScreen() {
  const router = useRouter();
  const { showAlert, AlertComponent } = useCustomAlert();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [filteredVisitors, setFilteredVisitors] = useState<Visitor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const loadVisitors = async () => {
    try {
      const data = await getAllVisitors();
      setVisitors(data);
      setFilteredVisitors(data);
    } catch (error) {
      console.error('Error loading visitors:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadVisitors();
    }, [])
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredVisitors(visitors);
    } else {
      const filtered = visitors.filter(
        (v) =>
          v.nome.toLowerCase().includes(text.toLowerCase()) ||
          v.cidade.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredVisitors(filtered);
    }
  };

  const handleVisitorPress = (visitor: Visitor) => {
    setSelectedVisitor(visitor);
    setModalVisible(true);
  };

  const handleEdit = (visitor: Visitor) => {
    router.push({
      pathname: '/visitor-create',
      params: { 
        editMode: 'true',
        visitorId: visitor.id,
        nome: visitor.nome,
        cidade: visitor.cidade,
        evangelico: visitor.evangelico,
        igreja: visitor.igreja || '',
        possuiCargo: visitor.possuiCargo,
        cargo: visitor.cargo || '',
        primeiraVez: visitor.primeiraVez,
      }
    });
  };

  const handleDelete = async (id: number) => {
    showAlert({
      type: 'warning',
      title: 'Confirmar Exclusão',
      message: 'Deseja realmente excluir este visitante?',
      confirmText: 'Excluir',
      cancelText: 'Cancelar',
      onConfirm: async () => {
        try {
          await deleteVisitor(id);
          showAlert({
            type: 'success',
            title: 'Sucesso',
            message: 'Visitante excluído com sucesso!',
          });
          loadVisitors();
        } catch (error) {
          showAlert({
            type: 'error',
            title: 'Erro',
            message: 'Não foi possível excluir o visitante',
          });
          console.error(error);
        }
      }
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Visitantes</Text>

      <TextInput
        placeholder="Buscar por nome ou cidade..."
        placeholderTextColor="#8e98a8"
        style={styles.search}
        value={searchQuery}
        onChangeText={handleSearch}
      />

      <FlatList
        data={filteredVisitors}
        keyExtractor={(item) => item.id!.toString()}
        contentContainerStyle={{ paddingVertical: 12 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum visitante cadastrado</Text>
            <Text style={styles.emptySubtext}>Clique no botão + para adicionar</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => handleVisitorPress(item)}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{item.nome.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.nome}</Text>
              <Text style={styles.city}>{item.cidade}</Text>
            </View>
            <Text style={styles.chev}>›</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/visitor-create')}>
        <Text style={styles.fabPlus}>+</Text>
      </TouchableOpacity>

      <VisitorDetailModal
        visible={modalVisible}
        visitor={selectedVisitor}
        onClose={() => setModalVisible(false)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
      {AlertComponent}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background, padding: 18 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: Colors.light.text, marginBottom: 12 },
  search: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#f3f5f7',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 2,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  name: { fontSize: 16, fontWeight: '700', color: Colors.light.text },
  city: { color: '#8e98a8', marginTop: 4 },
  chev: { color: '#bfc7cf', fontSize: 22, marginLeft: 8 },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 28,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    elevation: 6,
  },
  fabPlus: { color: '#fff', fontSize: 28, fontWeight: '700' },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.light.text },
  emptySubtext: { fontSize: 14, color: '#8e98a8', marginTop: 8 },
});
