import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AnimatedScreen from '../components/AnimatedScreen';
import PressableScale from '../components/PressableScale';
import { colors, radius } from '../theme';

interface Props {
  onLogin: () => void;
}

export default function LoginScreen({ onLogin }: Props) {
  const [credencialId, setCredencialId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<'credencial' | 'password' | null>(null);
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (!credencialId.trim()) {
      setError('Ingresa la ID de tu credencial.');
      return;
    }
    if (!password.trim()) {
      setError('Ingresa tu contraseña.');
      return;
    }
    setError('');
    onLogin();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Marca */}
          <AnimatedScreen>
            <View style={styles.brand}>
              <Image
                source={require('../../assets/LOGOcr2.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          </AnimatedScreen>

          {/* Formulario */}
          <AnimatedScreen delay={100} style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>ID DE CREDENCIAL</Text>
              <View
                style={[
                  styles.inputRow,
                  focused === 'credencial' && styles.inputRowFocused,
                ]}
              >
                <Ionicons name="key-outline" size={19} color={colors.muted} />
                <TextInput
                  style={styles.input}
                  placeholder="TCUSCO-BUS-001"
                  placeholderTextColor={colors.muted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  value={credencialId}
                  onChangeText={setCredencialId}
                  onFocus={() => setFocused('credencial')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>CONTRASEÑA</Text>
              <View
                style={[
                  styles.inputRow,
                  focused === 'password' && styles.inputRowFocused,
                ]}
              >
                <Ionicons name="lock-closed-outline" size={19} color={colors.muted} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                />
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <PressableScale style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>Ingresar</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </PressableScale>

            <Text style={styles.helper}>
              Usa la ID y contraseña que te entregó tu empresa.
            </Text>
          </AnimatedScreen>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: 28,
    paddingTop: 8,
    paddingBottom: 32,
  },
  // Marca
  brand: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 320,
    height: 320,
  },
  // Formulario
  form: {
    width: '100%',
  },
  field: {
    marginBottom: 24,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: colors.hairline,
    paddingBottom: 10,
    gap: 11,
  },
  inputRowFocused: {
    borderBottomColor: colors.navy,
  },
  input: {
    flex: 1,
    fontSize: 16.5,
    color: colors.ink,
    paddingVertical: 4,
  },
  error: {
    color: colors.red,
    fontSize: 13.5,
    marginBottom: 6,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    height: 58,
    marginTop: 14,
    shadowColor: colors.navy,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '700',
  },
  helper: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 13.5,
    marginTop: 22,
    fontWeight: '500',
  },
});
