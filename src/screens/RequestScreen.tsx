import { getAuth } from "@react-native-firebase/auth";
import { useMemo, useState } from "react";

import ChatRequestCard from "../components/chat/ChatRequestCard";
import AppScreen from "../components/ui/AppScreenOld";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { chatRequestRepository } from "../repository";
import { useChatRequestStore } from "../store/chatRequest";
import { ChatRequest } from "../types/db";

export default function RequestsScreen() {
    const uid = getAuth().currentUser!.uid;

    const [tab, setTab] = useState<"received" | "sent">("received");

    const allRequests = useChatRequestStore(
        (state) => state.requests
    );

    const receivedRequests = useMemo(
        () =>
            allRequests.filter(
                (r) =>
                    r.receiverId === uid &&
                    r.status === "pending"
            ),
        [allRequests, uid]
    );

    const sentRequests = useMemo(
        () =>
            allRequests.filter(
                (r) =>
                    r.senderId === uid &&
                    r.status === "pending"
            ),
        [allRequests, uid]
    );

    const requests = useMemo(
        () =>
            tab === "received"
                ? receivedRequests
                : sentRequests,
        [tab, receivedRequests, sentRequests]
    );

    const [actionLoadingId, setActionLoadingId] = useState<
        string | null
    >(null);

    async function onAccept(request: ChatRequest) {
        try {
            setActionLoadingId(request.id);

            await chatRequestRepository.acceptChatRequest(
                request
            );
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoadingId(null);
        }
    }

    async function onDecline(request: ChatRequest) {
        try {
            setActionLoadingId(request.id);

            await chatRequestRepository.updateChatRequest(
                request.id,
                {
                    status: "declined",
                }
            );
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoadingId(null);
        }
    }

    async function onCancel(request: ChatRequest) {
        try {
            setActionLoadingId(request.id);

            await chatRequestRepository.deleteChatRequest(
                request.id
            );
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoadingId(null);
        }
    }

    return (
        <AppScreen
            searchable
            scrollable={false}
        >
            <VStack gap="lg">
                <Text className="text-4xl font-bold">
                    Requests
                </Text>

                <HStack className="overflow-hidden rounded-lg border border-border">
                    <Pressable
                        className={`flex-1 h-12 items-center justify-center ${tab === "received"
                                ? "bg-primary"
                                : ""
                            }`}
                        onPress={() =>
                            setTab("received")
                        }
                    >
                        <Text
                            className={
                                tab === "received"
                                    ? "font-semibold text-primary-foreground"
                                    : ""
                            }
                        >
                            Received (
                            {receivedRequests.length})
                        </Text>
                    </Pressable>

                    <Pressable
                        className={`flex-1 h-12 items-center justify-center ${tab === "sent"
                                ? "bg-primary"
                                : ""
                            }`}
                        onPress={() =>
                            setTab("sent")
                        }
                    >
                        <Text
                            className={
                                tab === "sent"
                                    ? "font-semibold text-primary-foreground"
                                    : ""
                            }
                        >
                            Sent ({sentRequests.length})
                        </Text>
                    </Pressable>
                </HStack>

                <VStack gap="md">
                    {requests.map((request) => (
                        <ChatRequestCard
                            key={request.id}
                            request={request}
                            received={
                                tab === "received"
                            }
                            onAccept={onAccept}
                            onDecline={onDecline}
                            onCancel={onCancel}
                        />
                    ))}
                </VStack>
            </VStack>
        </AppScreen>
    );
}