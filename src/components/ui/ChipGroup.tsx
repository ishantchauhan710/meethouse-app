import { useCallback } from "react";
import { View } from "react-native";

import Chip from "./Chip";
import { VStack } from "./Stack";
import Text from "./Text";

type BaseChipGroupProps = {
  label?: string;
};

type MultiChipGroupProps = BaseChipGroupProps & {
  options: string[];
  multiple?: true;
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
};

type SingleChipGroupProps = BaseChipGroupProps & {
  options: string[];
  multiple: false;
  value: string;
  onChange: (value: string) => void;
};

type ChipGroupProps = MultiChipGroupProps | SingleChipGroupProps;

export default function ChipGroup(props: ChipGroupProps) {
  const toggle = useCallback(
    (item: string) => {
      if (props.multiple === false) {
        props.onChange(props.value === item ? "" : item);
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