import { useTheme } from "@/src/providers/ThemeProvider";
import React from "react";
import { ActivityIndicator } from "react-native";
import Pressable from "./Pressable";
import Text from "./Text";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost";

interface ButtonProps {
  children: React.ReactNode;

  onPress?: () => void;

  variant?: ButtonVariant;

  loading?: boolean;
  disabled?: boolean;

  className?: string;
}

export default function Button({
  children,
  onPress,

  variant = "primary",

  loading = false,
  disabled = false,

  className = "",
}: ButtonProps) {
  const theme = useTheme();

  const variants = {
    primary: {
      bg: theme.primary,
      border: theme.primary,
      text: theme.primaryForeground,
    },

    secondary: {
      bg: theme.card,
      border: theme.border,
      text: theme.foreground,
    },

    outline: {
      bg: "transparent",
      border: theme.border,
      text: theme.foreground,
    },

    ghost: {
      bg: "transparent",
      border: "transparent",
      text: theme.foreground,
    },
  };

  const style = variants[variant];

  const handlePress = async () => {
    if (disabled || loading) return;
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      className={`h-14 items-center justify-center rounded-sm active:scale-95 ${className}`}
      style={{
        backgroundColor: style.bg,
        borderWidth: variant === "ghost" ? 0 : 1,
        borderColor: style.border,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {loading ? (
        <ActivityIndicator color={style.text} />
      ) : (
        <Text
          className="text-base font-semibold"
          style={{
            color: style.text,
          }}
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
}