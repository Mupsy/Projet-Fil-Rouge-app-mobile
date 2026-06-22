import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { Provider, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from '../store/store';
import { ActivityIndicator, View } from 'react-native';
import apiService from '../services/api';
import { colors } from '../constants/theme';

function AuthGuard() {
  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);
  const token = useSelector((state: any) => state.auth.token);

  useEffect(() => {
    apiService.setAuthToken(isAuthenticated ? token : null);
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated]);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surfaceSolid },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen name="home" options={{ title: 'Drone Simulator' }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="game" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: 'Profil' }} />
      <Stack.Screen name="hangar" options={{ title: 'Hangar' }} />
      <Stack.Screen name="settings" options={{ title: 'Paramètres' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bgTop }}>
            <ActivityIndicator size="large" color={colors.neonBlue} />
          </View>
        }
        persistor={persistor}
      >
        <AuthGuard />
      </PersistGate>
    </Provider>
  );
}