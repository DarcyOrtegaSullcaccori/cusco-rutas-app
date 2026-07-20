import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { radius } from '../theme';

interface Props {
  label: string;
  successLabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onComplete: () => void;
}

const KNOB = 48;
const PADDING = 7;
const TRACK_HEIGHT = KNOB + PADDING * 2;

// Paleta propia de este control: gris neutro en reposo, verde vibrante al confirmar.
const TRACK_GRAY = '#6B7280';
const KNOB_GRAY = '#E4E7EC';
const TRACK_GREEN = '#22C55E';
const ICON_BLACK = '#111318';

/**
 * Botón "desliza para confirmar" en tres estados:
 * 1) Reposo: pista gris, tirador gris claro con chevron negro, texto guía.
 * 2) Arrastre: el tirador se mueve hacia el centro/derecha; el texto guía
 *    se desvanece y "SUELTA" aparece centrado con un fundido de opacidad.
 * 3) Completado: toda la pista se funde a verde, el texto pasa al mensaje
 *    de `successLabel` y el ícono del tirador se convierte en un check verde.
 */
export default function SlideToAction({
  label,
  successLabel = '¡Confirmado!',
  icon = 'chevron-forward',
  onComplete,
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [completed, setCompleted] = useState(false);

  const dragX = useRef(new Animated.Value(0)).current;
  const knobScale = useRef(new Animated.Value(1)).current;
  const labelOpacity = useRef(new Animated.Value(1)).current;
  const successProgress = useRef(new Animated.Value(0)).current;

  const maxDrag = Math.max(1, trackWidth - KNOB - PADDING * 2);
  const maxRef = useRef(maxDrag);
  maxRef.current = maxDrag;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);

  // Al cambiar de acción (iniciar ↔ finalizar): todo vuelve al estado inicial.
  useEffect(() => {
    completedRef.current = false;
    setCompleted(false);
    successProgress.setValue(0);
    labelOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(dragX, { toValue: 0, speed: 10, bounciness: 5, useNativeDriver: false }),
      Animated.timing(labelOpacity, {
        toValue: 1,
        duration: 420,
        delay: 120,
        // JS-driven a propósito: se compone con dragX/successProgress
        // (también JS-driven) en `baseLabelOpacity` más abajo, y mezclar
        // un nodo "nativo" con nodos JS en el mismo Animated.multiply
        // dispara "attempting to run JS driven animation on animated
        // node that has been moved to native".
        useNativeDriver: false,
      }),
    ]).start();
  }, [label, dragX, labelOpacity, successProgress]);

  const grab = () => {
    Animated.spring(knobScale, {
      toValue: 1.14,
      speed: 30,
      bounciness: 6,
      // false a propósito: knobScale comparte el mismo `transform` que
      // dragX (JS-driven, obligatorio por el width/backgroundColor de
      // otros nodos). Mezclar native+JS en el mismo árbol de estilos de
      // un Animated.View dispara el mismo error de nodo "movido a native".
      useNativeDriver: false,
    }).start();
  };

  const release = () => {
    Animated.spring(knobScale, {
      toValue: 1,
      speed: 30,
      bounciness: 6,
      useNativeDriver: false,
    }).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !completedRef.current,
        onMoveShouldSetPanResponder: () => !completedRef.current,
        onPanResponderGrant: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          grab();
        },
        onPanResponderMove: (_evt, gesture) => {
          // dragX no usa el native driver (participa en backgroundColor),
          // por eso se actualiza directo con setValue en cada movimiento.
          dragX.setValue(Math.min(maxRef.current, Math.max(0, gesture.dx)));
        },
        onPanResponderRelease: (_evt, gesture) => {
          release();
          if (gesture.dx >= maxRef.current * 0.8) {
            completedRef.current = true;
            Animated.timing(dragX, {
              toValue: maxRef.current,
              duration: 140,
              easing: Easing.out(Easing.quad),
              useNativeDriver: false,
            }).start(() => {
              setCompleted(true);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Animated.timing(successProgress, {
                toValue: 1,
                duration: 260,
                easing: Easing.out(Easing.quad),
                useNativeDriver: false,
              }).start();
              // Pequeña pausa para apreciar el verde + check antes de cambiar de estado.
              setTimeout(() => onCompleteRef.current(), 500);
            });
          } else {
            Animated.spring(dragX, {
              toValue: 0,
              speed: 12,
              bounciness: 8,
              useNativeDriver: false,
            }).start();
          }
        },
        onPanResponderTerminate: () => {
          release();
          Animated.spring(dragX, {
            toValue: 0,
            speed: 12,
            bounciness: 8,
            useNativeDriver: false,
          }).start();
        },
      }),
    [dragX, knobScale, successProgress]
  );

  // La pista pasa de gris a verde vibrante al completarse.
  const trackBackground = successProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [TRACK_GRAY, TRACK_GREEN],
  });

  // Texto base, visible en reposo; se desvanece apenas empieza el arrastre.
  const baseLabelOpacity = Animated.multiply(
    labelOpacity,
    Animated.multiply(
      dragX.interpolate({
        inputRange: [0, maxDrag * 0.5],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
      successProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })
    )
  );

  // "Suelta" aparece centrado con un fundido puro de opacidad mientras se
  // arrastra (entra al 25%, sostiene, sale de nuevo si sueltas antes de
  // completar), y se desvanece al confirmar (lo reemplaza "¡Confirmado!").
  const releaseLabelOpacity = Animated.multiply(
    dragX.interpolate({
      inputRange: [0, maxDrag * 0.25, maxDrag * 0.9],
      outputRange: [0, 1, 1],
      extrapolate: 'clamp',
    }),
    successProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })
  );

  return (
    <Animated.View
      style={[styles.track, { backgroundColor: trackBackground }]}
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
    >
      {/* Texto de éxito, centrado, aparece al completar */}
      <Animated.Text style={[styles.label, styles.successLabel, { opacity: successProgress }]}>
        {successLabel}
      </Animated.Text>

      {/* Texto guía inicial */}
      <Animated.Text style={[styles.label, { opacity: baseLabelOpacity }]}>{label}</Animated.Text>

      {/* "Suelta": fundido puro, centrado, mientras se arrastra */}
      <Animated.Text style={[styles.label, styles.releaseLabel, { opacity: releaseLabelOpacity }]}>
        Suelta
      </Animated.Text>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.knob,
          { transform: [{ translateX: dragX }, { scale: knobScale }] },
        ]}
      >
        <Ionicons
          name={completed ? 'checkmark' : icon}
          size={22}
          color={completed ? TRACK_GREEN : ICON_BLACK}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: TRACK_HEIGHT,
    borderRadius: radius.pill,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  successLabel: {
    zIndex: 2,
  },
  releaseLabel: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: 'rgba(255, 255, 255, 0.92)',
  },
  knob: {
    position: 'absolute',
    left: PADDING,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: KNOB_GRAY,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
    zIndex: 3,
  },
});
