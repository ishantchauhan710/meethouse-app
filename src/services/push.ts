import { router } from "@/src/util/router";
import {
    getInitialNotification,
    getMessaging,
    onMessage,
    onNotificationOpenedApp,
} from "@react-native-firebase/messaging";

const messaging = getMessaging();

function handleNotification(
    data?: Record<string, string | object>
) {
    if (!data) return;

    const type =
        typeof data.type === "string"
            ? data.type
            : undefined;

    const chatId =
        typeof data.chatId === "string"
            ? data.chatId
            : undefined;

    switch (type) {
        case "chat":
            if (chatId) {
                router.push(`/messages/${chatId}`);
            }
            break;

        case "chat_request":
            router.push("/requests");
            break;

        case "chat_accepted":
            if (chatId) {
                router.push(`/messages/${chatId}`);
            }
            break;
    }
}

// App push notifications
export function initializePushNotifications() {
    const unsubscribeForeground = onMessage(
        messaging,
        async remoteMessage => {
            console.log(
                "Foreground notification",
                remoteMessage
            );

            // TODO:
            // Show a local notification or in-app banner.
        }
    );

    const unsubscribeOpened =
        onNotificationOpenedApp(
            messaging,
            remoteMessage => {
                handleNotification(remoteMessage.data);
            }
        );

    getInitialNotification(messaging).then(
        remoteMessage => {
            handleNotification(remoteMessage?.data);
        }
    );

    return () => {
        unsubscribeForeground();
        unsubscribeOpened();
    };
}