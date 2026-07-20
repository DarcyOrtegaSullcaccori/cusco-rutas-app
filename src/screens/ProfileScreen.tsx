import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedScreen from '../components/AnimatedScreen';
import PressableScale from '../components/PressableScale';
import { driver, vehicle } from '../data/mock';
import { colors, radius } from '../theme';

interface Props {
  onLogout: () => void;
}

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}

function InfoRow({ icon, label, value, last }: InfoRowProps) {
  return (
    <>
      <View style={styles.infoRow}>
        <Ionicons name={icon} size={19} color={colors.navy} />
        <View style={styles.flex}>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>{value}</Text>
        </View>
      </View>
      {!last && <View style={styles.hairline} />}
    </>
  );
}

export default function ProfileScreen({ onLogout }: Props) {
  const initials = driver.nombre
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <AnimatedScreen>
        <Text style={styles.title}>Mi perfil</Text>
      </AnimatedScreen>

      <AnimatedScreen delay={90} style={styles.identity}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{driver.nombre}</Text>
        <Text style={styles.role}>Conductor</Text>
      </AnimatedScreen>

      <AnimatedScreen delay={180}>
        <Text style={styles.sectionLabel}>INFORMACIÓN</Text>
        <InfoRow icon="business-outline" label="Empresa" value={driver.empresa} />
        <InfoRow
          icon="key-outline"
          label="ID de credencial"
          value={driver.credencialId}
        />
        <InfoRow
          icon="bus-outline"
          label="Bus asignado"
          value={`${vehicle.nombre} · ${vehicle.placa}`}
          last
        />
      </AnimatedScreen>

      <AnimatedScreen delay={270}>
        <PressableScale style={styles.logout} onPress={onLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.red} />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </PressableScale>
      </AnimatedScreen>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 130,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.7,
  },
  identity: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 26,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  role: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 3,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.muted,
  },
  infoValue: {
    fontSize: 15.5,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 2,
  },
  hairline: {
    height: 1,
    backgroundColor: colors.hairline,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: colors.redSoft,
    borderRadius: radius.pill,
    height: 56,
    marginTop: 36,
  },
  logoutText: {
    color: colors.red,
    fontSize: 15.5,
    fontWeight: '700',
  },
});
