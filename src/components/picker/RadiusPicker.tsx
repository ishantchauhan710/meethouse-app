import Slider from "@react-native-community/slider";
import { View } from "react-native";

import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
  onChangeComplete?: (value: number) => void;

  minimum?: number;
  maximum?: number;
  step?: number;

  title?: string;
  description?: string;
  unit?: string;
};

export default function RadiusSlider({
  value,
  onChange,
  disabled = false,
  onChangeComplete,
  minimum = 1,
  maximum = 25,
  step = 1,
  title = "Discovery Radius",
  description,
  unit = "km",
}: Props) {
  return (
    <VStack gap="none">
      <Text className="mb-3 px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </Text>

      <View className="rounded-xl border border-border bg-muted/30 px-5 py-5">
        <HStack align="center">
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">
              Within {value} {unit}
            </Text>

            {description && (
              <Text className="mt-0.5 text-sm text-muted-foreground">
                {description}
              </Text>
            )}
          </View>

          <View className="rounded-full bg-muted px-3 py-1.5">
            <Text className="text-sm font-bold text-foreground">
              {value} {unit}
            </Text>
          </View>
        </HStack>

        <View className="mt-5">
          <Slider
            minimumValue={minimum}
            maximumValue={maximum}
            step={step}
            value={value}
            onValueChange={onChange}
            onSlidingComplete={onChangeComplete}
            minimumTrackTintColor="#E94B87"
            maximumTrackTintColor="#D4D4D8"
            thumbTintColor="#E94B87"
            // disabled={disabled}
          />

          <HStack
            justify="between"
            className="mt-1"
          >
            <Text className="text-xs text-muted-foreground">
              {minimum} {unit}
            </Text>

            <Text className="text-xs text-muted-foreground">
              {maximum} {unit}
            </Text>
          </HStack>
        </View>
      </View>
    </VStack>
  );
}