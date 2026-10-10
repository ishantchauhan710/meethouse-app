import { GENDER_OPTIONS } from "@/src/constants/data";
import { Gender, Occupation } from "@/src/types/app";
import { useEffect, useRef } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";

import ChipGroup from "../ui/ChipGroup";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";
import TextField from "../ui/TextField";
import OnboardingFooter from "./OnboardingFooter";

interface Step3Props {
  gender: Gender | undefined;
  setGender: (gender: Gender | undefined) => void;
  occupation: Occupation | undefined;
  setOccupation: (occupation: Occupation) => void;
  referralId: string;
  setReferralId: (referralId: string) => void;
  onSuccess: () => void;
}

export default function Step3({
  gender,
  setGender,
  occupation,
  setOccupation,
  referralId,
  setReferralId,
  onSuccess,
}: Step3Props) {
  const isValid = gender !== undefined && occupation !== undefined;
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const eventName =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";

    const subscription = Keyboard.addListener(eventName, () => {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 250);
    });

    return () => subscription.remove();
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 100,
        }}
      >
        <VStack gap="xl" className="flex-1">
          <SectionHeader
            title="A little more about you"
            description="These details help people get a better sense of who you are."
          />

          <VStack gap="md">
            <ChipGroup
              label="Gender"
              options={GENDER_OPTIONS}
              value={gender}
              onChange={setGender}
              multiple={false}
            />
          </VStack>

          <VStack gap="md">
            <View>
              <TextField
                label="What do you do?"
                value={occupation || ""}
                onChangeText={setOccupation}
                placeholder="Eg. Engineer, Student, Artist"
                startIcon="briefcase-outline"
              />
            </View>

            <View>
              <TextField
                label="Referral Code (Optional)"
                value={referralId}
                onChangeText={setReferralId}
                placeholder="If you have one, enter it here"
                startIcon="ticket-outline"
              />
            </View>
          </VStack>

          <OnboardingFooter
            onPress={onSuccess}
            disabled={!isValid}
          />
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}