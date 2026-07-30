import { Gender, GENDER_OPTIONS, Occupation, OCCUPATION_OPTIONS } from "@/src/constants/data";
import Button from "../ui/Button";
import ChipGroup from "../ui/ChipGroup";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";

interface Step3Props {
  gender: Gender | undefined,
  setGender: (gender: Gender | undefined) => void,
  occupation: Occupation | undefined,
  setOccupation: (occupation: Occupation) => void,
  onSuccess: () => void
}

export default function Step3({
  gender,
  setGender,
  occupation,
  setOccupation,
  onSuccess,
}: Step3Props) {

  return (
    <VStack gap="2xl">

      <VStack gap="lg">
        <SectionHeader
          align="start"
          title="Almost done"
        />

        <ChipGroup
          label="Gender"
          options={GENDER_OPTIONS}
          value={gender}
          onChange={setGender}
          multiple={false}
        />
      </VStack>
      <VStack gap="lg">
        <ChipGroup
          label="Occupation"
          options={OCCUPATION_OPTIONS}
          value={occupation}
          onChange={(val) => {
            if (val) {
              setOccupation(val)
            }
          }}
          multiple={false}
        />
      </VStack>

      {/* Footer */}
      <Button onPress={onSuccess}>
        Continue
      </Button>
    </VStack>
  );
}