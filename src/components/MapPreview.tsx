import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { G, Line, Path, Rect } from 'react-native-svg';
import { colors, shadow } from '../theme';

/**
 * Mapa estilizado de la ubicación del conductor, dibujado con SVG (el proyecto
 * usa datos mock, sin librería de mapas nativa). El marcador cae y late en el
 * centro. Se usa como tarjeta dentro de "Inicio".
 */

/** Marcador de posición con onda expansiva. */
function LocationMarker() {
  const pulse = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(drop, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.back(1.6)),
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, drop]);

  return (
    <View style={markerStyles.container} pointerEvents="none">
      <Animated.View
        style={[
          markerStyles.ring,
          {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }),
            transform: [
              { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 2.4] }) },
            ],
          },
        ]}
      />
      <Animated.View
        style={{
          transform: [
            { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-22, 0] }) },
            { scale: drop },
          ],
        }}
      >
        <View style={markerStyles.pin}>
          <View style={markerStyles.pinDot} />
        </View>
      </Animated.View>
    </View>
  );
}

const markerStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.navy,
  },
  pin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.navy,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.floating,
  },
  pinDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FFFFFF',
  },
});

/** Fondo del mapa dibujado con SVG (calles, manzanas, parque y río). */
function MapCanvas({ width, height }: { width: number; height: number }) {
  const road = '#FFFFFF';
  const roadCasing = '#DFE4DA';
  const block = '#E7ECE2';
  const park = '#CBE6C0';
  const water = colors.sky;

  const cols = 4;
  const rows = 3;

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Suelo */}
      <Rect x={0} y={0} width={width} height={height} fill="#EEF2E9" />

      {/* Manzanas (bloques de edificios) */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => (
          <Rect
            key={`b-${r}-${c}`}
            x={c * (width / cols) + 8}
            y={r * (height / rows) + 8}
            width={width / cols - 16}
            height={height / rows - 16}
            rx={4}
            fill={block}
          />
        ))
      )}

      {/* Parque */}
      <Rect
        x={width / cols + 8}
        y={8}
        width={width / cols - 16}
        height={height / rows - 16}
        rx={6}
        fill={park}
      />

      {/* Río diagonal */}
      <Path
        d={`M -20 ${height * 0.7} Q ${width * 0.4} ${height * 0.6} ${width * 0.7} ${height * 0.92} T ${width + 20} ${height * 0.98}`}
        stroke={water}
        strokeWidth={16}
        fill="none"
        strokeLinecap="round"
        opacity={0.9}
      />

      {/* Calles horizontales */}
      <G>
        {Array.from({ length: rows - 1 }).map((_, i) => {
          const y = (i + 1) * (height / rows);
          return (
            <G key={`h-${i}`}>
              <Line x1={0} y1={y} x2={width} y2={y} stroke={roadCasing} strokeWidth={10} />
              <Line x1={0} y1={y} x2={width} y2={y} stroke={road} strokeWidth={6} />
            </G>
          );
        })}
      </G>

      {/* Calles verticales */}
      <G>
        {Array.from({ length: cols - 1 }).map((_, i) => {
          const x = (i + 1) * (width / cols);
          return (
            <G key={`v-${i}`}>
              <Line x1={x} y1={0} x2={x} y2={height} stroke={roadCasing} strokeWidth={10} />
              <Line x1={x} y1={0} x2={x} y2={height} stroke={road} strokeWidth={6} />
            </G>
          );
        })}
      </G>

      {/* Avenida principal por el centro */}
      <Line
        x1={0}
        y1={height / 2}
        x2={width}
        y2={height / 2}
        stroke="#F3C969"
        strokeWidth={8}
        opacity={0.85}
      />
    </Svg>
  );
}

export default function MapPreview({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <View style={{ width, height }}>
      <MapCanvas width={width} height={height} />
      <LocationMarker />
    </View>
  );
}
