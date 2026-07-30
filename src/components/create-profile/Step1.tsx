import Button from "../ui/Button";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";
import TextField from "../ui/TextField";

interface Step1Props {
    name: string;
    setName: (name: string) => void;
    age: string;
    setAge: (age: string) => void;
    bio: string;
    setBio: (bio: string) => void;
    onSuccess: () => void;
}

export default function Step1({ name, setName, age, setAge, bio, setBio, onSuccess }: Step1Props) {
    return <VStack gap="xl">
        {/* Header */}
        <SectionHeader
            align="center"
            title="Tell us about you"
            description="Let people know the real you."
        />

        {/* Form */}
        <VStack gap="lg">
            <TextField
                label="Name"
                value={name}
                onChangeText={setName}
                placeholder="Your name"
            />

            <TextField
                label="Age"
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
                placeholder="Age"
            />

            <TextField
                label="Bio"
                value={bio}
                onChangeText={setBio}
                placeholder="Tell people about yourself..."
                multiline
                maxLength={150}
            />
        </VStack>

        {/* Footer */}
        <Button onPress={() => onSuccess()}>
            Continue
        </Button>
    </VStack>
}