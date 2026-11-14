import { isAtLeast18 } from "@/src/util/date";
import { showError } from "@/src/util/toast";
import DatePicker from "../ui/DatePicker";
import KeyboardScreen from "../ui/KeyboardScreen";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";
import Text from "../ui/Text";
import TextField from "../ui/TextField";
import OnboardingFooter from "./OnboardingFooter";

interface Step1Props {
    name: string;
    setName: (name: string) => void;

    dob: Date | null;
    setDob: (dob: Date | null) => void;

    age: string;
    setAge: (age: string) => void;

    bio: string;
    setBio: (bio: string) => void;

    onSuccess: () => void;
}

export default function Step1({
    name,
    setName,
    dob,
    setDob,
    age,
    setAge,
    bio,
    setBio,
    onSuccess,
}: Step1Props) {
    function calculateAge(date: Date) {
        const today = new Date();

        let calculatedAge =
            today.getFullYear() - date.getFullYear();

        const monthDifference =
            today.getMonth() - date.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 &&
                today.getDate() < date.getDate())
        ) {
            calculatedAge--;
        }

        return calculatedAge;
    }

    function handleDobChange(date: Date) {
        if (!isAtLeast18(date)) {
            showError("You must be at least 18 years old.");
            return;
        }
        setDob(date);
        setAge(String(calculateAge(date)));
    }

    const isValidAge =
        dob !== null &&
        Number(age) >= 13 &&
        Number(age) <= 100;

    return (
        <KeyboardScreen>
            <VStack
                gap="xl"
                className="flex-1"
            >
                {/* Header */}
                <SectionHeader
                    title="Let's get to know you"
                    description="Tell us a little about yourself. This is what people will see when they discover you."
                />

                {/* Form */}
                <VStack gap="lg">
                    {/* Name */}
                    <TextField
                        label="Your name"
                        value={name}
                        onChangeText={setName}
                        placeholder="What should we call you?"
                        startIcon="person-outline"
                    />

                    {/* Date of birth */}
                    <DatePicker
                        value={dob}
                        onChange={handleDobChange}
                    />

                    {/* Bio */}
                    <VStack gap="sm">
                        <TextField
                            label="About you"
                            value={bio}
                            onChangeText={setBio}
                            placeholder="A short punchy intro"
                            multiline
                            maxLength={150}
                            inputClassName="min-h-32"
                        />

                        <Text className="px-1 text-sm leading-5 text-muted-foreground">
                            Keep it natural. A few genuine words are better than a perfect
                            introduction.
                        </Text>
                    </VStack>
                </VStack>

                {/* Footer */}
                <OnboardingFooter
                    onPress={onSuccess}
                    disabled={!name.trim() || !bio.trim() || !isValidAge}
                />
            </VStack>
        </KeyboardScreen>
    );
}