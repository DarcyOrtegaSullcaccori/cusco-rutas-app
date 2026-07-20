import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';

export type Tab = 'home' | 'history' | 'profile';

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const tabs: { key: Tab; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { key: 'home', icon: 'home', label: 'Inicio' },
  { key: 'history', icon: 'time', label: 'Historial' },
  { key: 'profile', icon: 'person', label: 'Perfil' },
];

const H_PADDING = 6;

/**
 * Barra liquid glass: al presionar, el rectángulo translúcido se realza y
 * sigue el dedo de forma continua; al soltar, se asienta con resorte sobre
 * la pestaña elegida.
 */
export default function BottomTabBar({ active, onChange }: Props) {
  const barRef = useRef<View>(null);
  const barLeftRef = useRef(0);
  const slotWidthRef = useRef(0);
  const draggingRef = useRef(false);
  const activeIndexRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [slotWidth, setSlotWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(H_PADDING)).current;
  const press = useRef(new Animated.Value(0)).current;
  const activeIndex = tabs.findIndex((t) => t.key === active);
  activeIndexRef.current = activeIndex;

  // Cuando el cambio de pestaña viene de fuera del gesto, el indicador
  // viaja solo con resorte.
  useEffect(() => {
    if (slotWidth > 0 && !draggingRef.current) {
      Animated.spring(indicatorX, {
        toValue: H_PADDING + activeIndex * slotWidth,
        useNativeDriver: true,
        speed: 16,
        bounciness: 7,
      }).start();
    }
  }, [activeIndex, slotWidth, indicatorX]);

  const indicatorCenterFor = (pageX: number) => {
    const slot = slotWidthRef.current;
    const min = H_PADDING;
    const max = H_PADDING + (tabs.length - 1) * slot;
    const target = pageX - barLeftRef.current - slot / 2;
    return Math.min(max, Math.max(min, target));
  };

  const updateSelection = (pageX: number) => {
    const slot = slotWidthRef.current;
    if (slot <= 0) return;
    const x = indicatorCenterFor(pageX);
    indicatorX.setValue(x);
    const index = Math.min(
      tabs.length - 1,
      Math.max(0, Math.round((x - H_PADDING) / slot))
    );
    if (index !== activeIndexRef.current) {
      Haptics.selectionAsync();
      onChangeRef.current(tabs[index].key);
    }
  };

  const settle = () => {
    draggingRef.current = false;
    Animated.parallel([
      Animated.spring(indicatorX, {
        toValue: H_PADDING + activeIndexRef.current * slotWidthRef.current,
        useNativeDriver: true,
        speed: 14,
        bounciness: 9,
      }),
      Animated.spring(press, {
        toValue: 0,
        useNativeDriver: true,
        speed: 20,
        bounciness: 4,
      }),
    ]).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          draggingRef.current = true;
          Animated.spring(press, {
            toValue: 1,
            useNativeDriver: true,
            speed: 24,
            bounciness: 5,
          }).start();
          updateSelection(evt.nativeEvent.pageX);
        },
        onPanResponderMove: (evt) => updateSelection(evt.nativeEvent.pageX),
        onPanResponderRelease: settle,
        onPanResponderTerminate: settle,
      }),
    []
  );

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View
        ref={barRef}
        style={styles.bar}
        {...panResponder.panHandlers}
        onLayout={(e) => {
          const width = e.nativeEvent.layout.width;
          const slot = (width - H_PADDING * 2) / tabs.length;
          slotWidthRef.current = slot;
          setSlotWidth(slot);
          indicatorX.setValue(H_PADDING + activeIndexRef.current * slot);
          barRef.current?.measureInWindow((x) => {
            barLeftRef.current = x;
          });
        }}
      >
        {/* Capa de vidrio: blur + velo + brillo superior */}
        <View style={styles.glassClip}>
          <BlurView intensity={55} tint="light" style={StyleSheet.absoluteFill} />
          <View style={styles.glassVeil} />
          <View style={styles.glassShine} />
        </View>

        {slotWidth > 0 && (
          <Animated.View
            style={[
              styles.indicator,
              {
                width: slotWidth,
                transform: [
                  { translateX: indicatorX },
                  {
                    scale: press.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.08],
                    }),
                  },
                ],
              },
            ]}
          >
            {/* Realce extra del vidrio mientras está presionado */}
            <Animated.View style={[styles.indicatorGlow, { opacity: press }]} />
          </Animated.View>
        )}
        {tabs.map(({ key, icon, label }) => {
          const isActive = key === active;
          return (
            <View key={key} style={styles.tab}>
              <Ionicons
                name={isActive ? icon : (`${icon}-outline` as keyof typeof Ionicons.glyphMap)}
                size={22}
                color={isActive ? colors.navy : colors.inkSoft}
              />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    paddingVertical: H_PADDING,
    paddingHorizontal: H_PADDING,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    ...shadow.floating,
  },
  glassClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  glassVeil: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  glassShine: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: '46%',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  indicator: {
    position: 'absolute',
    top: H_PADDING,
    bottom: H_PADDING,
    left: 0,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 1)',
    shadowColor: '#10163A',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  indicatorGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(31, 78, 121, 0.14)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  tabLabelActive: {
    color: colors.navy,
    fontWeight: '700',
  },
});
