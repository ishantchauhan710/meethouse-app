import { useAuthStore } from "@/src/store/auth";
import { User, UserLocation } from "@/src/types/db";
import { Ionicons } from "@expo/vector-icons";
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
        profileSheetRef.current?.present();
    }

    const authUser = useAuthStore((state) => state.authUser);
    const isMe = authUser?.uid === user.user?.id;

    return (
        <View
            className="mx-4 mb-6 rounded-3xl bg-white p-5"
            style={{
                shadowColor: "#000",
                shadowOpacity: 0.06,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 4 },
                elevation: 5,
            }}
        >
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

            <View className="flex-row">
                <Image
                    source={{ uri: user?.user?.profilePictureUrl }}
                    className="h-20 w-20 rounded-2xl bg-neutral-200"
                />

                <View className="ml-4 flex-1">
                    {/* Name */}
                    <View className="flex-row items-center">
                        <Text className="text-lg font-bold">
                            {user?.user?.displayName}, {user?.user?.age}
                        </Text>

                        {user?.user?.emailVerified && (
                            <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color="#22c55e"
                                style={{ marginLeft: 5 }}
                            />
                        )}
                    </View>

                    {/* Distance + Online */}
                    <View className="mt-1 flex-row items-center">
                        <Ionicons
                            name="location-outline"
                            size={15}
                            color="#6b7280"
                        />

                        <Text className="ml-1 text-sm text-neutral-500">
                            {distance} away
                        </Text>

                        <View
                            className={`ml-3 h-2.5 w-2.5 rounded-full ${user?.user?.online
                                ? "bg-green-500"
                                : "bg-gray-400"
                                }`}
                        />

                        <Text className="ml-1 text-sm text-neutral-500">
                            {user?.user?.online ? "Online" : "Offline"}
                        </Text>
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
            <View className="mt-5 flex-row">
                <Button
                    className="mr-2 flex-1"
                    onPress={() => showProfile()}
                    variant="outline"
                >
                    Show Profile
                </Button>

                {!isMe && <Button
                    className="ml-2 flex-1"
                    onPress={() => {
                        chatRequestSheetRef.current?.present();
                    }}
                >
                    Chat
                </Button>}
            </View>
            <UserProfileBottomSheet
                ref={profileSheetRef}
                user={user?.user}
                distance={distance}
                onChat={() => {
                    chatRequestSheetRef.current?.present();
                }}
                onClose={() => {
                    profileSheetRef.current?.dismiss();
                }}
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