import {
  INTEREST_OPTIONS,
  LOOKING_FOR_OPTIONS,
} from "@/src/constants/data";

import { Interest, LookingFor } from "@/src/types/app";
import ChipGroup from "../ui/ChipGroup";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";
import Text from "../ui/Text";
import OnboardingFooter from "./OnboardingFooter";

interface Step2Props {
  interests: Interest[];
  setInterests: (interests: Interest[]) => void;

  lookingFor: LookingFor[];
  setLookingFor: (lookingFor: LookingFor[]) => void;

  onSuccess: () => void;
}

export default function Step2({
  interests,
  setInterests,
  lookingFor,
  setLookingFor,
  onSuccess,
}: Step2Props) {
  const isValid =
    interests.length > 0 &&
    lookingFor.length > 0;

  return (
    <VStack
      gap="xl"
      className="flex-1"
    >
      {/* Header */}
      <SectionHeader
        title="Find your people"
        description="Choose a few things you're into so we can help you discover people with similar interests."
      />

      {/* Interests */}
      <VStack gap="md">
        <VStack gap="xs">
          <Text className="text-lg font-semibold text-foreground">
            Your interests
          </Text>

          <Text className="text-sm text-muted-foreground">
            Pick up to 5
          </Text>
        </VStack>

        <ChipGroup
          options={INTEREST_OPTIONS}
          value={interests}
          onChange={setInterests}
          max={5}
        />
      </VStack>

      {/* Looking for */}
      <VStack gap="md">
        <VStack gap="xs">
          <Text className="text-lg font-semibold text-foreground">
            What are you looking for?
          </Text>

          <Text className="text-sm text-muted-foreground">
            Pick up to 3
          </Text>
        </VStack>

        <ChipGroup
          options={LOOKING_FOR_OPTIONS}
          value={lookingFor}
          onChange={setLookingFor}
          max={3}
        />
      </VStack>

      {/* Footer */}
      <OnboardingFooter
        onPress={onSuccess}
        disabled={!isValid}
      />
    </VStack>
  );
}