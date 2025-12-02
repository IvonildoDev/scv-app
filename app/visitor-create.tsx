import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { insertVisitor, updateVisitor } from '@/database/database';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, TextInput, TouchableOpacity } from 'react-native';

export default function VisitorCreate() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { showAlert, AlertComponent } = useCustomAlert();
  
  const isEditMode = params.editMode === 'true';
  const visitorId = params.visitorId ? Number(params.visitorId) : null;

  const [evangelico, setEvangelico] = useState<boolean | null>(null);
  const [hasRole, setHasRole] = useState(false);
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [church, setChurch] = useState('');
  const [primeiraVez, setPrimeiraVez] = useState<boolean | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (isEditMode && params && !isLoaded) {
      setName(params.nome as string || '');
      setCity(params.cidade as string || '');
      setEvangelico(params.evangelico === 'Sim' ? true : false);
      setChurch(params.igreja as string || '');
      setHasRole(params.possuiCargo === 'Sim');
      setRole(params.cargo as string || '');
      setPrimeiraVez(params.primeiraVez === 'Sim' ? true : false);
      setIsLoaded(true);
    }
  }, [isEditMode, params, isLoaded]);

  const handleCadastrar = async () => {
    if (!name.trim() || !city.trim()) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Por favor, preencha todos os campos obrigatórios',
      });
      return;
    }
    if (evangelico === null) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Por favor, informe se é evangélico',
      });
      return;
    }
    if (evangelico === true && !church.trim()) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Por favor, preencha o nome da igreja',
      });
      return;
    }
    if (primeiraVez === null) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: 'Por favor, informe se é primeira vez',
      });
      return;
    }
    
    const visitorData = {
      nome: name,
      cidade: city,
      evangelico: evangelico ? 'Sim' : 'Não',
      igreja: evangelico ? church : undefined,
      possuiCargo: hasRole ? 'Sim' : 'Não',
      cargo: hasRole ? role : undefined,
      primeiraVez: primeiraVez ? 'Sim' : 'Não',
      dataCadastro: new Date().toISOString()
    };

    try {
      if (isEditMode && visitorId) {
        await updateVisitor(visitorId, visitorData);
        showAlert({
          type: 'success',
          title: 'Sucesso',
          message: `Visitante "${name}" atualizado com sucesso!`,
          onConfirm: () => router.back(),
        });
      } else {
        await insertVisitor(visitorData);
        
        // Limpar formulário após cadastro
        setName('');
        setCity('');
        setChurch('');
        setRole('');
        setEvangelico(null);
        setHasRole(false);
        setPrimeiraVez(null);
        
        showAlert({
          type: 'success',
          title: 'Sucesso',
          message: `Visitante "${name}" cadastrado com sucesso!`,
        });
      }
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Erro',
        message: `Não foi possível ${isEditMode ? 'atualizar' : 'cadastrar'} o visitante`,
      });
      console.error(error);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.pageTitle}>{isEditMode ? 'Editar Visitante' : 'Cadastrar Visitante'}</Text>

      <Text style={styles.sectionTitle}>INFORMAÇÕES PESSOAIS</Text>
      <Text style={styles.label}>Nome completo</Text>
      <TextInput
        placeholder="Digite o nome completo"
        placeholderTextColor="#8e98a8"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <Text style={[styles.label, { marginTop: 18 }]}>Cidade</Text>
      <TextInput
        placeholder="Digite a cidade"
        placeholderTextColor="#8e98a8"
        style={styles.input}
        value={city}
        onChangeText={setCity}
      />

      <Text style={styles.sectionTitle}>INFORMAÇÕES ADICIONAIS</Text>
      <Text style={styles.label}>É evangélico?</Text>
      <View style={styles.rowButtons}>
        <TouchableOpacity
          style={[styles.toggleBtn, evangelico === true && styles.toggleBtnActive]}
          onPress={() => setEvangelico(true)}
        >
          <Text style={[styles.toggleText, evangelico === true && { color: '#08385a' }]}>Sim</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, evangelico === false && styles.toggleBtnActive]}
          onPress={() => setEvangelico(false)}
        >
          <Text style={[styles.toggleText, evangelico === false && { color: '#08385a' }]}>Não</Text>
        </TouchableOpacity>
      </View>

      {evangelico === true && (
        <>
          <Text style={[styles.label, { marginTop: 20 }]}>Nome da Igreja</Text>
          <TextInput
            placeholder="Digite o nome da igreja"
            placeholderTextColor="#8e98a8"
            style={styles.input}
            value={church}
            onChangeText={setChurch}
          />
        </>
      )}

      <View style={styles.switchRow}>
        <Text style={styles.label}>Possui alguma função na igreja?</Text>
        <Switch value={hasRole} onValueChange={setHasRole} trackColor={{ false: '#e1e6ec', true: Colors.light.tint }} />
      </View>

      {hasRole && (
        <>
          <Text style={[styles.label, { marginTop: 20 }]}>Qual é a função?</Text>
          <TextInput
            placeholder="Digite o cargo ou função"
            placeholderTextColor="#8e98a8"
            style={styles.input}
            value={role}
            onChangeText={setRole}
          />
        </>
      )}

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>SOBRE A VISITA</Text>
      <Text style={styles.label}>É sua primeira vez aqui?</Text>
      <View style={styles.rowButtons}>
        <TouchableOpacity
          style={[styles.toggleBtn, primeiraVez === true && styles.toggleBtnActive]}
          onPress={() => setPrimeiraVez(true)}
        >
          <Text style={[styles.toggleText, primeiraVez === true && { color: '#08385a' }]}>Sim</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, primeiraVez === false && styles.toggleBtnActive]}
          onPress={() => setPrimeiraVez(false)}
        >
          <Text style={[styles.toggleText, primeiraVez === false && { color: '#08385a' }]}>Não</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleCadastrar}>
        <Text style={styles.buttonText}>{isEditMode ? 'Atualizar' : 'Cadastrar'}</Text>
      </TouchableOpacity>
      {AlertComponent}
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, backgroundColor: Colors.light.background, paddingBottom: 100 },
  pageTitle: { fontSize: 20, fontWeight: '700', marginBottom: 18, color: Colors.light.text },
  sectionTitle: { color: '#9aa3ad', fontWeight: '700', marginTop: 6, marginBottom: 8 },
  label: { color: Colors.light.text, marginBottom: 8, fontWeight: '600' },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#e1e6ec',
    borderRadius: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  rowButtons: { flexDirection: 'row', gap: 12 },
  toggleBtn: {
    flex: 1,
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e1e6ec',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  toggleBtnActive: { backgroundColor: '#e6f1fb', borderColor: Colors.light.tint },
  toggleText: { color: '#2a3340', fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  button: {
    marginTop: 28,
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
