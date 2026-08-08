import { getAuth } from "@react-native-firebase/auth";
import { useMemo, useState } from "react";
import { View } from "react-native";

import ChatRequestCard from "../components/chat/ChatRequestCard";
import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { chatRequestRepository } from "../repository";
import { useChatRequestStore } from "../store/chatRequest";
import { ChatRequest } from "../types/db";

export default function RequestsScreen() {
  const uid = getAuth().currentUser!.uid;

  const [tab, setTab] = useState<"received" | "sent">("received");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const allRequests = useChatRequestStore((state) => state.requests);

  const receivedRequests = useMemo(
    () =>
      allRequests.filter(
        (request) =>
          request.receiverId === uid && request.status === "pending",
      ),
    [allRequests, uid],
  );

  const sentRequests = useMemo(
    () =>
      allRequests.filter(
        (request) =>
          request.senderId === uid && request.status === "pending",
      ),
    [allRequests, uid],
  );

  const isReceived = tab === "received";

  const requests = isReceived ? receivedRequests : sentRequests;

  async function onAccept(request: ChatRequest) {
    try {
      setActionLoadingId(request.id);
      await chatRequestRepository.acceptChatRequest(request);
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function onDecline(request: ChatRequest) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository.updateChatRequest(request.id, {
        status: "declined",
      });
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function onCancel(request: ChatRequest) {
    try {
      setActionLoadingId(request.id);
      await chatRequestRepository.deleteChatRequest(request.id);
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <AppScreen>
      <VStack gap="lg" className="flex-1">
        {/* Header */}
        <HStack align="center" justify="between">
          <VStack gap="none">
            <Text className="text-[28px] font-bold tracking-[-0.8px] text-foreground">
              Requests
            </Text>

            <Text className="mt-0.5 text-[13px] font-medium text-muted-foreground">
              {isReceived
                ? receivedRequests.length > 0
                  ? `${receivedRequests.length} waiting for you`
                  : "No new requests"
                : sentRequests.length > 0
                  ? `${sentRequests.length} pending`
                  : "No sent requests"}
            </Text>
          </VStack>
        
        </HStack>

        {/* Minimal segmented control */}
        <View className="rounded-full bg-muted/70 p-1">
          <HStack gap="none">
            <Pressable
              onPress={() => setTab("received")}
              className={`h-10 flex-1 items-center justify-center rounded-full ${
                isReceived ? "bg-background" : ""
              }`}
            >
              <HStack align="center" gap="xs">
                <Text
                  className={`text-[13px] ${
                    isReceived
                      ? "font-semibold text-foreground"
                      : "font-medium text-muted-foreground"
                  }`}
                >
                  Received
                </Text>

                <View
                  className={`min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 ${
                    isReceived ? "bg-primary/10" : ""
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      isReceived
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {receivedRequests.length}
                  </Text>
                </View>
              </HStack>
            </Pressable>

            <Pressable
              onPress={() => setTab("sent")}
              className={`h-10 flex-1 items-center justify-center rounded-full ${
                !isReceived ? "bg-background" : ""
              }`}
            >
              <HStack align="center" gap="xs">
                <Text
                  className={`text-[13px] ${
                    !isReceived
                      ? "font-semibold text-foreground"
                      : "font-medium text-muted-foreground"
                  }`}
                >
                  Sent
                </Text>

                <View
                  className={`min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 ${
                    !isReceived ? "bg-primary/10" : ""
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      !isReceived
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {sentRequests.length}
                  </Text>
                </View>
              </HStack>
            </Pressable>
          </HStack>
        </View>

        {/* Request list */}
        {requests.length > 0 ? (
          <VStack gap="none" className="flex-1">
            {requests.map((request) => (
              <ChatRequestCard
                key={request.id}
                request={request}
                received={isReceived}
                onAccept={onAccept}
                onDecline={onDecline}
                onCancel={onCancel}
              />
            ))}
          </VStack>
        ) : (
          /* Minimal empty state */
          <VStack
            gap="sm"
            align="center"
            justify="center"
            className="flex-1 px-8 pb-20"
          >
            <View className="mb-2 h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Text className="text-lg text-muted-foreground">
                {isReceived ? "✦" : "↗"}
              </Text>
            </View>

            <Text className="text-[17px] font-semibold tracking-[-0.25px] text-foreground">
              {isReceived ? "You're all caught up" : "No requests yet"}
            </Text>

            <Text className="max-w-[260px] text-center text-[13px] leading-[19px] text-muted-foreground">
              {isReceived
                ? "New connection requests will appear here."
                : "Requests you send will appear here."}
            </Text>
          </VStack>
        )}
      </VStack>
    </AppScreen>
  );
}