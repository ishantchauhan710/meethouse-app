import Button from "../ui/Button";
import { VStack } from "../ui/Stack";
import Text from "../ui/Text";

interface OnboardingFooterProps {
    onPress: () => void;
    disabled?: boolean;
    buttonText?: string;
    helperText?: string;
}

export default function OnboardingFooter({
    onPress,
    disabled = false,
    buttonText = "Continue",
    helperText = "You can change these details later.",
}: OnboardingFooterProps) {
    return (
        <VStack
            gap="sm"
            className="mt-auto pb-6"
        >
            <Button
                onPress={onPress}
                variant="primary"
                className="h-16 w-full rounded-full"
                endIcon="arrow-forward"
                disabled={disabled}
            >
                {buttonText}
            </Button>

            <Text className="text-center text-xs text-muted-foreground">
                {helperText}
            </Text>
        </VStack>
    );
}