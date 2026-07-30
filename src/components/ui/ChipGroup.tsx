import { useCallback } from "react";
import { View } from "react-native";

import Chip from "./Chip";
import { VStack } from "./Stack";
import Text from "./Text";

type BaseChipGroupProps = {
  label?: string;
};

type MultiChipGroupProps<T extends string> = BaseChipGroupProps & {
  options: readonly T[];
  multiple?: true;
  value: T[];
  onChange: (value: T[]) => void;
  max?: number;
};

type SingleChipGroupProps<T extends string> = BaseChipGroupProps & {
  options: readonly T[];
  multiple: false;
  value?: T;
  onChange: (value: T | undefined) => void;
};

type ChipGroupProps<T extends string> =
  | MultiChipGroupProps<T>
  | SingleChipGroupProps<T>;

export default function ChipGroup<T extends string>(
  props: ChipGroupProps<T>
) {
  const toggle = useCallback(
    (item: T) => {
      if (props.multiple === false) {
        props.onChange(props.value === item ? undefined : item);
        return;
      }

      const exists = props.value.includes(item);

      if (exists) {
        props.onChange(props.value.filter((v) => v !== item));
        return;
      }

      if (props.max && props.value.length >= props.max) {
        return;
      }

      props.onChange([...props.value, item]);
    },
    [props]
  );

  return (
    <VStack gap="sm">
      {props.label && (
        <Text className="text-base text-muted-foreground">
          {props.label}
        </Text>
      )}

      <View className="flex-row flex-wrap gap-2">
        {props.options.map((item) => (
          <Chip
            key={item}
            label={item}
            selected={
              props.multiple === false
                ? props.value === item
                : props.value.includes(item)
            }
            onPress={() => toggle(item)}
          />
        ))}
      </View>
    </VStack>
  );
}