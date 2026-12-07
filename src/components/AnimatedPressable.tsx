import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  Pressable,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle
} from "react-native";

import { useReducedMotion } from "@/context/MotionContext";

type AnimatedPressableProps = Omit<PressableProps, "style" | "children"> & {
  style?:
    | StyleProp<ViewStyle>
    | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
  children?:
    | ReactNode
    | ((state: PressableStateCallbackType) => ReactNode);
  pressedScale?: number;
};

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export function AnimatedPressable({
  style,
  children,
  onPressIn,
  onPressOut,
  disabled,
  pressedScale = 0.96,
  ...props
}: AnimatedPressableProps) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(()=>{ if(reduced){scale.stopAnimation();scale.setValue(1);} return ()=>scale.stopAnimation(); },[reduced,scale]);
  const [pressed, setPressed] = useState(false);
  const state: PressableStateCallbackType = { pressed, hovered: false };

  const animateTo = (value: number, duration: number) => {
    if (reduced) { scale.setValue(1); return; }
    scale.stopAnimation();
    Animated.timing(scale, {
      toValue: value,
      duration,
      easing: value < 1 ? Easing.out(Easing.quad) : Easing.out(Easing.cubic),
      useNativeDriver: true
    }).start();
  };

  return (
    <AnimatedPressableBase
      {...props}
      disabled={disabled}
      accessibilityState={{...props.accessibilityState,disabled:!!disabled}}
      onPressIn={(event) => {
        if (!disabled) {
          setPressed(true);
          animateTo(pressedScale, 20);
        }
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        animateTo(1, 35);
        onPressOut?.(event);
      }}
      style={[
        typeof style === "function" ? style(state) : style,
        { transform: [{ scale }] }
      ]}
    >
      {typeof children === "function" ? children(state) : children}
    </AnimatedPressableBase>
  );
}
