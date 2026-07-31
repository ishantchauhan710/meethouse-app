import { useEffect, useRef } from "react";
import {
    Animated,
    Keyboard,
    KeyboardEvent,
    Platform,
} from "react-native";

export function useKeyboardOffset() {
  const keyboardOffset = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === "ios"
        ? "keyboardWillShow"
        : "keyboardDidShow",
      (e: KeyboardEvent) => {
        Animated.timing(keyboardOffset, {
          toValue: e.endCoordinates.height,
          duration: e.duration ?? 250,
          useNativeDriver: false,
        }).start();
      }
    );

    const hide = Keyboard.addListener(
      Platform.OS === "ios"
        ? "keyboardWillHide"
        : "keyboardDidHide",
      (e: KeyboardEvent) => {
        Animated.timing(keyboardOffset, {
          toValue: 0,
          duration: e.duration ?? 250,
          useNativeDriver: false,
        }).start();
      }
    );

    return () => {
      show.remove();
      hide.remove();
    };
  }, [keyboardOffset]);

  return keyboardOffset;
}