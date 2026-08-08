import clsx from "clsx";
import React from "react";
import { View, ViewProps } from "react-native";

export type StackGap =
  | "none"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl";

export type StackAlign =
  | "start"
  | "center"
  | "end"
  | "stretch";

export type StackJustify =
  | "start"
  | "center"
  | "end"
  | "between"
  | "around"
  | "evenly";

interface StackProps extends ViewProps {
  gap?: StackGap;
  direction?: "vertical" | "horizontal";
  align?: StackAlign;
  justify?: StackJustify;
  full?: boolean;
  className?: string;
}

const gapClasses: Record<StackGap, string> = {
  none: "",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-5",
  xl: "gap-8",
  "2xl": "gap-12",
};

const alignClasses: Record<StackAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const justifyClasses: Record<StackJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

export function Stack({
  direction = "vertical",
  gap = "md",
  align = "stretch",
  justify = "start",
  full = false,
  className,
  ...props
}: StackProps) {
  return (
    <View
      className={clsx(
        direction === "vertical" ? "flex-col" : "flex-row",
        gapClasses[gap],
        alignClasses[align],
        justifyClasses[justify],
        full && "flex-1",
        className
      )}
      {...props}
    />
  );
}

export function VStack(
  props: Omit<StackProps, "direction">
) {
  return (
    <Stack
      direction="vertical"
      {...props}
    />
  );
}

export function HStack(
  props: Omit<StackProps, "direction">
) {
  return (
    <Stack
      direction="horizontal"
      {...props}
    />
  );
}