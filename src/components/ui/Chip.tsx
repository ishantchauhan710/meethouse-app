
import { useTheme } from "@/src/providers/ThemeProvider";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import clsx from "clsx";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Pressable from "./Pressable";
import Text from "./Text";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
  showCheck?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
};

export default function Chip({
  label,
  selected = false,
  onPress,
  onRemove,
  disabled = false,
  showCheck = true,
  className = "",
  style,
}: ChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={clsx(
        "min-h-11 flex-row items-center justify-center rounded-full border px-4",
        selected
          ? "border-accent"
          : "border-border bg-card",
        disabled && "opacity-50",
        className
      )}
      style={[
        {
          backgroundColor: selected
            ? `${theme.accent}18`
            : theme.card,
          borderColor: selected
            ? theme.accent
            : theme.border,
        },
        style,
      ]}
    >
      <Text
        className={clsx(
          "text-sm font-medium",
          selected ? "text-accent" : "text-foreground"
        )}
      >
        {label}
      </Text>

      {onRemove ? (
        <Pressable
          onPress={onRemove}
          disabled={disabled}
          hitSlop={8}
          className="ml-2 h-6 w-6 items-center justify-center rounded-full"
        >
          <MaterialCommunityIcons
            name="close"
            size={16}
            color={selected ? theme.accent : theme.foreground}
          />
        </Pressable>
      ) : (
        selected &&
        showCheck && (
          <View className="ml-2">
            <MaterialCommunityIcons
              name="check"
              size={16}
              color={theme.accent}
            />
          </View>
        )
      )}
    </Pressable>
  );
}
