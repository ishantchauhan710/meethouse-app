import { useTheme } from "@/src/providers/ThemeProvider";
import clsx from "clsx";
import React from "react";
import { ActivityIndicator } from "react-native";
import Pressable from "./Pressable";
import Text from "./Text";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "custom";

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
}

export default function Button({
  children,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  textClassName = "",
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

    custom: {
      bg: undefined,
      border: undefined,
      text: undefined,
    },
  };

  const style = variants[variant];

  const handlePress = () => {
    if (disabled || loading) return;
    onPress?.();
  };

  const isCustom = variant === "custom";

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      className={clsx(
        "h-14 w-full items-center justify-center rounded-full",
        className
      )}
      style={
        isCustom
          ? {
              opacity: disabled ? 0.45 : 1,
            }
          : {
              backgroundColor: style.bg,
              borderWidth: variant === "ghost" ? 0 : 1,
              borderColor: style.border,
              opacity: disabled ? 0.45 : 1,
            }
      }
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isCustom ? theme.foreground : style.text}
        />
      ) : (
        <Text
          className={clsx(
            "text-base font-semibold",
            isCustom ? "" : "text-center",
            textClassName
          )}
          style={
            isCustom
              ? undefined
              : {
                  color: style.text,
                }
          }
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
}