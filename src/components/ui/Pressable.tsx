import React from "react";
import {
  Keyboard,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";

interface AppTouchableOpacityProps extends TouchableOpacityProps {
  className?: string;
}

type OpacityTypes = "default" | "light" | "none";

export default function Pressable({
  children,
  className,
  opacity = "default",
  onPress,
  ...props
}: AppTouchableOpacityProps & { opacity?: OpacityTypes }) {
  const activeOpacity = {
    default: 0.6,
    light: 0.8,
    none: 1,
  }[opacity];

  return (
    <TouchableOpacity
      className={className}
      activeOpacity={activeOpacity}
      onPress={(event) => {
        Keyboard.dismiss();
        onPress?.(event);
      }}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
}