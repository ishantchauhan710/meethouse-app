
import { useState } from "react";
import AppScreen from "../components/ui/AppScreen";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useAuthStore } from "../store/auth";


export default function RequestsScreen() {
    const authUser = useAuthStore((state) => state.authUser)
    // const [requests, setRequests] = useState<Chat[]>([]);

    const [tab, setTab] = useState<"received" | "sent">("received");

    const requests =
        tab === "received"
            ? SAMPLE_RECEIVED_REQUESTS
            : SAMPLE_SENT_REQUESTS;

    return (
        <AppScreen
            searchable
            scrollable={false}
        >
            <VStack gap="lg">

                <Text className="text-4xl font-bold">
                    Requests
                </Text>

                <HStack className="rounded-lg border border-border overflow-hidden">

                    <Pressable
                        className={`flex-1 h-12 items-center justify-center ${tab === "received" && "bg-primary"
                            }`}
                        onPress={() => setTab("received")}
                    >
                        <Text
                            className={
                                tab === "received"
                                    ? "text-primary-foreground font-semibold"
                                    : ""
                            }
                        >
                            Received ({SAMPLE_RECEIVED_REQUESTS.length})
                        </Text>
                    </Pressable>

                    <Pressable
                        className={`flex-1 h-12 items-center justify-center ${tab === "sent" && "bg-primary"
                            }`}
                        onPress={() => setTab("sent")}
                    >
                        <Text
                            className={
                                tab === "sent"
                                    ? "text-primary-foreground font-semibold"
                                    : ""
                            }
                        >
                            Sent ({SAMPLE_SENT_REQUESTS.length})
                        </Text>
                    </Pressable>

                </HStack>

                <VStack gap="md">

                    {requests.map((request) => (
                        <ChatRequestCard
                            key={request.id}
                            request={request}
                            received={tab === "received"}
                        />
                    ))}

                </VStack>

            </VStack>
        </AppScreen>
    );
}

import { ChatRequest } from "@/src/types/db";
import ChatRequestCard from "../components/chat/ChatRequestCard";
import Pressable from "../components/ui/Pressable";

export const SAMPLE_RECEIVED_REQUESTS: ChatRequest[] = [
    {
        id: "1",
        senderId: "1",
        receiverId: "me",
        status: "pending",
        message: "Hi Ishant, I'd like to talk.",
        sender: {
            id: "1",
            uid: "1",
            displayName: "Priya Sharma",
            age: 24,
            bio: "",
            interests: [],
            lookingFor: [],
            gender: "Female",
            occupation: "Student",
            profilePictureUrl:
                "https://i.pravatar.cc/300?img=47",
            email: "",
            online: true,
            accountStatus: "active",
            emailVerified: true,
            profileCompleted: true,
        },
    },
    {
        id: "2",
        senderId: "2",
        receiverId: "me",
        status: "pending",
        message: "Your profile seems interesting.",
        sender: {
            id: "2",
            uid: "2",
            displayName: "Aman Verma",
            age: 27,
            bio: "",
            interests: [],
            lookingFor: [],
            gender: "Male",
            occupation: "Engineer",
            profilePictureUrl:
                "https://i.pravatar.cc/300?img=13",
            email: "",
            online: false,
            accountStatus: "active",
            emailVerified: true,
            profileCompleted: true,
        },
    },
];

export const SAMPLE_SENT_REQUESTS: ChatRequest[] = [
    {
        id: "3",
        senderId: "me",
        receiverId: "3",
        status: "pending",
        message: "Hi Sarah, I'd like to talk.",
        receiver: {
            id: "3",
            uid: "3",
            displayName: "Sarah Khan",
            age: 25,
            bio: "",
            interests: [],
            lookingFor: [],
            gender: "Female",
            occupation: "Student",
            profilePictureUrl:
                "https://i.pravatar.cc/300?img=32",
            email: "",
            online: true,
            accountStatus: "active",
            emailVerified: true,
            profileCompleted: true,
        },
    },
];