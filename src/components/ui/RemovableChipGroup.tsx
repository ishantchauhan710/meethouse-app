import { useCallback } from "react";
import { View } from "react-native";

import Chip from "./Chip";
import Text from "./Text";

type RemovableChipGroupProps<T> = {
  value: T[];
  onChange: (value: T[]) => void;
  label?: string;
  getLabel?: (item: T) => string;
  getKey?: (item: T) => string;
  disabled?: boolean;
};

export default function RemovableChipGroup<T>({
  value,
  onChange,
  label,
  getLabel = String,
  getKey = String,
  disabled = false,
}: RemovableChipGroupProps<T>) {
  const remove = useCallback(
    (item: T) => {
      onChange(
        value.filter((valueItem) => valueItem !== item)
      );
    },
    [value, onChange]
  );

  if (value.length === 0) {
    return null;
  }

  return (
    <View className="gap-3">
      {label && (
        <Text className="text-base font-semibold text-foreground">
          {label}
        </Text>
      )}

      <View className="flex-row flex-wrap gap-2">
        {value.map((item) => (
          <Chip
            key={getKey(item)}
            label={getLabel(item)}
            selected
            disabled={disabled}
            showCheck={false}
            onRemove={() => remove(item)}
          />
        ))}
      </View>
    </View>
  );
}