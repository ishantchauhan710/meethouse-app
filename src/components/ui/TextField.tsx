import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import clsx from "clsx";
import React, { useState } from "react";
import {
  TextInput as RNTextInput,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import Pressable from "./Pressable";
import Text from "./Text";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

type TextFieldProps = {
  label?: string;

  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;

  placeholder?: string;
  maxLength?: number;
  showMaxLength?: boolean;

  multiline?: boolean;
  numberOfLines?: number;

  keyboardType?:
  | "default"
  | "numeric"
  | "email-address"
  | "phone-pad"
  | "decimal-pad"
  | "url"
  | "number-pad"
  | "name-phone-pad";

  textAlign?: "left" | "center" | "right";

  secureTextEntry?: boolean;
  autoFocus?: boolean;

  startIcon?: IoniconName;
  endIcon?: IoniconName;
  iconSize?: number;
  iconColor?: string;

  startContent?: React.ReactNode;
  endContent?: React.ReactNode;

  showClearButton?: boolean;
  readOnly?: boolean;

  className?: string;
  inputClassName?: string;

  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;

  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "go" | "next" | "search" | "send";
};

export default function TextField({
  label,

  value,
  onChangeText,
  onFocus,
  placeholder,
  maxLength,
  showMaxLength = false,

  multiline = false,
  numberOfLines = 5,

  keyboardType = "default",
  textAlign = "left",

  secureTextEntry = false,
  autoFocus = false,

  startIcon,
  endIcon,
  iconSize = 21,
  iconColor,

  startContent,
  endContent,

  showClearButton = false,
  readOnly = false,

  className = "",
  inputClassName = "",

  style,
  inputStyle,
  onSubmitEditing,
  returnKeyType
}: TextFieldProps) {
  const theme = useTheme();

  const [focused, setFocused] = useState(false);

  const resolvedIconColor =
    iconColor ?? theme.mutedForeground;

  const showClear =
    !readOnly &&
    showClearButton &&
    !multiline &&
    value.length > 0 &&
    !endContent &&
    !endIcon;

  return (
    <View
      className={clsx("gap-2", className)}
      style={style}
    >
      {/* Label */}
      {label && (
        <Text className="text-sm font-medium text-foreground">
          {label}
        </Text>
      )}

      {/* Input container */}
      <View
        className={clsx(
          "flex-row items-center rounded-2xl border bg-card",
          focused ? "border-primary" : "border-border",
          multiline ? "items-start" : "py-0.5"
        )}
      >
        {/* Start icon */}
        {startIcon && (
          <View
            className={clsx(
              "ml-4 shrink-0",
              multiline && ""
            )}
          >
            <Ionicons
              name={startIcon}
              size={iconSize}
              color={resolvedIconColor}
            />
          </View>
        )}

        {/* Custom start content */}
        {startContent && (
          <View
            className={clsx(
              "ml-4 shrink-0",
              multiline && "pt-4"
            )}
          >
            {startContent}
          </View>
        )}

        {/* Input */}
        <RNTextInput
          value={value}
          onChangeText={onChangeText}
          editable={!readOnly}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor={theme.mutedForeground}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          secureTextEntry={secureTextEntry}
          autoFocus={autoFocus}
          textAlign={textAlign}
          onFocus={() => {
            setFocused(true)
            onFocus?.();
          }}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          textAlignVertical={multiline ? "top" : "center"}
          className={clsx(
            "flex-1 text-base text-foreground",
            multiline
              ? "min-h-[140px] px-4 py-4"
              : "h-full px-4",
            inputClassName
          )}
          style={inputStyle}
        />

        {/* Custom end content */}
        {endContent && (
          <View
            className={clsx(
              "mr-4 shrink-0",
              multiline && "pt-4"
            )}
          >
            {endContent}
          </View>
        )}

        {/* End icon */}
        {endIcon && (
          <View
            className={clsx(
              "mr-4 shrink-0",
              multiline && "pt-4"
            )}
          >
            <Ionicons
              name={endIcon}
              size={iconSize}
              color={resolvedIconColor}
            />
          </View>
        )}

        {/* Clear button */}
        {showClear && (
          <Pressable
            onPress={() => onChangeText("")}
            className="mr-4 items-center justify-center"
          >
            <Ionicons
              name="close-circle"
              size={22}
              color={theme.mutedForeground}
            />
          </Pressable>
        )}
      </View>

      {/* Character count */}
      {showMaxLength && maxLength !== undefined && (
        <Text className="self-end text-xs text-muted-foreground">
          {value.length}/{maxLength}
        </Text>
      )}
    </View>
  );
}