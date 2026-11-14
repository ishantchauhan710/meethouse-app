import { chatRequestRepository } from "@/src/repository";
import { useAuthStore } from "@/src/store/auth";
import { User, UserLocation } from "@/src/types/db";
import { router } from "@/src/util/router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import ChatRequestBottomSheet from "../sheets/ChatRequestBottomSheet";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import { AppImage } from "../ui/Image";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

interface ChatCardProps {
  user: UserLocation;
  distance: string;
  onClose?: () => void;
  onChatRequest?: (
    user: User,
    message: string
  ) => Promise<number>;
}

export type ChatStatus =
  | "conversation"
  | "request_sent"
  | "request_received"
  | "none";

export default function ChatCard({
  user,
  distance,
  onClose,
  onChatRequest,
}: ChatCardProps) {
  const chatRequestSheetRef = useRef<AppBottomSheetRef>(null);

  const authUser = useAuthStore((state) => state.authUser);
  const isMe = authUser?.uid === user.user?.id;
  const targetUserId = user.user?.id;
  const [chatId, setChatId] = useState<string | null>(null);

  const [chatStatus, setChatStatus] =
    useState<ChatStatus | null>(null);

  useEffect(() => {
    if (!targetUserId || isMe) {
      setChatStatus(null);
      return;
    }

    let cancelled = false;

    const loadStatus = async () => {
      setChatStatus(null);

      try {
        const { status, chatId: id } =
          await chatRequestRepository.getChatStatus(
            targetUserId
          );

        if (!cancelled) {
          setChatStatus(status);
          setChatId(id || null);
        }
      } catch (error) {
        console.error(
          "Failed to get chat status:",
          error
        );

        if (!cancelled) {
          setChatStatus("none");
        }
      }
    };

    loadStatus();

    return () => {
      cancelled = true;
    };
  }, [targetUserId, isMe]);

  function showProfile() {
    if (!targetUserId) return;
    router.push(`/profile/${targetUserId}`);
  }

  function handleChat() {
    if (!targetUserId || !chatStatus) return;

    if (chatStatus === "conversation") {
      router.push(`/messages/${chatId}`);
      return;
    }

    // Don't allow another request if one is already sent.
    if (chatStatus === "request_sent") {
      return;
    }

    chatRequestSheetRef.current?.present();
  }

  const imageUri = user?.user?.profilePictureUrl

  return (
    <View className="mx-4 mb-6 rounded-3xl border border-border bg-white p-6 shadow-2xl">
      {!!onClose && (
        <Pressable
          onPress={onClose}
          className="absolute right-3 top-3 z-10 h-8 w-8 items-center justify-center rounded-full bg-neutral-100"
        >
          <Ionicons
            name="close"
            size={18}
            color="#555"
          />
        </Pressable>
      )}

      <View className="flex-row items-center">
        <Pressable
          onPress={showProfile}
          className="active:opacity-80"
        >
          <AppImage
            source={imageUri}
            style={{ width: 72, height: 72, borderRadius: 1000 }}
            className="h-20 w-20 rounded-full border border-neutral-200 bg-neutral-200"
          />
        </Pressable>
        {/* <Text>
         {imageUri}
        </Text> */}

        <Pressable onPress={showProfile}>
          <View className="ml-4 flex-1">
            <View className="flex-row items-center">
              <Text className="text-xl font-bold text-neutral-900">
                {user.user?.displayName},{" "}
                {user.user?.age}
              </Text>

              {user.user?.emailVerified && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#0000ff"
                  style={{ marginLeft: 6 }}
                />
              )}
            </View>

            <View className="mt-1 flex-row items-center">
              <Ionicons
                name="location-outline"
                size={15}
                color="#6b7280"
              />

              <Text className="ml-1 text-sm text-neutral-500">
                {distance}
              </Text>

              {user.user?.rating && user.user?.rating !== 0 && (<>
                <Text className="mx-2 text-neutral-300">•</Text>

                <Text className="text-sm font-semibold text-neutral-700">
                  😎 {user.user?.rating ?? 0}
                </Text></>)}
            </View>

            {user.user?.occupation && (
              <Text className="mt-2 text-sm font-medium text-neutral-700">
                {user.user.occupation}
              </Text>
            )}
          </View>
        </Pressable>
      </View>

      {user.user?.bio && (
        <Text
          numberOfLines={2}
          className="mt-4 text-sm leading-5 text-neutral-700"
        >
          {user.user.bio}
        </Text>
      )}

      <View className="mt-6 flex-row">
        <Button
          className="mr-2 flex-1"
          onPress={showProfile}
          variant="outline"
          startIcon="person"
        >
          Profile
        </Button>

        {!isMe && (
          <Button
            className="ml-2 flex-1"
            onPress={handleChat}
            startIcon="chatbubble"
            disabled={
              chatStatus === null ||
              chatStatus === "request_sent"
            }
          >
            {chatStatus === null
              ? "..."
              : chatStatus === "conversation"
                ? "Chat"
                : chatStatus === "request_sent"
                  ? "Sent"
                  : "Send"}
          </Button>
        )}
      </View>

      <ChatRequestBottomSheet
        ref={chatRequestSheetRef}
        user={user.user}
        onSend={async (message) => {
          if (!user.user || !onChatRequest) {
            return;
          }

          const result = await onChatRequest(
            user.user,
            message
          );

          const success = result === 1;
          console.log("result", result);
          if (success) {
            setChatStatus("request_sent");
          }

          chatRequestSheetRef.current?.dismiss();
        }}
      />
    </View>
  );
}