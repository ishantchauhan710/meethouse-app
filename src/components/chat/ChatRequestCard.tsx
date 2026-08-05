import Button from "@/src/components/ui/Button";
import { HStack, VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { getRelativeTime } from "@/src/lib/date";
import { ChatRequest } from "@/src/types/db";
import { Image } from "expo-image";

type Props = {
    request: ChatRequest;
    received: boolean;

    onAccept?(chatRequest: ChatRequest): void;
    onDecline?(chatRequest: ChatRequest): void;
    onCancel?(chatRequest: ChatRequest): void;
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
            <HStack justify="between" className="items-start">
                <HStack gap="sm" className="flex-1 min-w-0">
                    <Image
                        source={user.profilePictureUrl}
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: 999,
                        }}
                    />

                    <VStack gap="xs" className="flex-1 min-w-0">
                        <Text
                            className="text-lg font-semibold"
                        >
                            {user.displayName}
                        </Text>

                        <Text
                            className="text-muted-foreground"
                        >
                            {request.message}
                        </Text>
                    </VStack>
                </HStack>

                <Text className="ml-2 text-sm text-muted-foreground">
                    {getRelativeTime(request.createdAt?.toDate())}
                </Text>
            </HStack>

            {received ? (
                <HStack gap="sm">
                    <Button
                        variant="secondary"
                        className="flex-1"
                        onPress={() => onDecline?.(request)}
                    >
                        Decline
                    </Button>

                    <Button
                        className="flex-1"
                        onPress={() => onAccept?.(request)}
                    >
                        Accept
                    </Button>
                </HStack>
            ) : (
                <Button
                    variant="secondary"
                    onPress={() => onCancel?.(request)}
                >
                    Cancel Request
                </Button>
            )}
        </VStack>
    );
}