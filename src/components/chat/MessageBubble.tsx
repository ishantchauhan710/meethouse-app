import { View } from "react-native";

import { formatChatTime } from "@/src/lib/date";
import { Message } from "@/src/types/db";

import { HStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
    message: Message;
    mine: boolean;
    seen?: boolean;
    showSeen?: boolean;
};

export default function MessageBubble({
    message,
    mine,
    seen = false,
    showSeen = false,
}: Props) {
    return (
        <View
            className={`max-w-[80%] ${mine
                    ? "self-end items-end"
                    : "self-start items-start"
                }`}
        >
            <View
                className={`rounded-md px-4 py-3 ${mine
                        ? "bg-primary"
                        : "bg-neutral-200"
                    }`}
            >
                <Text
                    className={
                        mine
                            ? "text-white"
                            : ""
                    }
                >
                    {message.text}
                </Text>

                <HStack
                    className={`mt-1 ${mine
                            ? "justify-end"
                            : "justify-start"
                        }`}
                >
                    <Text
                        className={`text-[11px] ${mine
                                ? "text-white/70"
                                : "text-neutral-500"
                            }`}
                    >
                        {formatChatTime(
                            message.createdAt
                        )}
                    </Text>
                </HStack>
            </View>

            {mine && showSeen && seen && (
                <Text className="mt-1 mr-2 text-[11px] text-neutral-500">
                    Seen
                </Text>
            )}
        </View>
    );
}