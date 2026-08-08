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
    <View className="border-b border-black/[0.06] py-4">
      <HStack align="center" gap="md">
        {/* Avatar */}
        <Image
          source={
            user.profilePictureUrl
              ? { uri: user.profilePictureUrl }
              : require("@/assets/images/avatar-placeholder.png")
          }
          style={{
            width: 54,
            height: 54,
            borderRadius: 27,
          }}
          contentFit="cover"
        />

        {/* Content */}
        <VStack gap="xs" className="min-w-0 flex-1">
          <HStack align="center" className="min-w-0">
            <Text
              numberOfLines={1}
              className="flex-1 text-[15px] font-semibold tracking-[-0.25px] text-foreground"
            >
              {user.displayName}
            </Text>

            <Text className="ml-2 text-[11px] font-medium text-muted-foreground">
              {getRelativeTime(request.createdAt?.toDate())}
            </Text>
          </HStack>

          <Text
            numberOfLines={1}
            className="text-[12px] font-medium text-muted-foreground"
          >
            {received
              ? "Wants to connect with you"
              : "Connection request sent"}
          </Text>

          {!!request.message && (
            <Text
              numberOfLines={2}
              className="pr-2 text-[13px] leading-[18px] text-foreground/70"
            >
              “{request.message}”
            </Text>
          )}
        </VStack>

        {/* Actions */}
        {received ? (
          <HStack align="center" gap="xs">
            {/* Decline */}
            <Pressable
              onPress={() => onDecline?.(request)}
              className="h-9 w-9 items-center justify-center rounded-full bg-muted/60"
              accessibilityRole="button"
              accessibilityLabel="Decline request"
            >
              <Ionicons
                name="close"
                size={18}
                color="#71717A"
              />
            </Pressable>

            {/* Accept */}
            <Pressable
              onPress={() => onAccept?.(request)}
              className="h-9 w-9 items-center justify-center rounded-full bg-primary"
              accessibilityRole="button"
              accessibilityLabel="Accept request"
            >
              <Ionicons
                name="checkmark"
                size={19}
                color="#FFFFFF"
              />
            </Pressable>
          </HStack>
        ) : (
          <Pressable
            onPress={() => onCancel?.(request)}
            className="rounded-full border border-black/[0.08] px-3 py-2"
            accessibilityRole="button"
            accessibilityLabel="Cancel request"
          >
            <Text className="text-[11px] font-semibold text-muted-foreground">
              Cancel
            </Text>
          </Pressable>
        )}
      </HStack>
    </View>
  );
}