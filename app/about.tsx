import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { Stack } from 'expo-router';
import React from 'react';
import { Linking, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

export default function AboutScreen() {
    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Sobre o App' }} />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View style={styles.logoCircle}>
                        <Text style={styles.logoEmoji}>ℹ️</Text>
                    </View>
                    <Text style={styles.title}>Visitantes AD</Text>
                    <Text style={styles.version}>Versão 1.0.0</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Sobre</Text>
                    <Text style={styles.text}>
                        Sistema de Cadastro de Visitantes da Assembleia de Deus em Chã do Pilar.
                        Este aplicativo foi desenvolvido para facilitar o controle e acompanhamento dos visitantes da igreja.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Como Usar</Text>
                    <View style={styles.bulletPoint}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.text}>Utilize a aba <Text style={styles.bold}>Cadastrar</Text> para registrar novos visitantes.</Text>
                    </View>
                    <View style={styles.bulletPoint}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.text}>Na aba <Text style={styles.bold}>Lista</Text>, você pode visualizar todos os visitantes cadastrados.</Text>
                    </View>
                    <View style={styles.bulletPoint}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.text}>Acesse <Text style={styles.bold}>Relatório</Text> para conpartilhar os dados dos visitantes.</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Desenvolvido por:</Text>
                    <Text style={styles.developerName}>Ivonildo Lima</Text>

                    <TouchableOpacity
                        style={styles.contactButton}
                        onPress={() => Linking.openURL('mailto:ivonildodev@gmail.com')} // Placeholder, can be updated if user provides contact
                    >
                        <Text style={styles.contactButtonText}>Entrar em Contato</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>© {new Date().getFullYear()} Assembleia de Deus Chã do Pilar</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.background,
    },
    scrollContent: {
        padding: 24,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 10,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#e9f0f6',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    logoEmoji: {
        fontSize: 32,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: Colors.light.text,
        marginBottom: 4,
    },
    version: {
        fontSize: 14,
        color: '#6f7a8a',
    },
    section: {
        marginBottom: 28,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 8,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.light.text,
        marginBottom: 12,
    },
    text: {
        fontSize: 15,
        color: '#4b5563',
        lineHeight: 24,
    },
    bold: {
        fontWeight: '600',
        color: Colors.light.tint,
    },
    bulletPoint: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    bullet: {
        fontSize: 15,
        color: Colors.light.tint,
        marginRight: 8,
        lineHeight: 24,
    },
    developerName: {
        fontSize: 20,
        fontWeight: '700',
        color: Colors.light.tint,
        marginTop: 8,
        marginBottom: 16,
        textAlign: 'center',
    },
    contactButton: {
        backgroundColor: '#f3f4f6',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    contactButtonText: {
        color: Colors.light.text,
        fontWeight: '600',
        fontSize: 14,
    },
    footer: {
        alignItems: 'center',
        marginTop: 20,
    },
    footerText: {
        fontSize: 12,
        color: '#9ca3af',
    },
});
