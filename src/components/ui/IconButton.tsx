import { AppIcon } from "@/src/constants/types";
import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ViewStyle } from "react-native";
import Pressable from "./Pressable";

type IconButtonSize = "sm" | "md" | "lg";
type IconButtonVariant =
  | "ghost"
  | "filled"
  | "outline";

interface IconButtonProps {
  icon: AppIcon;
  onPress?: () => void;

  size?: IconButtonSize;
  variant?: IconButtonVariant;

  iconSize?: number;
  disabled?: boolean;

  className?: string;
  iconClassName?: string;
  style?: ViewStyle;
}

const SIZE = {
  sm: 40,
  md: 48,
  lg: 56,
} as const;

const ICON = {
  sm: 18,
  md: 22,
  lg: 26,
} as const;

export default function IconButton({
  icon,
  onPress,

  size = "md",
  variant = "ghost",

  iconSize,
  disabled = false,

  className = "",
  iconClassName,
  style,
}: IconButtonProps) {
  const theme = useTheme();

  const buttonSize = SIZE[size];

  const variants = {
    ghost: "bg-transparent",
    filled: "bg-card",
    outline: "bg-card border border-border",
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`items-center justify-center rounded-full active:scale-95 ${variants[variant]} ${className}`}
      style={[
        {
          width: buttonSize,
          height: buttonSize,

          shadowColor:
            variant === "filled"
              ? "#000"
              : "transparent",

          shadowOpacity:
            variant === "filled"
              ? 0.08
              : 0,

          shadowRadius: 12,

          shadowOffset: {
            width: 0,
            height: 4,
          },

          elevation:
            variant === "filled"
              ? 3
              : 0,
        },
        style,
      ]}
    >
      <Ionicons
        name={icon}
        size={iconSize ?? ICON[size]}
        className={iconClassName}
        color={theme.foreground}
      />
    </Pressable>
  );
}