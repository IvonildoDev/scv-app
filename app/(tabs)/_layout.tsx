import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { Text, View } from '@/components/Themed';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { user, logout } = useAuth();

  const headerComponent = user ? (
    <View style={headerStyles.container}>
      <Text style={headerStyles.name}>{user.name}</Text>
      <Text style={headerStyles.congregation}>{user.congregation}</Text>
    </View>
  ) : null;

  const headerRight = user ? (
    <TouchableOpacity style={headerStyles.logoutBtn} onPress={logout}>
      <Text style={headerStyles.logoutText}>Sair</Text>
    </TouchableOpacity>
  ) : null;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: useClientOnlyValue(false, true),
        headerTitle: () => headerComponent,
        headerRight: () => headerRight,
      }}
      initialRouteName="login">
      <Tabs.Screen
        name="login"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <TabBarIcon name="user" color={color} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Visitantes',
          tabBarIcon: ({ color }) => <TabBarIcon name="users" color={color} />, 
        }}
      />
      <Tabs.Screen
        name="visitor-list"
        options={{
          title: 'Lista',
          tabBarIcon: ({ color }) => <TabBarIcon name="list-ul" color={color} />, 
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: 'Relatório',
          tabBarIcon: ({ color }) => <TabBarIcon name="bar-chart" color={color} />, 
        }}
      />
      <Tabs.Screen
        name="visitor-create"
        options={{
          title: 'Cadastrar',
          tabBarIcon: ({ color }) => <TabBarIcon name="plus-square" color={color} />, 
        }}
      />
    </Tabs>
  );
}

const headerStyles = StyleSheet.create({
  container: { alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: Colors.light.tint },
  congregation: { fontSize: 12, color: '#6f7a8a', marginTop: 2 },
  logoutBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  logoutText: { color: Colors.light.tint, fontWeight: '700', fontSize: 14 },
});
