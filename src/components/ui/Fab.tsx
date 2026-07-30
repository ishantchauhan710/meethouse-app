import { AppIcon } from "@/src/constants/types";
import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    ActivityIndicator,
    Platform,
    ViewStyle,
} from "react-native";
import Pressable from "./Pressable";
import Text from "./Text";


interface FabProps {
  onPress: () => void;

  icon?: AppIcon;
  label?: string;

  loading?: boolean;
  disabled?: boolean;

  bottom?: number;
  right?: number;

  style?: ViewStyle;
}

export default function Fab({
  onPress,

  icon = "add",
  label,

  loading = false,
  disabled = false,

  bottom = 28,
  right = 24,

  style,
}: FabProps) {
  const theme = useTheme();

  const extended = !!label;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className="absolute overflow-hidden rounded-full bg-primary active:scale-95"
      style={[
        {
          bottom,
          right,

          height: 60,

          minWidth: 60,

          paddingHorizontal: extended ? 22 : 0,

          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",

          borderCurve: "continuous",

          ...(Platform.OS === "ios"
            ? {
                shadowColor: "#000",
                shadowOpacity: 0.16,
                shadowRadius: 20,
                shadowOffset: {
                  width: 0,
                  height: 8,
                },
              }
            : {
                elevation: 10,
              }),
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            theme.primaryForeground
          }
        />
      ) : (
        <>
          <Ionicons
            name={icon}
            size={24}
            color={
              theme.primaryForeground
            }
          />

          {extended && (
            <Text className="ml-2 text-base font-semibold text-primary-foreground">
              {label}
            </Text>
          )}
        </>
      )}
    </Pressable>
  );
}