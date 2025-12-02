import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { getAllVisitors, Visitor } from '@/database/database';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { ScrollView, Share, StyleSheet, TouchableOpacity } from 'react-native';

type Period = 'today' | '30days' | '6months' | 'all';

export default function ReportScreen() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [filteredVisitors, setFilteredVisitors] = useState<Visitor[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('today');
  const { user } = useAuth();
  const { showAlert, AlertComponent } = useCustomAlert();

  const loadVisitors = async () => {
    try {
      const data = await getAllVisitors();
      setVisitors(data);
      filterByPeriod(data, selectedPeriod);
    } catch (error) {
      console.error('Error loading visitors:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadVisitors();
    }, [])
  );

  const filterByPeriod = (data: Visitor[], period: Period) => {
    const now = new Date();
    let filtered = data;

    if (period === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filtered = data.filter(v => {
        const visitorDate = new Date(v.dataCadastro);
        visitorDate.setHours(0, 0, 0, 0);
        return visitorDate.getTime() === today.getTime();
      });
    } else if (period === '30days') {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = data.filter(v => new Date(v.dataCadastro) >= thirtyDaysAgo);
    } else if (period === '6months') {
      const sixMonthsAgo = new Date(now.getTime() - 6 * 30 * 24 * 60 * 60 * 1000);
      filtered = data.filter(v => new Date(v.dataCadastro) >= sixMonthsAgo);
    }

    setFilteredVisitors(filtered);
  };

  const handlePeriodChange = (period: Period) => {
    setSelectedPeriod(period);
    filterByPeriod(visitors, period);
  };

  // Estatísticas
  const total = filteredVisitors.length;
  const evangelicos = filteredVisitors.filter(v => v.evangelico === 'Sim').length;
  const naoEvangelicos = filteredVisitors.filter(v => v.evangelico === 'Não').length;
  const primeiraVez = filteredVisitors.filter(v => v.primeiraVez === 'Sim').length;
  
  // Agrupar por cidade
  const cidadesMap = filteredVisitors.reduce((acc, v) => {
    acc[v.cidade] = (acc[v.cidade] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const cidades = Object.entries(cidadesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const shareReport = async () => {
    if (total === 0) {
      showAlert({
        type: 'warning',
        title: 'Aviso',
        message: 'Nenhum visitante no período selecionado',
      });
      return;
    }

    const periodLabel = 
      selectedPeriod === 'today' ? 'Hoje' :
      selectedPeriod === '30days' ? 'Últimos 30 dias' :
      selectedPeriod === '6months' ? 'Últimos 6 meses' : 'Todo o período';

    let message = `📊 *RELATÓRIO DE VISITANTES*\n\n`;
    
    if (user) {
      message += `📝 *Responsável:* ${user.name}\n`;
      message += `⛪ *Congregação:* ${user.congregation}\n\n`;
    }
    
    const now = new Date();
    const dataRelatorio = now.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    message += `📅 *Data:* ${dataRelatorio}\n`;
    message += `⏱️ *Período:* ${periodLabel}\n\n`;
    message += `${'='.repeat(40)}\n\n`;
    
    message += `📈 *ESTATÍSTICAS GERAIS*\n`;
    message += `👥 Total de Visitantes: ${total}\n`;
    message += `✝️ Evangélicos: ${evangelicos}\n`;
    message += `❌ Não Evangélicos: ${naoEvangelicos}\n`;
    message += `🆕 Primeira Vez: ${primeiraVez}\n\n`;
    
    if (cidades.length > 0) {
      message += `🏙️ *TOP CIDADES*\n`;
      cidades.forEach(([cidade, count], index) => {
        message += `${index + 1}. ${cidade}: ${count} visitante(s)\n`;
      });
    }

    try {
      await Share.share({ message });
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Não foi possível compartilhar o relatório',
      });
      console.error(error);
    }
  };
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 18 }}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Relatório de Visitantes</Text>
        <TouchableOpacity onPress={shareReport}>
          <Text style={styles.share}>⤴</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pillsRow}>
        <TouchableOpacity 
          style={[styles.pill, selectedPeriod === 'today' && styles.pillActive]}
          onPress={() => handlePeriodChange('today')}
        >
          <Text style={selectedPeriod === 'today' ? styles.pillTextActive : styles.pillText}>
            Hoje
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.pill, selectedPeriod === '30days' && styles.pillActive]}
          onPress={() => handlePeriodChange('30days')}
        >
          <Text style={selectedPeriod === '30days' ? styles.pillTextActive : styles.pillText}>
            Últimos 30 dias
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.pill, selectedPeriod === '6months' && styles.pillActive]}
          onPress={() => handlePeriodChange('6months')}
        >
          <Text style={selectedPeriod === '6months' ? styles.pillTextActive : styles.pillText}>
            Últimos 6 meses
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.pill, selectedPeriod === 'all' && styles.pillActive]}
          onPress={() => handlePeriodChange('all')}
        >
          <Text style={selectedPeriod === 'all' ? styles.pillTextActive : styles.pillText}>
            Todo o período
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.bigStat}>{total}</Text>
        <Text style={styles.cardLabel}>Total de Visitantes</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.bigStat}>{evangelicos}</Text>
        <Text style={styles.cardLabel}>Evangélicos</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.bigStat}>{naoEvangelicos}</Text>
        <Text style={styles.cardLabel}>Não Evangélicos</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.bigStat}>{primeiraVez}</Text>
        <Text style={styles.cardLabel}>Primeira Vez</Text>
      </View>

      {cidades.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top Cidades</Text>
          {cidades.map(([cidade, count], index) => (
            <View key={cidade} style={styles.cityRow}>
              <Text style={styles.cityRank}>{index + 1}°</Text>
              <Text style={styles.cityName}>{cidade}</Text>
              <Text style={styles.cityCount}>{count}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.exportBtn} onPress={shareReport}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>Compartilhar Relatório</Text>
      </TouchableOpacity>
      {AlertComponent}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: Colors.light.background },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.light.text },
  share: { fontSize: 20, color: Colors.light.tint },
  pillsRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  pill: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#f1f3f6', borderRadius: 20 },
  pillActive: { backgroundColor: Colors.light.tint },
  pillText: { color: '#6b7280', fontSize: 13, fontWeight: '600' },
  pillTextActive: { color: '#fff', fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  bigStat: { fontSize: 32, fontWeight: '800', marginBottom: 4, color: Colors.light.tint },
  cardLabel: { fontSize: 15, color: '#6b7280', fontWeight: '600' },
  cardTitle: { fontWeight: '700', marginBottom: 16, fontSize: 16, color: Colors.light.text },
  cityRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 10, 
    borderBottomWidth: 1, 
    borderBottomColor: '#f3f4f6' 
  },
  cityRank: { 
    width: 32, 
    fontSize: 14, 
    fontWeight: '700', 
    color: Colors.light.tint 
  },
  cityName: { 
    flex: 1, 
    fontSize: 15, 
    color: Colors.light.text,
    fontWeight: '600'
  },
  cityCount: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },
  exportBtn: { marginTop: 12, marginBottom: 20, height: 56, borderRadius: 12, backgroundColor: Colors.light.tint, alignItems: 'center', justifyContent: 'center' },
});
