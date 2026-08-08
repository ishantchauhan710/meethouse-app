import { useCallback } from "react";
import { View } from "react-native";

import Chip from "./Chip";
import Text from "./Text";

type BaseChipGroupProps<T> = {
  options: readonly T[];
  label?: string;
  getLabel?: (item: T) => string;
  getKey?: (item: T) => string;
};

type MultiChipGroupProps<T> = BaseChipGroupProps<T> & {
  multiple?: true;
  value: T[];
  onChange: (value: T[]) => void;
  max?: number;
};

type SingleChipGroupProps<T> = BaseChipGroupProps<T> & {
  multiple: false;
  value?: T;
  onChange: (value: T | undefined) => void;
};

type ChipGroupProps<T> =
  | MultiChipGroupProps<T>
  | SingleChipGroupProps<T>;

export default function ChipGroup<T>(
  props: ChipGroupProps<T>
) {
  const {
    options,
    label,
    getLabel = String,
    getKey = String,
  } = props;

  const toggle = useCallback(
    (item: T) => {
      if (props.multiple === false) {
        props.onChange(
          props.value === item ? undefined : item
        );

        return;
      }

      const exists = props.value.includes(item);

      if (exists) {
        props.onChange(
          props.value.filter((value) => value !== item)
        );

        return;
      }

      if (
        props.max !== undefined &&
        props.value.length >= props.max
      ) {
        return;
      }

      props.onChange([
        ...props.value,
        item,
      ]);
    },
    [props]
  );

  return (
    <View className="gap-3">
      {label && (
        <Text className="text-base font-semibold text-foreground">
          {label}
        </Text>
      )}

      <View className="flex-row flex-wrap gap-2">
        {options.map((item) => {
          const selected =
            props.multiple === false
              ? props.value === item
              : props.value.includes(item);

          return (
            <Chip
              key={getKey(item)}
              label={getLabel(item)}
              selected={selected}
              onPress={() => toggle(item)}
            />
          );
        })}
      </View>
    </View>
  );
}