import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";

import AppScreen from "@/src/components/ui/AppScreen";
import Pressable from "@/src/components/ui/Pressable";
import { VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { useVoiceRoom } from "@/src/hooks/useVoiceRoom";
import { useUserStore } from "../store/user";

export default function RoomScreen() {
    const { id: roomId } =
        useLocalSearchParams<{
            id: string;
        }>();

    const {
        joined,
        remoteUid,
        muted,
        remoteMuted,
        localSpeaking,
        remoteSpeaking,
        joinRoom,
        leaveRoom,
        toggleMute,
        toggleSpeaker,
        speakerOn,
    } = useVoiceRoom({
        channelName: roomId,
        token: process.env.EXPO_PUBLIC_AGORA_TOKEN!,
    });

    /*
     * Automatically join the Agora room
     */
    useEffect(() => {
        joinRoom();

        return () => {
            leaveRoom();
        };
    }, [roomId]);

    const currentUser =
        useUserStore.getState().user;

    /*
     * TODO:
     * Replace this with the actual other user's
     * profile data from your chat.
     */
    const otherUser = {
        name: "Sarah",
        profilePictureUrl:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    };

    async function handleLeave() {
        await leaveRoom();
        router.back();
    }

    return (
        <AppScreen
            showHeader
            showBackButton={false}
            headerTitle="Voice Room"
            headerRight={
                <Pressable
                    onPress={handleLeave}
                    className="h-10 w-10 items-center justify-center rounded-full bg-muted/70"
                >
                    <MaterialCommunityIcons
                        name="chevron-down"
                        size={24}
                        color="currentColor"
                    />
                </Pressable>
            }
        >
            <View className="flex-1">

                {/* ---------------------------------------- */}
                {/* Ambient background */}
                {/* ---------------------------------------- */}

                <View className="absolute inset-0">
                    <View className="absolute left-[-100px] top-[-80px] h-64 w-64 rounded-full bg-primary/10" />

                    <View className="absolute bottom-[-80px] right-[-80px] h-72 w-72 rounded-full bg-primary/5" />
                </View>

                <VStack
                    justify="between"
                    className="flex-1 px-5 pb-8 pt-6"
                >

                    {/* ---------------------------------------- */}
                    {/* Status */}
                    {/* ---------------------------------------- */}

                    <VStack
                        align="center"
                        gap="sm"
                    >
                        <View className="flex-row items-center rounded-full bg-muted/70 px-3.5 py-2">
                            <View
                                className={`mr-2 h-2 w-2 rounded-full ${
                                    joined
                                        ? "bg-green-500"
                                        : "bg-amber-500"
                                }`}
                            />

                            <Text className="text-xs font-semibold tracking-wide text-muted-foreground">
                                PRIVATE VOICE ROOM
                            </Text>
                        </View>

                        <Text className="mt-1 text-center text-sm text-muted-foreground">
                            {joined
                                ? remoteUid
                                    ? "You're connected"
                                    : "Waiting for them to join..."
                                : "Connecting..."}
                        </Text>
                    </VStack>

                    {/* ---------------------------------------- */}
                    {/* People */}
                    {/* ---------------------------------------- */}

                    <View className="flex-1 items-center justify-center">
                        <View className="w-full items-center">

                            {/* ======================================== */}
                            {/* OTHER USER */}
                            {/* ======================================== */}

                            <View className="relative">

                                {/* Speaking glow */}

                                {remoteSpeaking &&
                                    remoteUid &&
                                    !remoteMuted && (
                                        <>
                                            <View className="absolute -inset-5 rounded-full bg-primary/10" />

                                            <View className="absolute -inset-3 rounded-full bg-primary/10" />
                                        </>
                                    )}

                                {/* Avatar */}

                                <View className="h-36 w-36 overflow-hidden rounded-full border-4 border-background">
                                    <Image
                                        source={{
                                            uri: otherUser.profilePictureUrl,
                                        }}
                                        contentFit="cover"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                        }}
                                    />
                                </View>

                                {/* Remote microphone badge */}

                                {remoteUid && (
                                    <View
                                        className={`absolute bottom-1 right-1 h-9 w-9 items-center justify-center rounded-full border-[3px] border-background ${
                                            remoteMuted
                                                ? "bg-muted"
                                                : remoteSpeaking
                                                    ? "bg-primary"
                                                    : "bg-green-500"
                                        }`}
                                    >
                                        <MaterialCommunityIcons
                                            name={
                                                remoteMuted
                                                    ? "microphone-off"
                                                    : "microphone"
                                            }
                                            size={16}
                                            color={
                                                remoteMuted
                                                    ? "currentColor"
                                                    : "white"
                                            }
                                        />
                                    </View>
                                )}
                            </View>

                            {/* Remote name */}

                            <Text className="mt-4 text-xl font-bold text-foreground">
                                {otherUser.name}
                            </Text>

                            {/* Remote speaking status */}

                            <Text
                                className={`mt-1 text-sm font-medium ${
                                    remoteMuted
                                        ? "text-muted-foreground"
                                        : remoteSpeaking
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                }`}
                            >
                                {!remoteUid
                                    ? "Not in the room yet"
                                    : remoteMuted
                                        ? "Microphone off"
                                        : remoteSpeaking
                                            ? `${otherUser.name} is speaking`
                                            : "Microphone on"}
                            </Text>

                            {/* Remote connection status */}

                            {remoteUid && (
                                <View className="mt-4 flex-row items-center">
                                    <View
                                        className={`mr-2 h-1.5 w-1.5 rounded-full ${
                                            remoteMuted
                                                ? "bg-muted-foreground"
                                                : remoteSpeaking
                                                    ? "bg-primary"
                                                    : "bg-green-500"
                                        }`}
                                    />

                                    <Text className="text-xs font-medium text-muted-foreground">
                                        {remoteMuted
                                            ? "Microphone off"
                                            : remoteSpeaking
                                                ? "Speaking"
                                                : "In the room"}
                                    </Text>
                                </View>
                            )}

                            {/* ---------------------------------------- */}
                            {/* Divider */}
                            {/* ---------------------------------------- */}

                            <View className="my-8 h-14 w-px bg-border" />

                            {/* ======================================== */}
                            {/* CURRENT USER */}
                            {/* ======================================== */}

                            <View className="relative">

                                {/* Speaking glow */}

                                {localSpeaking &&
                                    !muted && (
                                        <>
                                            <View className="absolute -inset-6 rounded-full bg-primary/10" />

                                            <View className="absolute -inset-4 rounded-full bg-primary/10" />

                                            <View className="absolute -inset-2 rounded-full bg-primary/10" />
                                        </>
                                    )}

                                {/* Avatar */}

                                <View className="h-24 w-24 overflow-hidden rounded-full border-4 border-background">
                                    <Image
                                        source={{
                                            uri: currentUser?.profilePictureUrl,
                                        }}
                                        contentFit="cover"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                        }}
                                    />
                                </View>

                                {/* Local microphone badge */}

                                <View
                                    className={`absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full border-[3px] border-background ${
                                        muted
                                            ? "bg-foreground"
                                            : localSpeaking
                                                ? "bg-primary"
                                                : "bg-muted"
                                    }`}
                                >
                                    <MaterialCommunityIcons
                                        name={
                                            muted
                                                ? "microphone-off"
                                                : "microphone"
                                        }
                                        size={14}
                                        color={
                                            muted ||
                                            localSpeaking
                                                ? "white"
                                                : "currentColor"
                                        }
                                    />
                                </View>
                            </View>

                            {/* Current user name */}

                            <Text className="mt-3 text-base font-semibold text-foreground">
                                {currentUser?.displayName}
                            </Text>

                            {/* Local speaking status */}

                            <Text
                                className={`mt-1 text-xs font-medium ${
                                    localSpeaking &&
                                    !muted
                                        ? "text-primary"
                                        : "text-muted-foreground"
                                }`}
                            >
                                {muted
                                    ? "You're muted"
                                    : localSpeaking
                                        ? "You're speaking"
                                        : "Microphone on"}
                            </Text>
                        </View>
                    </View>

                    {/* ---------------------------------------- */}
                    {/* Controls */}
                    {/* ---------------------------------------- */}

                    <VStack gap="lg">
                        <View className="flex-row items-center justify-center gap-4">

                            {/* ======================================== */}
                            {/* MUTE */}
                            {/* ======================================== */}

                            <Pressable
                                onPress={toggleMute}
                                disabled={!joined}
                                className={`h-14 w-14 items-center justify-center rounded-full ${
                                    muted
                                        ? "bg-foreground"
                                        : "bg-muted"
                                } ${
                                    !joined
                                        ? "opacity-40"
                                        : ""
                                }`}
                            >
                                <MaterialCommunityIcons
                                    name={
                                        muted
                                            ? "microphone-off"
                                            : "microphone"
                                    }
                                    size={22}
                                    color={
                                        muted
                                            ? "white"
                                            : "currentColor"
                                    }
                                />
                            </Pressable>

                            {/* ======================================== */}
                            {/* SPEAKER */}
                            {/* ======================================== */}

                            <Pressable
                                onPress={toggleSpeaker}
                                disabled={!joined}
                                className={`h-14 w-14 items-center justify-center rounded-full ${
                                    speakerOn
                                        ? "bg-primary"
                                        : "bg-muted"
                                } ${
                                    !joined
                                        ? "opacity-40"
                                        : ""
                                }`}
                            >
                                <MaterialCommunityIcons
                                    name={
                                        speakerOn
                                            ? "volume-high"
                                            : "volume-medium"
                                    }
                                    size={22}
                                    color={
                                        speakerOn
                                            ? "white"
                                            : "currentColor"
                                    }
                                />
                            </Pressable>

                            {/* ======================================== */}
                            {/* LEAVE */}
                            {/* ======================================== */}

                            <Pressable
                                onPress={handleLeave}
                                className="h-14 w-14 items-center justify-center rounded-full bg-red-500"
                            >
                                <MaterialCommunityIcons
                                    name="phone-hangup"
                                    size={23}
                                    color="white"
                                />
                            </Pressable>
                        </View>

                        <Text className="text-center text-xs text-muted-foreground">
                            Just the two of you
                        </Text>
                    </VStack>
                </VStack>
            </View>
        </AppScreen>
    );
}