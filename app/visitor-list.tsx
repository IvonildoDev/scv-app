import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { getAllVisitors, Visitor } from '@/database/database';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Share, StyleSheet, TouchableOpacity } from 'react-native';

export default function VisitorListScreen() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [filteredVisitors, setFilteredVisitors] = useState<Visitor[]>([]);
  const [showOnlyToday, setShowOnlyToday] = useState(true);
  const { user } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  const loadVisitors = async () => {
    try {
      const data = await getAllVisitors();
      setVisitors(data);
      applyDateFilter(data, showOnlyToday);
    } catch (error) {
      console.error('Error loading visitors:', error);
    }
  };

  const applyDateFilter = (data: Visitor[], todayOnly: boolean) => {
    if (todayOnly) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const filtered = data.filter(v => {
        const visitorDate = new Date(v.dataCadastro);
        visitorDate.setHours(0, 0, 0, 0);
        return visitorDate.getTime() === today.getTime();
      });
      setFilteredVisitors(filtered);
    } else {
      setFilteredVisitors(data);
    }
  };

  const toggleDateFilter = () => {
    const newFilter = !showOnlyToday;
    setShowOnlyToday(newFilter);
    applyDateFilter(visitors, newFilter);
  };

  useFocusEffect(
    useCallback(() => {
      loadVisitors();
    }, [])
  );

  const formatVisitorData = (visitor: Visitor): string => {
    let text = `📋 *VISITANTE*\n\n`;
    text += `👤 *Nome:* ${visitor.nome}\n`;
    text += `🏙️ *Cidade:* ${visitor.cidade}\n`;
    text += `✝️ *Evangélico:* ${visitor.evangelico}\n`;
    
    if (visitor.igreja) {
      text += `⛪ *Igreja:* ${visitor.igreja}\n`;
    }
    
    text += `🙏 *Possui cargo:* ${visitor.possuiCargo}\n`;
    
    if (visitor.cargo) {
      text += `📌 *Cargo:* ${visitor.cargo}\n`;
    }
    
    text += `🆕 *Primeira vez:* ${visitor.primeiraVez}\n`;
    
    const date = new Date(visitor.dataCadastro);
    const formattedDate = date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    text += `📅 *Data:* ${formattedDate}\n`;
    
    // Adicionar dados do usuário logado
    if (user) {
      text += `\n${'─'.repeat(40)}\n`;
      text += `📝 *Cadastrado por:*\n`;
      text += `👨‍💼 ${user.name}\n`;
      text += `⛪ ${user.congregation}\n`;
    }
    
    return text;
  };

  const shareVisitor = async (visitor: Visitor) => {
    try {
      console.log('Dados do usuário ao compartilhar:', user);
      const message = formatVisitorData(visitor);
      await Share.share({
        message: message,
      });
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Não foi possível compartilhar',
      });
      console.error(error);
    }
  };

  const shareAllVisitors = async () => {
    if (filteredVisitors.length === 0) {
      showAlert({
        type: 'warning',
        title: 'Aviso',
        message: 'Nenhum visitante no período selecionado',
      });
      return;
    }

    console.log('Dados do usuário ao compartilhar lista:', user);
    
    try {
      let message = `📊 *LISTA DE VISITANTES*\n\n`;
      
      // Adicionar dados do usuário logado e data
      if (user) {
        message += `📝 *Responsável:*\n`;
        message += `👨‍💼 ${user.name}\n`;
        message += `⛪ ${user.congregation}\n\n`;
      }
      
      const now = new Date();
      const dataEnvio = now.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      message += `📅 *Data do envio:* ${dataEnvio}\n`;
      message += `📋 *Total:* ${filteredVisitors.length} visitante(s)\n`;
      message += `🗓️ *Período:* ${showOnlyToday ? 'Hoje' : 'Todos'}\n`;
      
      message += `${'='.repeat(40)}\n\n`;

      filteredVisitors.forEach((visitor, index) => {
        message += `${index + 1}. ${visitor.nome}\n`;
        message += `   📍 ${visitor.cidade}\n`;
        message += `   ✝️ ${visitor.evangelico}`;
        if (visitor.igreja) {
          message += ` - ${visitor.igreja}`;
        }
        message += `\n   🆕 Primeira vez: ${visitor.primeiraVez}\n`;
        message += `\n`;
      });

      await Share.share({
        message: message,
      });
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Não foi possível compartilhar a lista',
      });
      console.error(error);
    }
  };

  const renderVisitorCard = ({ item }: { item: Visitor }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{item.nome.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.nome}</Text>
          <Text style={styles.city}>{item.cidade}</Text>
        </View>
        <TouchableOpacity 
          style={styles.shareButton} 
          onPress={() => shareVisitor(item)}
        >
          <FontAwesome name="share-alt" size={20} color={Colors.light.tint} />
        </TouchableOpacity>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <FontAwesome name="home" size={14} color="#6b7280" />
          <Text style={styles.infoText}>Evangélico: {item.evangelico}</Text>
        </View>

        {item.igreja && (
          <View style={styles.infoRow}>
            <FontAwesome name="building" size={14} color="#6b7280" />
            <Text style={styles.infoText}>Igreja: {item.igreja}</Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <FontAwesome name="briefcase" size={14} color="#6b7280" />
          <Text style={styles.infoText}>Possui cargo: {item.possuiCargo}</Text>
        </View>

        {item.cargo && (
          <View style={styles.infoRow}>
            <FontAwesome name="tag" size={14} color="#6b7280" />
            <Text style={styles.infoText}>Cargo: {item.cargo}</Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <FontAwesome name="star" size={14} color="#6b7280" />
          <Text style={styles.infoText}>Primeira vez: {item.primeiraVez}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lista Completa</Text>
        <Text style={styles.headerSubtitle}>{filteredVisitors.length} visitante(s)</Text>
      </View>

      <View style={styles.filterRow}>
        <TouchableOpacity 
          style={[styles.filterButton, showOnlyToday && styles.filterButtonActive]}
          onPress={toggleDateFilter}
        >
          <Text style={showOnlyToday ? styles.filterTextActive : styles.filterText}>
            📅 Hoje
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterButton, !showOnlyToday && styles.filterButtonActive]}
          onPress={toggleDateFilter}
        >
          <Text style={!showOnlyToday ? styles.filterTextActive : styles.filterText}>
            📋 Todos
          </Text>
        </TouchableOpacity>
      </View>

      {filteredVisitors.length > 0 && (
        <TouchableOpacity style={styles.shareAllButton} onPress={shareAllVisitors}>
          <FontAwesome name="whatsapp" size={20} color="#fff" />
          <Text style={styles.shareAllText}>Compartilhar Lista ({showOnlyToday ? 'Hoje' : 'Todos'})</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={filteredVisitors}
        keyExtractor={(item) => item.id!.toString()}
        renderItem={renderVisitorCard}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FontAwesome name="inbox" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>Nenhum visitante {showOnlyToday ? 'hoje' : 'cadastrado'}</Text>
            <Text style={styles.emptySubtext}>
              {showOnlyToday ? 'Nenhum cadastro foi feito hoje' : 'Cadastre visitantes para visualizar a lista'}
            </Text>
          </View>
        }
      />
      {AlertComponent}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    padding: 20,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e6ec',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.light.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: Colors.light.tint,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterTextActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  shareAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25D366',
    margin: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    elevation: 3,
  },
  shareAllText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 2,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.light.text,
  },
  city: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  shareButton: {
    padding: 10,
  },
  cardBody: {
    padding: 16,
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#4b5563',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8e98a8',
    marginTop: 8,
    textAlign: 'center',
  },
});
