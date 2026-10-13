import { useMemo, useState } from "react";
import { View } from "react-native";

import ChatRequestCard from "../components/chat/ChatRequestCard";
import ProfileViewCard from "../components/chat/ProfileViewCard";
import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { chatRequestRepository } from "../repository";

import { useChatRequestStore } from "../store/chatRequest";
import { useProfileVisitStore } from "../store/profileVisit";
import { useUserStore } from "../store/user";

import { Image } from "expo-image";
import { ChatRequest } from "../types/db";

export default function RequestsScreen() {

  const user = useUserStore(
    state => state.user
  );

  const uid = user?.id

  const allRequests =
    useChatRequestStore(
      state => state.requests
    );

  console.log(allRequests);

  const profileVisits =
    useProfileVisitStore(
      state => state.profileVisits
    );

  const [tab, setTab] = useState<
    "received" | "sent" | "views"
  >("received");

  const [actionLoadingId, setActionLoadingId] =
    useState<string | null>(null);

  const receivedRequests = useMemo(
    () =>
      allRequests.filter(
        request =>
          request.receiverId === uid &&
          request.status === "pending"
      ),
    [allRequests, uid]
  );

  const sentRequests = useMemo(
    () =>
      allRequests.filter(
        request =>
          request.senderId === uid &&
          request.status === "pending"
      ),
    [allRequests, uid]
  );

  const isReceived =
    tab === "received";

  const isSent =
    tab === "sent";

  const isViews =
    tab === "views";

  const requests = isReceived
    ? receivedRequests
    : sentRequests;

  async function onAccept(
    request: ChatRequest
  ) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository
        .acceptChatRequest(request);
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function onDecline(
    request: ChatRequest
  ) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository
        .updateChatRequest(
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

  async function onCancel(
    request: ChatRequest
  ) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository
        .deleteChatRequest(
          request.id
        );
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
          <Text className="text-2xl font-bold text-foreground">
            Requests
          </Text>
        </View>

        {/* Tabs */}

        <View>
          <HStack gap="lg">

            {/* Received */}

            <Pressable
              onPress={() =>
                setTab(
                  "received"
                )
              }
              className="pb-2"
            >
              <HStack 
                align="center"
                gap="xs">
                <Text
                  className={`text-base ${isReceived
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground"
                    }`}
                >
                  Received
                </Text>


                {receivedRequests.length > 0 && (
                  <View className="h-1.5 w-1.5 rounded-full bg-danger" />
                )}
              </HStack>

              {isReceived && (
                <View className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </Pressable>

            {/* Sent */}

            <Pressable
              onPress={() =>
                setTab("sent")
              }
              className="pb-2"
            >
              <Text
                className={`text-base ${isSent
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
                  }`}
              >
                Sent
              </Text>

              {isSent && (
                <View className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </Pressable>

            {/* Views */}

            <Pressable
              onPress={() =>
                setTab("views")
              }
              className="pb-2"
            >
              <HStack
                align="center"
                gap="xs"
              >
                <Text
                  className={`text-base ${isViews
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground"
                    }`}
                >
                  Views
                </Text>

                {profileVisits.length >
                  0 && (
                    <View className="h-1.5 w-1.5 rounded-full bg-danger" />
                  )}
              </HStack>

              {isViews && (
                <View className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </Pressable>
          </HStack>

          <View className="mt-1 h-px bg-border/40" />
        </View>

        {/* Profile Views */}

        {isViews ? (
          profileVisits.length >
            0 ? (
            <VStack
              gap="none"
              className="flex-1"
            >
              {profileVisits.map(
                visit => {
                  const viewer =
                    visit;

                  if (!viewer) {
                    return null;
                  }

                  return (
                    <ProfileViewCard
                      key={visit.id}
                      visit={visit}
                      user={visit.visitor!}
                      blurForFreeUser={user?.hasPremium === false}
                    />
                  );
                }
              )}
            </VStack>
          ) : (
            <VStack
              align="center"
              justify="center"
              className="flex-1 px-10 pb-20"
            >

              <Image
                source={require("@/assets/images/app/viewed_blank.png")}
                contentFit="contain"
                style={{
                  width: 220,
                  height: 220,
                }}
              />

              <Text className="text-center text-[16px] font-medium text-foreground -mt-12">
                No profile views yet
              </Text>

              <Text className="mt-2 max-w-[250px] text-center text-sm text-muted-foreground">
                When someone views
                your profile,
                they'll appear
                here.
              </Text>
            </VStack>
          )
        ) : requests.length >
          0 ? (
          /* Requests */

          <VStack
            gap="none"
            className="flex-1"
          >
            {requests.map(
              (
                request,
                index
              ) => (
                <View
                  key={
                    request.id
                  }
                >
                  <ChatRequestCard
                    request={
                      request
                    }
                    received={
                      isReceived
                    }
                    onAccept={
                      onAccept
                    }
                    onDecline={
                      onDecline
                    }
                    onCancel={
                      onCancel
                    }
                  />

                  {index <
                    requests.length -
                    1 && (
                      <View className="mx-1 h-px bg-border/40" />
                    )}
                </View>
              )
            )}
          </VStack>
        ) : (
          <VStack
            align="center"
            justify="center"
            className="flex-1 px-10 pb-20"
          >
            {/* <Image
              source={isReceived ? require("@/assets/images/app/requests_blank.png") : require("@/assets/images/app/sent_blank.png")}
              contentFit="contain"
              style={{
                width: 270,
                height: 270,
              }}
            /> */}
            {isReceived ? (<Image
              source={require("@/assets/images/app/requests_blank.png")}
              contentFit="contain"
              style={{
                width: 270,
                height: 270,
              }}
            />) : (<Image
              source={require("@/assets/images/app/sent_blank.png")}
              contentFit="contain"
              style={{
                width: 300,
                height: 300,
              }}
            />)}

            <Text className={isReceived ? "text-center text-[16px] font-medium text-foreground" : "text-center text-[16px] font-medium text-foreground -mt-14"}>
              {isReceived
                ? "You're all caught up"
                : "Nothing here yet"}
            </Text>

            <Text className="mt-2 max-w-[250px] text-center text-sm text-muted-foreground">
              {isReceived
                ? "New connection requests will appear here."
                : "People you send request will appear here."}
            </Text>
          </VStack>
        )}
      </VStack>
    </AppScreen>
  );
}