import React, {
  ReactNode,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import {
  BackHandler,
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/providers/ThemeProvider";
import KeyboardShiftView from "./KeyboardShiftView";
import { VStack } from "./Stack";
import Text from "./Text";

export type AppBottomSheetRef = {
  present: () => void;
  dismiss: () => void;
  forceDismiss?: () => void;
};

type Props = {
  children: ReactNode;
  title?: string;
  onDismiss?: () => void;
  gap?: "none" | "sm" | "md" | "lg";
  minHeight?: number;

  /**
   * Prevent dismissing via:
   * - Backdrop press
   * - Android back button
   * - dismiss()
   */
  disableDismiss?: boolean;

  /**
   * Show immediately without calling present().
   */
  alwaysOpen?: boolean;
};

const SCREEN_HEIGHT = Dimensions.get("window").height;

const AppBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  (
    {
      children,
      title,
      onDismiss,
      gap = "md",
      minHeight = 280,
      disableDismiss = false,
      alwaysOpen = false,
    },
    ref
  ) => {
    const theme = useTheme();
    const insets = useSafeAreaInsets();

    const [visible, setVisible] = useState(alwaysOpen);

    useEffect(() => {
      setVisible(alwaysOpen);
    }, [alwaysOpen]);

    const forceDismiss = () => {
      Keyboard.dismiss();
      setVisible(false);
      onDismiss?.();
    };

    const dismiss = () => {
      if (disableDismiss) return;
      forceDismiss();
    };

    const present = () => {
      setVisible(true);
    };

    useImperativeHandle(ref, () => ({
      present,
      dismiss,
      forceDismiss,
    }));

    useEffect(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          if (!visible) return false;

          if (disableDismiss) {
            return true;
          }

          dismiss();
          return true;
        }
      );

      return () => subscription.remove();
    }, [visible, disableDismiss]);

    if (!visible) return null;

    return (
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => {
          if (!disableDismiss) {
            dismiss();
          }
        }}
      >
        <KeyboardShiftView
          style={{
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            className="absolute inset-0 bg-black/50"
            disabled={disableDismiss}
            onPress={dismiss}
          />

          <View
            style={{
              backgroundColor: theme.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              minHeight,
              maxHeight: SCREEN_HEIGHT - insets.top,
              overflow: "hidden",
            }}
          >
            {!disableDismiss && (
              <View className="items-center py-3">
                <View
                  style={{
                    width: 48,
                    height: 5,
                    borderRadius: 999,
                    backgroundColor: theme.mutedForeground,
                  }}
                />
              </View>
            )}

            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              bounces={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 24,
                paddingBottom: insets.bottom + 32,
              }}
            >
              {title ? (
                <Text className="mb-4 text-2xl font-medium">
                  {title}
                </Text>
              ) : (
                <View className="h-8" />
              )}

              <VStack gap={gap}>{children}</VStack>
            </ScrollView>
          </View>
        </KeyboardShiftView>
      </Modal>
    );
  }
);

AppBottomSheet.displayName = "AppBottomSheet";

export default AppBottomSheet;