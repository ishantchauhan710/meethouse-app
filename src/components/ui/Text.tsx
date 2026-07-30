import clsx from "clsx";
import React from "react";
import {
  Text as RNText,
  TextProps as RNTextProps,
} from "react-native";

interface TextProps extends RNTextProps {
  children: React.ReactNode;
  className?: string;
}

export default function Text({
  children,
  className,
  ...props
}: TextProps) {
  return (
    <RNText
      className={clsx(
        "text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </RNText>
  );
}