import { Interest, INTEREST_OPTIONS, LOOKING_FOR_OPTIONS, LookingFor } from "@/src/constants/data";
import Button from "../ui/Button";
import ChipGroup from "../ui/ChipGroup";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";

interface Step2Props {
  interests: Interest[],
  setInterests: (interests: Interest[]) => void,
  lookingFor: LookingFor[],
  setLookingFor: (lookingFor: LookingFor[]) => void,
  onSuccess: () => void
}

export default function Step2({
  interests,
  setInterests,
  lookingFor,
  setLookingFor,
  onSuccess,
}: Step2Props) {

  return (
    <VStack gap="2xl">

      <VStack gap="lg">
        <SectionHeader
          align="start"
          title="What are your interests?"
          description="Select up to 5"
        />

        <ChipGroup
          options={INTEREST_OPTIONS}
          value={interests}
          onChange={setInterests}
          max={5}
        />
      </VStack>
      <VStack gap="lg">
        <SectionHeader
          align="start"
          title="What are you looking for?"
          description="Select up to 3"
        />


        <ChipGroup
          options={LOOKING_FOR_OPTIONS}
          value={lookingFor}
          onChange={setLookingFor}
          max={3}
        />
        </VStack>

      {/* Footer */}
      <Button onPress={onSuccess}>
        Continue
      </Button>
    </VStack>
  );
}