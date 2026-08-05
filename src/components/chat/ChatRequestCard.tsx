import Button from "@/src/components/ui/Button";
import { HStack, VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { ChatRequest } from "@/src/types/db";
import { Image } from "expo-image";

type Props = {
    request: ChatRequest;
    received: boolean;

    onAccept?(): void;
    onDecline?(): void;
    onCancel?(): void;
};

export default function ChatRequestCard({
    request,
    received,
    onAccept,
    onDecline,
    onCancel,
}: Props) {

    const user = received
        ? request.sender!
        : request.receiver!;

    return (
        <VStack
            className="rounded-xl border border-border bg-card p-4"
            gap="md"
        >

            <HStack justify="between">

                <HStack gap="sm">

                    <Image
                        source={user.profilePictureUrl}
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: 999,
                        }}
                    />

                    <VStack gap="xs">

                        <Text className="text-lg font-semibold">
                            {user.displayName}
                        </Text>

                        <Text className="text-muted-foreground">
                            {request.message}
                        </Text>

                    </VStack>

                </HStack>

                <Text className="text-muted-foreground text-sm">
                    2m
                </Text>

            </HStack>

            {received ? (

                <HStack gap="sm">

                    <Button
                        variant="secondary"
                        className="flex-1"
                        onPress={onDecline}
                    >
                        Decline
                    </Button>

                    <Button
                        className="flex-1"
                        onPress={onAccept}
                    >
                        Accept
                    </Button>

                </HStack>

            ) : (

                <Button
                    variant="secondary"
                    onPress={onCancel}
                >
                    Cancel Request
                </Button>

            )}

        </VStack>
    );
}