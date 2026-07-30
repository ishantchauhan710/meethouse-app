import React from "react";
import {
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";

interface AppTouchableOpacityProps
  extends TouchableOpacityProps {
  className?: string;
}

type OpacityTypes = 'default' | 'light' | 'none';

export default function Pressable({
  children,
  className,
  opacity = 'default',
  ...props
}: AppTouchableOpacityProps & { opacity?: OpacityTypes }) {

  const activeOpacity = {
    default: 0.6,
    light: 0.8,
    none: 1
  }[opacity];

  return (
    <TouchableOpacity
      className={className}
      activeOpacity={activeOpacity}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
}