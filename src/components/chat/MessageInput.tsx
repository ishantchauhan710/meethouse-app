import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { TextInput, View } from "react-native";

import Pressable from "../ui/Pressable";
import { MAX_MESSAGE_LENGTH } from "../../services/db/message";

type Props = {
    onSend(text: string): void;
    onTypingChange?(typing: boolean): void;
};

export default function MessageInput({
    onSend,
    onTypingChange,
}: Props) {
    const [text, setText] = useState("");

    const typing = useRef(false);

    const timeout = useRef<
        ReturnType<typeof setTimeout> | undefined
    >(undefined);

    const canSend = text.trim().length > 0;

    function onChangeText(value: string) {
        setText(value);

        const hasText = value.trim().length > 0;

        if (hasText && !typing.current) {
            typing.current = true;
            onTypingChange?.(true);
        }

        if (!hasText && typing.current) {
            typing.current = false;
            onTypingChange?.(false);
        }

        if (timeout.current) {
            clearTimeout(timeout.current);
        }

        if (hasText) {
            timeout.current = setTimeout(() => {
                typing.current = false;
                onTypingChange?.(false);
            }, 1500);
        }
    }

    function send() {
        const value = text.trim();

        if (!value) return;

        onSend(value);
        setText("");

        if (timeout.current) {
            clearTimeout(timeout.current);
            timeout.current = undefined;
        }

        if (typing.current) {
            typing.current = false;
            onTypingChange?.(false);
        }
    }

    useEffect(() => {
        return () => {
            if (timeout.current) {
                clearTimeout(timeout.current);
            }

            if (typing.current) {
                onTypingChange?.(false);
            }
        };
    }, []);

    return (
        <View className="bg-background px-4 pb-4 pt-2">
            <View
                className="
                    min-h-[54px]
                    flex-row
                    items-end
                    rounded-[28px]
                    border
                    border-border
                    bg-card
                    px-2
                    py-1.5
                "
            >
                <TextInput
                    value={text}
                    onChangeText={onChangeText}
                    onSubmitEditing={send}
                    placeholder="Message..."
                    placeholderTextColor="#A1A1AA"
                    multiline
                    maxLength={MAX_MESSAGE_LENGTH}
                    textAlignVertical="center"
                    returnKeyType="send"
                    blurOnSubmit={false}
                    className="
                        max-h-32
                        min-h-[42px]
                        flex-1
                        px-3
                        py-2
                        text-[16px]
                        leading-[22px]
                        text-foreground
                    "
                />

                <Pressable
                    onPress={send}
                    disabled={!canSend}
                    className={`
                        mb-0.5
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-full
                        ${
                            canSend
                                ? "bg-primary"
                                : "bg-muted"
                        }
                    `}
                >
                    <Ionicons
                        name="arrow-up"
                        size={21}
                        color={
                            canSend
                                ? "#FFFFFF"
                                : "#A1A1AA"
                        }
                    />
                </Pressable>
            </View>
        </View>
    );
}