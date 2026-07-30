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

type TextFieldProps = {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;

  placeholder?: string;

  maxLength?: number;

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

  showClearButton?: boolean;
  readOnly?: boolean;

  className?: string;
  inputClassName?: string;

  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export default function TextField({
  label,

  value,
  onChangeText,

  placeholder,

  maxLength,

  multiline = false,
  numberOfLines = 5,

  keyboardType = "default",

  showClearButton = true,
  readOnly = false,

  className = "",
  inputClassName = "",

  style,
  inputStyle,
}: TextFieldProps) {
  const theme = useTheme();

  const [focused, setFocused] = useState(false);

  return (
    <View className={clsx("gap-2", className)} style={style}>
      {!!label && (
        <Text className="text-base font-semibold text-foreground">
          {label}
        </Text>
      )}

      <View
        className={clsx(
          "rounded-sm bg-card border border-border",
          focused && "border border-primary"
        )}
      >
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
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          textAlignVertical={multiline ? "top" : "center"}
          className={clsx(
            "text-lg text-foreground",
            multiline
              ? "min-h-[140px] px-5 py-4"
              : "h-14 px-5 pr-14",
            inputClassName
          )}
          style={inputStyle}
        />

        {!readOnly &&
          showClearButton &&
          !multiline &&
          value.length > 0 && (
            <Pressable
              onPress={() => onChangeText("")}
              className="absolute right-4 top-0 bottom-0 justify-center"
            >
              <Ionicons
                name="close-circle"
                size={22}
                color={theme.mutedForeground}
              />
            </Pressable>
          )}
      </View>

      {maxLength && (
        <Text className="self-end text-xs text-muted-foreground">
          {value.length}/{maxLength}
        </Text>
      )}
    </View>
  );
}