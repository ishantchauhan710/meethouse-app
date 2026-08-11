import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { getRelativeMapTime } from "../../lib/date";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
    count: number;
    lastFetched: Date | undefined;
    refreshing: boolean;
    onRefresh: () => void;
};

export default function NearbyUsersHeader({
    count,
    lastFetched,
    refreshing,
    onRefresh,
}: Props) {
    return (
        <View
            pointerEvents="box-none"
            className="absolute left-0 right-0 top-0 z-10 mt-4 px-4 pt-10"
        >
            <View className="rounded-xl border border-border bg-white/90 px-4 py-3.5 shadow-lg">
                <HStack
                    className="items-center"
                    gap="md"
                >
                    <View className="h-11 w-11 items-center justify-center rounded-full bg-red-500/5">
                        <MaterialCommunityIcons
                            name="account-multiple-outline"
                            size={21}
                            color="#FF3B7F"
                        />
                    </View>

                    <VStack
                        className="flex-1"
                        gap="xs"
                    >
                        <Text className="text-base font-semibold text-neutral-900">
                            People nearby
                        </Text>

                        <View className="flex-row items-center">
                            <Text className="text-sm font-medium text-neutral-600">
                                {count}{" "}
                                {count === 1
                                    ? "person"
                                    : "people"}
                            </Text>

                            <View className="mx-2 h-1 w-1 rounded-full bg-neutral-300" />

                            <Text className="text-xs text-neutral-400">
                                {getRelativeMapTime(
                                    lastFetched
                                )}
                            </Text>
                        </View>
                    </VStack>

                    <Pressable
                        onPress={onRefresh}
                        disabled={refreshing}
                        className="h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 active:bg-neutral-100"
                        style={{
                            opacity: refreshing ? 0.55 : 1,
                        }}
                    >
                        <MaterialCommunityIcons
                            name={
                                refreshing
                                    ? "loading"
                                    : "refresh"
                            }
                            size={19}
                            color="#3F3F46"
                        />
                    </Pressable>
                </HStack>
            </View>
        </View>
    );
}