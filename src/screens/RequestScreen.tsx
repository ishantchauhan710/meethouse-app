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
      <VStack className="flex-1">
        {/* Header */}
        <View>
          <Text className="text-4xl font-bold text-foreground">
            Requests
          </Text>
        </View>

        {/* Minimal tabs */}
        <View>
          <HStack gap="lg">
            <Pressable
              onPress={() => setTab("received")}
              className="pb-2"
            >
              <Text
                className={`text-[15px] ${
                  isReceived
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground"
                }`}
              >
                Received
              </Text>

              {isReceived && (
                <View className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </Pressable>

            <Pressable
              onPress={() => setTab("sent")}
              className="pb-2"
            >
              <Text
                className={`text-[15px] ${
                  !isReceived
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground"
                }`}
              >
                Sent
              </Text>

              {!isReceived && (
                <View className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </Pressable>
          </HStack>

          <View className="mt-1 h-px bg-border/40" />
        </View>

        {/* Requests */}
        {requests.length > 0 ? (
          <VStack gap="none" className="flex-1">
            {requests.map((request, index) => (
              <View key={request.id}>
                <ChatRequestCard
                  request={request}
                  received={isReceived}
                  onAccept={onAccept}
                  onDecline={onDecline}
                  onCancel={onCancel}
                />

                {index < requests.length - 1 && (
                  <View className="mx-1 h-px bg-border/40" />
                )}
              </View>
            ))}
          </VStack>
        ) : (
          <VStack
            align="center"
            justify="center"
            className="flex-1 px-10 pb-20"
          >
            <Text className="text-center text-[16px] font-medium text-foreground">
              {isReceived
                ? "You're all caught up"
                : "Nothing here yet"}
            </Text>

            <Text className="mt-2 max-w-[250px] text-center text-[13px] leading-[19px] text-muted-foreground">
              {isReceived
                ? "New connection requests will appear here."
                : "People you connect with will appear here."}
            </Text>
          </VStack>
        )}
      </VStack>
    </AppScreen>
  );
}
