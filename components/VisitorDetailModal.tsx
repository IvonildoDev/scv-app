import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { Visitor } from '@/database/database';
import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

interface VisitorDetailModalProps {
  visible: boolean;
  visitor: Visitor | null;
  onClose: () => void;
  onEdit: (visitor: Visitor) => void;
  onDelete: (id: number) => void;
}

export default function VisitorDetailModal({ visible, visitor, onClose, onEdit, onDelete }: VisitorDetailModalProps) {
  if (!visitor) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.modalTitle}>Detalhes do Visitante</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <FontAwesome name="times" size={24} color={Colors.light.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>INFORMAÇÕES PESSOAIS</Text>
              
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Nome completo</Text>
                <Text style={styles.fieldValue}>{visitor.nome}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Cidade</Text>
                <Text style={styles.fieldValue}>{visitor.cidade}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>INFORMAÇÕES RELIGIOSAS</Text>
              
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>É evangélico?</Text>
                <Text style={styles.fieldValue}>{visitor.evangelico}</Text>
              </View>

              {visitor.igreja && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Igreja</Text>
                  <Text style={styles.fieldValue}>{visitor.igreja}</Text>
                </View>
              )}

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Possui cargo na igreja?</Text>
                <Text style={styles.fieldValue}>{visitor.possuiCargo}</Text>
              </View>

              {visitor.cargo && (
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Cargo/Função</Text>
                  <Text style={styles.fieldValue}>{visitor.cargo}</Text>
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SOBRE A VISITA</Text>
              
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Primeira vez?</Text>
                <Text style={styles.fieldValue}>{visitor.primeiraVez}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Data do cadastro</Text>
                <Text style={styles.fieldValue}>{formatDate(visitor.dataCadastro)}</Text>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => {
                  onClose();
                  onEdit(visitor);
                }}
              >
                <FontAwesome name="edit" size={18} color="#fff" />
                <Text style={styles.buttonText}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={() => {
                  onClose();
                  onDelete(visitor.id!);
                }}
              >
                <FontAwesome name="trash" size={18} color="#fff" />
                <Text style={styles.buttonText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e6ec',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.light.text,
  },
  closeButton: {
    padding: 8,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    color: '#9aa3ad',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 12,
  },
  field: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: '#6b7280',
    fontSize: 13,
    marginBottom: 4,
    fontWeight: '500',
  },
  fieldValue: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 10,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.tint,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
