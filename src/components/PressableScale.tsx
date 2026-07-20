import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, ViewStyle } from 'react-native';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
}

// Press-in: seco, casi sin rebote (~150ms). Press-out: rebote suave (~200ms).
const PRESS_IN_SPRING = { speed: 40, bounciness: 2 };
const PRESS_OUT_SPRING = { speed: 22, bounciness: 8 };

/** Botón que se encoge y atenúa suavemente al presionarlo. */
export default function PressableScale({ children, onPress, style, scaleTo = 0.95 }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: scaleTo, useNativeDriver: true, ...PRESS_IN_SPRING }),
      Animated.spring(opacity, { toValue: 0.85, useNativeDriver: true, ...PRESS_IN_SPRING }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, ...PRESS_OUT_SPRING }),
      Animated.spring(opacity, { toValue: 1, useNativeDriver: true, ...PRESS_OUT_SPRING }),
    ]).start();
  };

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
