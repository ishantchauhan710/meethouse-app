import { HStack, VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { useTheme } from "@/src/providers/ThemeProvider";
import { chatRequestRepository } from "@/src/repository";
import { ChatRequest } from "@/src/types/db";
import { getRelativeTime } from "@/src/util/date";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRef } from "react";
import { Pressable, View } from "react-native";
import UserProfileBottomSheet from "../sheets/UserProfileBottomSheet";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";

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

  const profileSheetRef = useRef<AppBottomSheetRef>(null);

  function openProfile() {
    profileSheetRef.current?.present();
  }

  const theme = useTheme()

  return (
    <>
      <View className="px-1 py-3 border-b border-border">
        <HStack
          align="start"
          gap="md"
        >
          {/* Profile */}
          <Pressable
            onPress={openProfile}
            className="active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel={`View ${user?.displayName}'s profile`}
          >
            <View className="relative">
              <Image
                source={
                  user?.profilePictureUrl
                    ? { uri: user?.profilePictureUrl }
                    : require("@/assets/images/avatar-placeholder.png")
                }
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 29,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
                contentFit="cover"
              />

              {user?.accountVerified && (
                <View className="absolute bottom-0 right-0 h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-blue-500">
                  <Ionicons
                    name="checkmark"
                    size={11}
                    color="white"
                  />
                </View>
              )}
            </View>
          </Pressable>

          {/* Main content */}
          <VStack
            gap="none"
            className="min-w-0 flex-1"
          >
            {/* Name + time */}
            <Pressable
              onPress={openProfile}
              className="active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel={`View ${user?.displayName}'s profile`}
            >
              <HStack
                align="center"
                className="min-w-0 pr-1"
              >
                <Text
                  numberOfLines={1}
                  className="flex-1 text-lg font-semibold tracking-[-0.3px] text-foreground"
                >
                  {user?.displayName}
                </Text>

                <Text className="ml-2 text-sm text-muted-foreground/70">
                  {getRelativeTime(
                    request.createdAt?.toDate(),
                  )}
                </Text>
              </HStack>
            </Pressable>

            {/* Message */}
            {request.message ? (
              <Pressable
                onPress={openProfile}
                className="active:opacity-70"
              >
                <Text
                  numberOfLines={3}
                  className="mt-0.5 pr-2 text-sm leading-[20px] text-foreground/75"
                >
                  “{request.message}”
                </Text>
              </Pressable>
            ) : (
              <Text className="mt-0.5 text-sm text-muted-foreground">
                {received
                  ? "Wants to connect with you"
                  : "Request sent"}
              </Text>
            )}

            {/* Actions */}
            {received ? (
              <HStack
                align="center"
                gap="sm"
                className="mt-2"
              >
                {/* Accept */}
                <Pressable
                  onPress={() => onAccept?.(request)}
                  className="h-10 flex-1 items-center justify-center rounded-full bg-primary active:opacity-80"
                  accessibilityRole="button"
                  accessibilityLabel="Accept request"
                >
                  <HStack
                    align="center"
                    gap="xs"
                  >
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color="#FFFFFF"
                    />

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
                onPress={() => {
                  onCancel?.(request)

                  chatRequestRepository.setChatStatusCache(
                    request.receiverId,
                    { status: "none" }
                  )
                }}
                className="mt-2 self-start px-0.5 py-1"
                accessibilityRole="button"
                accessibilityLabel="Cancel request"
              >
                <Text className="text-sm font-medium text-muted-foreground">
                  Cancel request
                </Text>
              </Pressable>
            )}
          </VStack>
        </HStack>
      </View >

      {/* Profile Sheet */}
      < UserProfileBottomSheet
        ref={profileSheetRef}
        user={user}
        distance=""
        disableChat
        onClose={() =>
          profileSheetRef.current?.dismiss()
        }
      />
    </>
  );
}