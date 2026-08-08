import { HStack, VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { getRelativeTime } from "@/src/lib/date";
import { ChatRequest } from "@/src/types/db";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, View } from "react-native";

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
  const user = received ? request.sender! : request.receiver!;

  return (
    <View className="py-3 border-b border-border">
      <HStack align="start" gap="md">
        {/* Avatar */}
        <Image
          source={
            user.profilePictureUrl
              ? { uri: user.profilePictureUrl }
              : require("@/assets/images/avatar-placeholder.png")
          }
          style={{
            width: 58,
            height: 58,
            borderRadius: 29,
          }}
          contentFit="cover"
        />

        {/* Main content */}
        <VStack gap="xs" className="min-w-0 flex-1">
          {/* Name + time */}
          <HStack align="center" className="min-w-0 pr-1">
            <Text
              numberOfLines={1}
              className="flex-1 text-[16px] font-semibold tracking-[-0.3px] text-foreground"
            >
              {user.displayName}
            </Text>

            <Text className="ml-2 text-[11px] text-muted-foreground/70">
              {getRelativeTime(request.createdAt?.toDate())}
            </Text>
          </HStack>

          {/* Message */}
          {request.message ? (
            <Text
              numberOfLines={3}
              className="mt-0.5 pr-2 text-[14px] leading-[20px] text-foreground/75"
            >
              “{request.message}”
            </Text>
          ) : (
            <Text className="mt-0.5 text-[13px] text-muted-foreground">
              {received ? "Wants to connect with you" : "Request sent"}
            </Text>
          )}

          {/* Actions */}
          {received ? (
            <HStack align="center" gap="sm" className="mt-3">
              {/* Accept */}
              <Pressable
                onPress={() => onAccept?.(request)}
                className="h-10 flex-1 items-center justify-center rounded-full bg-primary active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel="Accept request"
              >
                <HStack align="center" gap="xs">
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  <Text className="text-[13px] font-semibold text-white">
                    Accept
                  </Text>
                </HStack>
              </Pressable>

              {/* Decline */}
              <Pressable
                onPress={() => onDecline?.(request)}
                className="h-10 w-10 items-center justify-center rounded-full bg-muted/70 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="Decline request"
              >
                <Ionicons
                  name="close"
                  size={18}
                  color="#71717A"
                />
              </Pressable>
            </HStack>
          ) : (
            <Pressable
              onPress={() => onCancel?.(request)}
              className="mt-2 self-start px-0.5 py-1"
              accessibilityRole="button"
              accessibilityLabel="Cancel request"
            >
              <Text className="text-[12px] font-medium text-muted-foreground">
                Cancel request
              </Text>
            </Pressable>
          )}
        </VStack>
      </HStack>
    </View>
  );
}
