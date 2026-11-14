import { ReactNode, useEffect, useRef } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
} from "react-native";

interface KeyboardScreenProps {
  children: ReactNode;
  /** Space kept above the focused input, in px. */
  topOffset?: number;
}

export default function KeyboardScreen({
  children,
  topOffset = 120,
}: KeyboardScreenProps) {
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const eventName =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";

    const subscription = Keyboard.addListener(eventName, () => {
      // Wait for the layout to resize before measuring.
      setTimeout(scrollToFocusedInput, Platform.OS === "ios" ? 50 : 150);
    });

    return () => subscription.remove();
  }, [topOffset]);

  function scrollToFocusedInput() {
    const input = TextInput.State.currentlyFocusedInput?.();
    const scrollView = scrollRef.current;
    const innerView = scrollView?.getInnerViewRef?.();

    if (!input || !scrollView || !innerView) return;

    // Measures the input relative to the scroll content, so y is the scroll position.
    input.measureLayout(
      innerView as any,
      (_x: number, y: number) => {
        scrollView.scrollTo({ y: Math.max(0, y - topOffset), animated: true });
      },
      () => { }
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 100,
        }}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}