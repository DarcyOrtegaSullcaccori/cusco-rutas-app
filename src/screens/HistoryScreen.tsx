import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedScreen from '../components/AnimatedScreen';
import { routeHistory, RouteRecord } from '../data/mock';
import { colors } from '../theme';

function formatTotalTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h} h ${m} m` : `${h} h`;
}

function RouteEntry({
  ruta,
  isLast,
  isFirst,
}: {
  ruta: RouteRecord;
  isLast: boolean;
  isFirst: boolean;
}) {
  return (
    <View style={styles.entry}>
      {/* Riel de la línea de tiempo */}
      <View style={styles.rail}>
        <View style={[styles.railDot, isFirst && styles.railDotFirst]} />
        {!isLast && <View style={styles.railLine} />}
      </View>

      {/* Contenido */}
      <View style={styles.entryBody}>
        <View style={styles.entryHeader}>
          <Text style={styles.entryDate}>{ruta.fecha}</Text>
          <View style={styles.kmBlock}>
            <Text style={styles.entryKm}>{ruta.distanciaKm}</Text>
            <Text style={styles.entryKmUnit}> km</Text>
          </View>
        </View>

        <View style={styles.hoursRow}>
          <View style={styles.hourBlock}>
            <Text style={styles.hourLabel}>SALIDA</Text>
            <Text style={styles.hourValue}>{ruta.horaInicio}</Text>
          </View>
          <View style={styles.hoursConnector}>
            <View style={styles.hoursConnectorLine} />
            <Ionicons name="bus" size={13} color={colors.muted} />
            <View style={styles.hoursConnectorLine} />
          </View>
          <View style={styles.hourBlock}>
            <Text style={[styles.hourLabel, styles.hourLabelRight]}>LLEGADA</Text>
            <Text style={[styles.hourValue, styles.hourValueRight]}>{ruta.horaFin}</Text>
          </View>
        </View>

        <View style={styles.durationRow}>
          <Ionicons name="hourglass-outline" size={13} color={colors.muted} />
          <Text style={styles.durationText}>{ruta.tiempoTrabajado} al volante</Text>
        </View>

        {!isLast && <View style={styles.entryHairline} />}
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const totalKm = routeHistory.reduce((acc, r) => acc + r.distanciaKm, 0);
  const totalMin = routeHistory.reduce((acc, r) => acc + r.minutos, 0);

  // Agrupa las rutas por mes conservando el orden.
  const groups: { grupo: string; rutas: RouteRecord[] }[] = [];
  for (const ruta of routeHistory) {
    const last = groups[groups.length - 1];
    if (last && last.grupo === ruta.grupo) {
      last.rutas.push(ruta);
    } else {
      groups.push({ grupo: ruta.grupo, rutas: [ruta] });
    }
  }

  let entryIndex = 0;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <AnimatedScreen>
        <Text style={styles.title}>Historial</Text>
        <Text style={styles.subtitle}>Tus rutas realizadas</Text>
      </AnimatedScreen>

      {/* Resumen general */}
      <AnimatedScreen delay={90}>
        <View style={styles.hairline} />
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{routeHistory.length}</Text>
            <Text style={styles.statLabel}>RUTAS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{totalKm}</Text>
            <Text style={styles.statLabel}>KM</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatTotalTime(totalMin)}</Text>
            <Text style={styles.statLabel}>AL VOLANTE</Text>
          </View>
        </View>
        <View style={styles.hairline} />
      </AnimatedScreen>

      {groups.map((group) => (
        <View key={group.grupo}>
          <AnimatedScreen delay={160 + entryIndex * 80}>
            <Text style={styles.groupLabel}>{group.grupo}</Text>
          </AnimatedScreen>
          {group.rutas.map((ruta) => {
            const index = entryIndex++;
            const globalIsFirst = index === 0;
            const isLastOfGroup =
              group.rutas[group.rutas.length - 1].id === ruta.id;
            return (
              <AnimatedScreen key={ruta.id} delay={200 + index * 80} dy={22}>
                <RouteEntry
                  ruta={ruta}
                  isFirst={globalIsFirst}
                  isLast={isLastOfGroup}
                />
              </AnimatedScreen>
            );
          })}
        </View>
      ))}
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
  subtitle: {
    fontSize: 14.5,
    color: colors.muted,
    marginTop: 4,
    marginBottom: 22,
  },
  hairline: {
    height: 1,
    backgroundColor: colors.hairline,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.5,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.hairline,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.6,
    marginTop: 26,
    marginBottom: 16,
  },
  entry: {
    flexDirection: 'row',
    gap: 18,
  },
  rail: {
    alignItems: 'center',
    width: 14,
  },
  railDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 2.5,
    borderColor: colors.muted,
    backgroundColor: colors.bg,
    marginTop: 4,
  },
  railDotFirst: {
    borderColor: colors.navy,
    backgroundColor: colors.navy,
  },
  railLine: {
    flex: 1,
    width: 1.5,
    backgroundColor: colors.hairline,
    marginTop: 4,
    marginBottom: -4,
  },
  entryBody: {
    flex: 1,
    paddingBottom: 26,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  entryDate: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  kmBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  entryKm: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.navy,
    fontVariant: ['tabular-nums'],
  },
  entryKmUnit: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.muted,
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  hourBlock: {
    gap: 2,
  },
  hourLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 1.3,
  },
  hourLabelRight: {
    textAlign: 'right',
  },
  hourValue: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.inkSoft,
    fontVariant: ['tabular-nums'],
  },
  hourValueRight: {
    textAlign: 'right',
  },
  hoursConnector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  hoursConnectorLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.hairline,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  durationText: {
    fontSize: 13,
    color: colors.muted,
  },
  entryHairline: {
    height: 1,
    backgroundColor: colors.hairline,
    marginTop: 22,
  },
});
