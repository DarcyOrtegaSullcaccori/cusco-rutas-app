import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedScreen from '../components/AnimatedScreen';
import OpenStreetMap from '../components/OpenStreetMap';
import PressableScale from '../components/PressableScale';
// Guardado para reutilizar más adelante (botón deslizable de confirmación).
import SlideToAction from '../components/SlideToAction';
import { driver, vehicle } from '../data/mock';
import { colors, radius, shadow } from '../theme';

function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/** Punto de estado con onda expansiva cuando está activo. */
function PulseDot({ active }: { active: boolean }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      const loop = Animated.loop(
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      );
      loop.start();
      return () => loop.stop();
    }
    pulse.setValue(0);
  }, [active, pulse]);

  const color = active ? colors.green : colors.muted;

  return (
    <View style={pulseStyles.container}>
      {active && (
        <Animated.View
          style={[
            pulseStyles.ring,
            {
              borderColor: color,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
              transform: [
                { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) },
              ],
            },
          ]}
        />
      )}
      <View style={[pulseStyles.dot, { backgroundColor: color }]} />
    </View>
  );
}

const pulseStyles = StyleSheet.create({
  container: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
});

export default function HomeScreen() {
  const [rutaActiva, setRutaActiva] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [velocidad, setVelocidad] = useState(0);

  useEffect(() => {
    if (!rutaActiva) return;
    const interval = setInterval(() => {
      setSegundos((s) => s + 1);
      setVelocidad(25 + Math.floor(Math.random() * 20));
    }, 1000);
    return () => clearInterval(interval);
  }, [rutaActiva]);

  const iniciarRuta = () => {
    setSegundos(0);
    setVelocidad(30);
    setRutaActiva(true);
  };

  const finalizarRuta = () => {
    setRutaActiva(false);
    setVelocidad(0);
    Alert.alert('Ruta finalizada', 'La ruta se guardó en tu historial.');
  };

  const initials = driver.nombre
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2);

  return (
    <View style={styles.root}>
      {/* Contenido superior: encabezado + tarjeta del bus */}
      <View style={styles.top}>
        <AnimatedScreen>
          <View style={styles.header}>
            <View style={styles.flex}>
              <Text style={styles.greeting}>Hola, {driver.nombre.split(' ')[0]}</Text>
              <Text style={styles.company}>{driver.empresa}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
        </AnimatedScreen>

        <AnimatedScreen delay={80} style={styles.block}>
          <View style={styles.card}>
            <View style={styles.vehicleRow}>
              <View style={styles.vehicleIcon}>
                <Ionicons name="bus" size={24} color={colors.navy} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.vehicleName}>{vehicle.nombre}</Text>
                <Text style={styles.vehicleType}>{vehicle.tipo}</Text>
              </View>
              <View
                style={[
                  styles.statusChip,
                  rutaActiva ? styles.statusChipOn : styles.statusChipOff,
                ]}
              >
                <PulseDot active={rutaActiva} />
                <Text
                  style={[
                    styles.statusChipText,
                    { color: rutaActiva ? colors.green : colors.muted },
                  ]}
                >
                  {rutaActiva ? 'En ruta' : 'Inactivo'}
                </Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={[styles.statValue, !rutaActiva && styles.statIdle]}>
                  {rutaActiva ? velocidad : '0'}
                </Text>
                <Text style={styles.statLabel}>KM/H</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text
                  style={[styles.statValue, { fontSize: 18 }, !rutaActiva && styles.statIdle]}
                >
                  {rutaActiva ? 'Activo' : 'Apagado'}
                </Text>
                <Text style={styles.statLabel}>GPS</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text
                  style={[
                    styles.statValue,
                    { fontSize: 19, fontVariant: ['tabular-nums'] },
                    !rutaActiva && styles.statIdle,
                  ]}
                >
                  {formatElapsed(segundos)}
                </Text>
                <Text style={styles.statLabel}>EN RUTA</Text>
              </View>
            </View>
          </View>
        </AnimatedScreen>
      </View>

      {/* Mapa (mismos márgenes que las tarjetas, termina sobre la barra) */}
      <View style={styles.mapCard}>
        <View style={styles.mapClip}>
          <OpenStreetMap />
        </View>
      </View>

      {/* Botón flotante sobre el mapa */}
      <View style={styles.floatingCta} pointerEvents="box-none">
        <PressableScale
          style={[styles.ctaBtn, rutaActiva && styles.ctaBtnStop]}
          onPress={rutaActiva ? finalizarRuta : iniciarRuta}
        >
          <View style={styles.ctaContent}>
            <View style={styles.ctaIcon}>
              <Ionicons name={rutaActiva ? 'stop' : 'navigate'} size={20} color="#FFFFFF" />
            </View>
            <View style={styles.flex}>
              <Text style={styles.ctaTitle} numberOfLines={1}>
                {rutaActiva ? 'Finalizar ruta' : 'Iniciar ruta'}
              </Text>
              <Text style={styles.ctaSub} numberOfLines={1}>
                {rutaActiva ? 'Ruta en curso' : 'Comparte tu ubicación'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
          </View>
        </PressableScale>

        {/* Alternativa deslizable — guardada para reutilizar:
        <SlideToAction
          label={rutaActiva ? 'Desliza para finalizar' : 'Desliza para iniciar ruta'}
          successLabel={rutaActiva ? '¡Ruta finalizada!' : '¡Ruta iniciada!'}
          icon={rutaActiva ? 'stop' : 'chevron-forward'}
          onComplete={rutaActiva ? finalizarRuta : iniciarRuta}
        />
        */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: { flex: 1 },
  top: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  // Encabezado
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.6,
  },
  company: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 3,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  block: {
    marginTop: 16,
  },
  // Tarjeta base
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    ...shadow.floating,
  },
  // Bus
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vehicleIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(31, 78, 121, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleName: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  vehicleType: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 3,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    paddingLeft: 8,
    paddingRight: 12,
    paddingVertical: 6,
  },
  statusChipOn: {
    backgroundColor: 'rgba(22, 163, 74, 0.10)',
  },
  statusChipOff: {
    backgroundColor: colors.bg,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.hairline,
    marginVertical: 16,
  },
  // Métricas
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  statIdle: {
    color: colors.muted,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.hairline,
  },
  // Mapa (tarjeta con los mismos márgenes; termina sobre la barra de pestañas)
  mapCard: {
    flex: 1,
    marginTop: 16,
    marginHorizontal: 20,
    marginBottom: 108,
    borderRadius: 24,
    backgroundColor: '#EAF0E6',
    ...shadow.floating,
  },
  mapClip: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
  },
  // Botón flotante sobre la parte baja del mapa
  floatingCta: {
    position: 'absolute',
    left: 56,
    right: 56,
    bottom: 115 ,
  },
  ctaBtn: {
    borderRadius: 18,
    backgroundColor: colors.navy,
    shadowColor: colors.navy,
    shadowOpacity: 0.38,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  ctaBtnStop: {
    backgroundColor: colors.red,
    shadowColor: colors.red,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 15,
    height: 66,
  },
  ctaIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTitle: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  ctaSub: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 2,
  },
});
