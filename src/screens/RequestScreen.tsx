import { getAuth } from "@react-native-firebase/auth";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import ChatRequestCard from "../components/chat/ChatRequestCard";
import ProfileViewCard from "../components/chat/ProfileViewCard";
import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import {
  chatRequestRepository,
  profileVisitRepository,
  userRepository,
} from "../repository";

import { useChatRequestStore } from "../store/chatRequest";
import {
  ChatRequest,
  ProfileVisit,
  User,
} from "../types/db";

export default function RequestsScreen() {
  const uid = getAuth().currentUser!.uid;

  const [tab, setTab] = useState<
    "received" | "sent" | "views"
  >("received");

  const [profileVisits, setProfileVisits] =
    useState<ProfileVisit[]>([]);

  const [viewers, setViewers] = useState<
    Map<string, User>
  >(new Map());

  const [profileVisitsLoading, setProfileVisitsLoading] =
    useState(false);

  const [actionLoadingId, setActionLoadingId] =
    useState<string | null>(null);

  const allRequests =
    useChatRequestStore(
      (state) => state.requests,
    );

  const receivedRequests = useMemo(
    () =>
      allRequests.filter(
        (request) =>
          request.receiverId === uid &&
          request.status === "pending",
      ),
    [allRequests, uid],
  );

  const sentRequests = useMemo(
    () =>
      allRequests.filter(
        (request) =>
          request.senderId === uid &&
          request.status === "pending",
      ),
    [allRequests, uid],
  );

  const isReceived = tab === "received";
  const isSent = tab === "sent";
  const isViews = tab === "views";

  const requests = isReceived
    ? receivedRequests
    : sentRequests;

  useEffect(() => {
    if (!isViews) {
      return;
    }

    let mounted = true;

    async function fetchProfileViews() {
      try {
        setProfileVisitsLoading(true);

        const visits =
          await profileVisitRepository.getProfileVisitsReceived(
            uid,
          );

        if (!mounted) {
          return;
        }

        setProfileVisits(visits);

        const visitorIds = visits.map(
          (visit) => visit.visitorId,
        );

        if (visitorIds.length === 0) {
          setViewers(new Map());
          return;
        }

        const users =
          await userRepository.getUsersByIds(
            visitorIds,
          );

        if (mounted) {
          setViewers(users);
        }
      } catch (error) {
        console.error(
          "Failed to fetch profile views:",
          error,
        );

        if (mounted) {
          setProfileVisits([]);
          setViewers(new Map());
        }
      } finally {
        if (mounted) {
          setProfileVisitsLoading(false);
        }
      }
    }

    fetchProfileViews();

    return () => {
      mounted = false;
    };
  }, [isViews, uid]);

  async function onAccept(
    request: ChatRequest,
  ) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository.acceptChatRequest(
        request,
      );
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function onDecline(
    request: ChatRequest,
  ) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository.updateChatRequest(
        request.id,
        {
          status: "declined",
        },
      );
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function onCancel(
    request: ChatRequest,
  ) {
    try {
      setActionLoadingId(request.id);

      await chatRequestRepository.deleteChatRequest(
        request.id,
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
                setTab("received")
              }
              className="pb-2"
            >
              <Text
                className={`text-base ${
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

            {/* Sent */}

            <Pressable
              onPress={() =>
                setTab("sent")
              }
              className="pb-2"
            >
              <Text
                className={`text-base ${
                  isSent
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
              <Text
                className={`text-base ${
                  isViews
                    ? "font-semibold text-foreground"
                    : "font-medium text-muted-foreground"
                }`}
              >
                Views
              </Text>

              {isViews && (
                <View className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-foreground" />
              )}
            </Pressable>
          </HStack>

          <View className="mt-1 h-px bg-border/40" />
        </View>

        {/* Views */}

        {isViews ? (
          profileVisitsLoading ? (
            <VStack
              align="center"
              justify="center"
              className="flex-1"
            >
              <Text className="text-sm text-muted-foreground">
                Loading views...
              </Text>
            </VStack>
          ) : profileVisits.length > 0 ? (
            <VStack
              gap="none"
              className="flex-1"
            >
              {profileVisits.map(
                (visit) => {
                  const viewer =
                    viewers.get(
                      visit.visitorId,
                    );

                  if (!viewer) {
                    return null;
                  }

                  return (
                    <ProfileViewCard
                      key={visit.id}
                      visit={visit}
                      user={viewer}
                    />
                  );
                },
              )}
            </VStack>
          ) : (
            <VStack
              align="center"
              justify="center"
              className="flex-1 px-10 pb-20"
            >
              <Text className="text-center text-[16px] font-medium text-foreground">
                No profile views yet
              </Text>

              <Text className="mt-2 max-w-[250px] text-center text-sm text-muted-foreground">
                When someone views your
                profile, they'll appear here.
              </Text>
            </VStack>
          )
        ) : requests.length > 0 ? (
          /* Requests */

          <VStack
            gap="none"
            className="flex-1"
          >
            {requests.map(
              (request, index) => (
                <View key={request.id}>
                  <ChatRequestCard
                    request={request}
                    received={isReceived}
                    onAccept={onAccept}
                    onDecline={onDecline}
                    onCancel={onCancel}
                  />

                  {index <
                    requests.length - 1 && (
                    <View className="mx-1 h-px bg-border/40" />
                  )}
                </View>
              ),
            )}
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

            <Text className="mt-2 max-w-[250px] text-center text-sm text-muted-foreground">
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