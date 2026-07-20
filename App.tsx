import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AnimatedScreen from './src/components/AnimatedScreen';
import BottomTabBar, { Tab } from './src/components/BottomTabBar';
import HistoryScreen from './src/screens/HistoryScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/theme';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  // Tras iniciar sesión, la app muestra "Inicio" (con el mapa integrado).
  const [tab, setTab] = useState<Tab>('home');

  const handleLogin = () => {
    setTab('home');
    setLoggedIn(true);
  };

  const handleLogout = () => {
    setTab('home');
    setLoggedIn(false);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {!loggedIn ? (
        <View style={styles.loginRoot}>
          <LoginScreen onLogin={handleLogin} />
        </View>
      ) : (
        <SafeAreaView style={styles.root} edges={['top']}>
          {/* key={tab} reinicia la animación de entrada al cambiar de pestaña */}
          <AnimatedScreen key={tab} style={styles.flex} dy={12} duration={340}>
            {tab === 'home' && <HomeScreen />}
            {tab === 'history' && <HistoryScreen />}
            {tab === 'profile' && <ProfileScreen onLogout={handleLogout} />}
          </AnimatedScreen>
          <BottomTabBar active={tab} onChange={setTab} />
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loginRoot: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
});
