import Colors from '@/constants/Colors';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

export default function SplashScreen() {
    const router = useRouter();

    useEffect(() => {
        const timer = setTimeout(() => {
            router.replace('/(tabs)/login');
        }, 2500);

        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.contentContainer}>
                <View style={styles.logoCircle}>
                    <Image
                        source={require('@/assets/images/adsede.png')}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </View>
                <Text style={styles.title}>SCV</Text>
                <Text style={styles.subtitle}>Sistema de Cadastro de Visitantes</Text>
            </View>

            <View style={styles.footer}>
                <ActivityIndicator size="large" color="#fff" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.tint, // #5BD1D7
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 60,
    },
    contentContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        elevation: 5,
    },
    logoImage: {
        width: 80,
        height: 80,
    },
    title: {
        fontSize: 48,
        fontWeight: '800',
        color: '#fff',
        marginBottom: 8,
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '600',
        opacity: 0.9,
    },
    footer: {
        marginBottom: 20,
    },
});
