import {
    getInitialNotification,
    getMessaging,
    onMessage,
    onNotificationOpenedApp,
} from "@react-native-firebase/messaging";
import { router } from "expo-router";

const messaging = getMessaging();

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
                const chatId =
                    remoteMessage.data?.chatId;

                if (!chatId) return;

                router.push(`/messages/${chatId}`);
            }
        );

    getInitialNotification(messaging).then(
        remoteMessage => {
            const chatId =
                remoteMessage?.data?.chatId;

            if (!chatId) return;


            router.push(`/messages/${chatId}`);
        }
    );

    return () => {
        unsubscribeForeground();
        unsubscribeOpened();
    };
}