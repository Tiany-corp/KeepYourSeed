import React, { Component, useState, useEffect, createContext, useContext } from 'react';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, Platform, AppState } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { supabase } from './services/supabase';
import { AudioPlayerProvider } from './contexts/AudioPlayerContext';
import { AlertProvider } from './contexts/AlertContext';
import RecordScreen from './screens/RecordScreen';
import HistoryScreen from './screens/HistoryScreen';
import TrashScreen from './screens/TrashScreen';
import AuthScreen from './screens/AuthScreen';
import GardenScreen from './screens/GardenScreen';
import TreeDetailScreen from './screens/TreeDetailScreen';
import SettingsDrawer from './components/SettingsDrawer';
import AudioPlayer from './components/AudioPlayer';
import { AppContext } from './contexts/AppContext';
import { syncAll } from './services/sync';
import { deduplicateLocalStore } from './services/storage';
import { loadCustomTagsCache, syncCustomTagsWithCloud } from './utils/tags';

const Stack = createNativeStackNavigator();

// --- ERROR BOUNDARY ---
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#FEE2E2' }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#B91C1C', marginBottom: 10 }}>
            ❌ Erreur de rendu
          </Text>
          <Text style={{ fontSize: 14, color: '#292524', textAlign: 'center' }}>
            {this.state.error?.toString()}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

import { usePushNotifications } from './hooks/usePushNotifications';

function AppContent() {
  const [session, setSession] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  // Initialisation des notifications push
  usePushNotifications(session);

  useEffect(() => {
    let authSubscription;

    // Initialisation du cache des étiquettes personnalisées
    loadCustomTagsCache();

    // Récupération de la session en tâche de fond (silencieuse)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        syncCustomTagsWithCloud();
      }
    });

    // Nettoyage des doublons locaux au démarrage
    deduplicateLocalStore();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        syncCustomTagsWithCloud();
      }
    });

    authSubscription = data?.subscription;

    // Pré-calculer la streak globale dès le démarrage pour éviter le délai visuel
    const { getCurrentStreak } = require('./services/storage');
    getCurrentStreak().then(setStreakCount);

    return () => {
      if (authSubscription) authSubscription.unsubscribe();
    };
  }, []);

  // Sync au démarrage et au retour foreground (le cooldown empêche les syncs trop fréquents)
  useEffect(() => {
    const doSync = () => {
      if (session?.user) {
        syncAll(session.user.id).then(result => {
          if (result.success && (result.pushed > 0 || result.pulled > 0)) {
            setRefreshKey(k => k + 1);
            // Recalculer la streak après la synchro
            const { getCurrentStreak } = require('./services/storage');
            getCurrentStreak().then(setStreakCount);
          }
        });
      }
    };

    // Sync au montage
    doSync();

    // Sync au retour foreground (background → active)
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        doSync();
      }
    });

    return () => subscription.remove();
  }, [session?.user?.id]);

  const updateStreak = async () => {
    const { getCurrentStreak } = require('./services/storage');
    const newStreak = await getCurrentStreak();
    setStreakCount(newStreak);
    return newStreak;
  };

  return (
    <AppContext.Provider value={{ session, guestMode: !session, setGuestMode: () => {}, setDrawerOpen, setRefreshKey, streakCount, updateStreak }}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Record"
          screenOptions={{ headerShown: false, animation: 'none' }}
        >
          <Stack.Screen name="Record" component={RecordScreen} />
          <Stack.Screen name="History">
            {(props) => <HistoryScreen {...props} key={refreshKey} />}
          </Stack.Screen>
          <Stack.Screen name="Garden" component={GardenScreen} />
          <Stack.Screen name="TreeDetail" component={TreeDetailScreen} options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="Trash" component={TrashScreen} />
          <Stack.Screen name="Auth">
            {(props) => (
              <AuthScreen
                {...props}
                onGoBack={() => props.navigation.navigate('Record')}
              />
            )}
          </Stack.Screen>
        </Stack.Navigator>

        {/* Mini player bar global — persiste entre les écrans */}
        <AudioPlayer />
        <SettingsDrawer
          visible={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          session={session}
          onDataCleared={() => setRefreshKey(k => k + 1)}
        />
        <StatusBar style="auto" />
      </NavigationContainer>
    </AppContext.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <ErrorBoundary>
        <AlertProvider>
          <AudioPlayerProvider>
            <View style={styles.container}>
              <AppContent />
            </View>
          </AudioPlayerProvider>
        </AlertProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    ...(Platform.OS === 'web' ? {
      maxWidth: 480,
      width: '100%',
      height: '100vh',
      alignSelf: 'center',
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: '#eee',
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      overflow: 'hidden',
    } : {})
  },
});
