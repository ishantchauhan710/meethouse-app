import { useState } from "react";
import { View } from "react-native";

import { Interest } from "@/src/types/app";
import { showError } from "@/src/util/toast";
import RemovableChipGroup from "../ui/RemovableChipGroup";
import Text from "../ui/Text";
import TextField from "../ui/TextField";

type InterestInputProps = {
  value: Interest[];
  onChange: (value: Interest[]) => void;
  max?: number;
};

export default function InterestInput({
  value,
  onChange,
  max = 5,
}: InterestInputProps) {
  const [input, setInput] = useState("");

  const addInterests = (text: string) => {
    const parts = text
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (parts.length === 0) {
      setInput("");
      return;
    }

    const newInterests = [...value];

    for (const name of parts) {
      if (newInterests.length >= max) {
        break;
      }

      const exists = newInterests.some(
        (item) => item.toLowerCase() === name.toLowerCase()
      );

      if (exists) {
        continue;
      }

      newInterests.push(name);
    }

    onChange(newInterests);
    setInput("");
  };

  const handleChange = (text: string) => {

    // max limit check
    if (value.length >= max) {
      showError(`You can only add up to ${max} interests.`);
      return;
    }

    if (text.includes(",")) {
      addInterests(text);
      return;
    }

    setInput(text);
  };

  const handleSubmit = () => {
    addInterests(input);
  };

  return (
    <View className="gap-3">
      <TextField
        value={input}
        onChangeText={handleChange}
        onSubmitEditing={handleSubmit}
        placeholder="e.g. Music, Travel, Photography"
        returnKeyType="done"
        // readOnly={value.length >= max}
      />

      <Text className="text-xs text-muted-foreground">
        Separate interests with commas
      </Text>

      <RemovableChipGroup
        value={value}
        onChange={onChange}
        getLabel={(item) => item}
        getKey={(item) => item}
      />
    </View>
  );
}