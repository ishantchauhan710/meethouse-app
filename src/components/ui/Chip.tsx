import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import Text from "./Text";

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  showCheck?: boolean;
};

export default function Chip({
  label,
  selected = false,
  onPress,
  disabled = false,
  showCheck = true,
}: ChipProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`min-h-11 flex-row items-center justify-center rounded-full border px-4 ${
        selected
          ? "border-accent"
          : "border-border bg-card"
      } ${disabled ? "opacity-50" : ""}`}
      style={{
        backgroundColor: selected
          ? theme.accent + "18"
          : theme.card,
      }}
    >
      <Text
        className={`text-sm font-medium ${
          selected
            ? "text-accent"
            : "text-foreground"
        }`}
      >
        {label}
      </Text>

      {selected && showCheck && (
        <View className="ml-2">
          <MaterialCommunityIcons
            name="check"
            size={16}
            color={theme.accent}
          />
        </View>
      )}
    </Pressable>
  );
}