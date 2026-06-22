import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useDispatch } from 'react-redux';
import { router } from 'expo-router';
import { login } from '../store/slices/authSlice';
import apiService from '../services/api';
import ScreenBackground from '../components/ui/ScreenBackground';
import GlowCard from '../components/ui/GlowCard';
import GradientButton from '../components/ui/GradientButton';
import { colors, spacing, typography } from '../constants/theme';

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const { token, user } =
        mode === 'login'
          ? await apiService.login(email, password)
          : await apiService.register(username, email, password);
      apiService.setAuthToken(token);
      dispatch(login({ user, token }));
      router.replace('/');
    } catch (e: any) {
      const backendMessage = e?.response?.data?.message;
      setError(backendMessage || (mode === 'login' ? 'Identifiants invalides' : "Échec de l'inscription"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenBackground style={styles.fill}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>🚁 Drone Simulator</Text>
          <Text style={styles.subtitle}>Pilotez votre drone en mode libre</Text>

          <GlowCard accent style={styles.card}>
            <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')} style={styles.modeSwitch}>
              <Text style={styles.modeSwitchText}>
                {mode === 'login' ? "Pas encore de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
              </Text>
            </TouchableOpacity>

            {mode === 'register' && (
              <TextInput
                style={styles.input}
                placeholder="Nom d'utilisateur"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {!!error && <Text style={styles.error}>{error}</Text>}

            <GradientButton
              label={mode === 'login' ? 'Se connecter' : "S'inscrire"}
              onPress={handleSubmit}
              loading={loading}
              style={styles.submitBtn}
            />
          </GlowCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  title: { ...typography.title, textAlign: 'center', marginBottom: spacing.xs },
  subtitle: { ...typography.subtitle, textAlign: 'center', marginBottom: spacing.xl },
  card: { width: '100%' },
  modeSwitch: { alignItems: 'center', marginBottom: spacing.md },
  modeSwitchText: { color: colors.neonBlue, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: spacing.sm,
    color: colors.textPrimary,
    fontSize: 16,
  },
  error: { color: colors.danger, marginBottom: spacing.sm, fontSize: 13, textAlign: 'center' },
  submitBtn: { marginTop: spacing.xs },
});
