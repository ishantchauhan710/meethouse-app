import { View } from "react-native";
import Text from "../ui/Text";

import { formatChatTime } from "@/src/lib/date";
import { Message } from "@/src/types/db";

type Props = {
    message: Message;
    mine: boolean;
};

export default function MessageBubble({
    message,
    mine,
}: Props) {
    return (
        <View
            className={`max-w-[80%] rounded-md px-4 py-3 ${
                mine
                    ? "self-end bg-primary"
                    : "self-start bg-neutral-200"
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

            <Text
                className={`mt-1 text-[11px] ${
                    mine
                        ? "text-white/70"
                        : "text-neutral-500"
                }`}
            >
                {formatChatTime(
                    message.createdAt
                )}
            </Text>
        </View>
    );
}