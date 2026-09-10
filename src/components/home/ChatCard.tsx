import { useAuthStore } from "@/src/store/auth";
import { User, UserLocation } from "@/src/types/db";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef } from "react";
import { Image, View } from "react-native";
import ChatRequestBottomSheet from "../sheets/ChatRequestBottomSheet";
import UserProfileBottomSheet from "../sheets/UserProfileBottomSheet";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

interface ChatCardProps {
  user: UserLocation;
  distance: string;
  onClose?: () => void;
  onChatRequest?: (user: User, message: string) => void;
}

export default function ChatCard({
  user,
  distance,
  onClose,
  onChatRequest,
}: ChatCardProps) {
  const profileSheetRef = useRef<AppBottomSheetRef>(null);
  const chatRequestSheetRef = useRef<AppBottomSheetRef>(null);

  function showProfile() {
    router.push(`/profile/${user.user?.id}`);
    // profileSheetRef.current?.present();
  }

  const authUser = useAuthStore((state) => state.authUser);
  const isMe = authUser?.uid === user.user?.id;

  return (
    <View
      className="mx-4 mb-6 rounded-3xl bg-white p-6 shadow-2xl border border-border" 
    >
      {/* Close Button */}
      {!!onClose && (
        <Pressable
          onPress={onClose}
          className="absolute right-3 top-3 z-10 h-8 w-8 items-center justify-center rounded-full bg-neutral-100"
        >
          <Ionicons name="close" size={18} color="#555" />
        </Pressable>
      )}

      {/* Header */}
      <View className="flex-row items-center">
        <Pressable onPress={showProfile} className="active:opacity-80">
          <Image
            source={{ uri: user?.user?.profilePictureUrl }}
            className="h-20 w-20 rounded-2xl border border-neutral-200 bg-neutral-200"
          />
        </Pressable>

        <View className="ml-4 flex-1">
          {/* Name + Verified */}
          <View className="flex-row items-center">
            <Text className="text-xl font-bold text-neutral-900">
              {user?.user?.displayName}, {user?.user?.age}
            </Text>
            {user?.user?.emailVerified && (
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#0000ff"
                style={{ marginLeft: 6 }}
              />
            )}
          </View>

          {/* Distance + Online */}
          <View className="mt-1 flex-row items-center">
            <Ionicons name="location-outline" size={15} color="#6b7280" />
            <Text className="ml-1 text-sm text-neutral-500">{distance}</Text>
          </View>

          {/* Occupation */}
          {user?.user?.occupation && (
            <Text className="mt-2 text-sm font-medium text-neutral-700">
              {user?.user?.occupation}
            </Text>
          )}
        </View>
      </View>

      {/* Bio */}
      {user.user?.bio && (
        <Text
          numberOfLines={2}
          className="mt-4 text-sm leading-5 text-neutral-700"
        >
          {user?.user?.bio}
        </Text>
      )}

      {/* Action Buttons */}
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
            onPress={() => chatRequestSheetRef.current?.present()}
            startIcon="chatbubble"
          >
            Chat
          </Button>
        )}
      </View>

      {/* Bottom Sheets */}
      <UserProfileBottomSheet
        ref={profileSheetRef}
        user={user?.user}
        distance={distance}
        onChat={() => chatRequestSheetRef.current?.present()}
        onClose={() => profileSheetRef.current?.dismiss()}
        disableChat={isMe}
      />
      <ChatRequestBottomSheet
        ref={chatRequestSheetRef}
        user={user?.user}
        onSend={(message) => {
          if (user?.user && onChatRequest) {
            onChatRequest(user.user, message);
          }
          chatRequestSheetRef.current?.dismiss();
        }}
      />
    </View>
  );
}
