import {
    getMessaging,
    getToken,
    onTokenRefresh,
} from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";

const messaging = getMessaging();

/**
 * Request notification permission and return the FCM token.
 */
export async function registerForPushNotifications() {
    try {
        const permissions =
            await Notifications.getPermissionsAsync();

        let status = permissions.status;

        if (status !== "granted") {
            const response =
                await Notifications.requestPermissionsAsync();

            status = response.status;
        }

        console.log(
            "Notification permission:",
            status
        );

        if (status !== "granted") {
            console.log(
                "Notification permission denied"
            );
            return null;
        }

        const token = await getToken(messaging);

        console.log("FCM Token:", token);

        return token;
    } catch (error) {
        console.error(
            "Failed to register for push notifications:",
            error
        );

        return null;
    }
}

/**
 * Listen for FCM token refresh.
 */
export function listenForTokenRefresh(
    callback: (token: string) => void
) {
    return onTokenRefresh(
        messaging,
        token => {
            console.log(
                "FCM Token Refreshed:",
                token
            );

            callback(token);
        }
    );
}