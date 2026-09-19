import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import clsx from "clsx";
import React from "react";
import { ActivityIndicator } from "react-native";
import Pressable from "./Pressable";
import Text from "./Text";

type ButtonVariant =
  | "primary"
  | "accent"
  | "accent-light"
  | "secondary"
  | "outline"
  | "ghost"
  | "custom";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
  startIcon?: IoniconName;
  endIcon?: IoniconName;
  iconSize?: number;
  iconColor?: string;
}

export default function Button({
  children,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  textClassName = "",
  startIcon,
  endIcon,
  iconSize = 20,
  iconColor,
}: ButtonProps) {
  const theme = useTheme();

  const variants = {
    primary: {
      bg: theme.primary,
      border: theme.primary,
      text: theme.primaryForeground,
    },

    accent: {
      bg: theme.accent,
      border: theme.accent,
      text: theme.accentForeground,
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
  const isCustom = variant === "custom";

  const textColor = isCustom ? undefined : style.text;

  const resolvedIconColor =
    iconColor ?? (isCustom ? theme.foreground : style.text);

  const handlePress = () => {
    if (disabled || loading) return;
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      className={clsx(
        "h-14 w-full flex-row items-center justify-center rounded-full",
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
          color={resolvedIconColor}
        />
      ) : (
        <>
          {startIcon && (
            <Ionicons
              name={startIcon}
              size={iconSize}
              color={resolvedIconColor}
              className="mr-2"
            />
          )}

          <Text
            className={clsx(
              "text-base font-semibold",
              textClassName
            )}
            style={
              isCustom
                ? undefined
                : {
                  color: textColor,
                }
            }
          >
            {children}
          </Text>

          {endIcon && (
            <Ionicons
              name={endIcon}
              size={iconSize}
              color={resolvedIconColor}
              className="ml-2"
            />
          )}
        </>
      )}
    </Pressable>
  );
}