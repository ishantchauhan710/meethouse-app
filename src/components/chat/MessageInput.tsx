import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { TextInput, View } from "react-native";

import Pressable from "../ui/Pressable";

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
    const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const canSend = text.trim().length > 0;

    function onChangeText(value: string) {
        setText(value);

        if (!typing.current && value.trim().length > 0) {
            typing.current = true;
            onTypingChange?.(true);
        }

        if (timeout.current) {
            clearTimeout(timeout.current);
        }

        timeout.current = setTimeout(() => {
            if (typing.current) {
                typing.current = false;
                onTypingChange?.(false);
            }
        }, 1500);
    }

    function send() {
        if (!canSend) return;

        onSend(text.trim());

        setText("");

        if (timeout.current) {
            clearTimeout(timeout.current);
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
        <View className="bg-background px-4 pb-4 pt-3">
            <View className="flex-row items-end rounded-full border border-border bg-card px-2 py-1">
                <TextInput
                    value={text}
                    onChangeText={onChangeText}
                    placeholder="Type a message..."
                    placeholderTextColor="#A1A1AA"
                    multiline
                    textAlignVertical="top"
                    className="max-h-32 flex-1 px-4 py-2 text-base text-foreground"
                />

                <Pressable
                    onPress={send}
                    disabled={!canSend}
                    className={`ml-2 h-10 w-10 items-center justify-center rounded-full ${canSend
                            ? "bg-primary"
                            : "bg-muted"
                        }`}
                >
                    <Ionicons
                        name="paper-plane"
                        size={20}
                        color={
                            canSend
                                ? "white"
                                : "#9CA3AF"
                        }
                    />
                </Pressable>
            </View>
        </View>
    );
}