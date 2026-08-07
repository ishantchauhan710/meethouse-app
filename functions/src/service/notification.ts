import { getMessaging } from "firebase-admin/messaging";

type Notification = {
    token: string;
    title: string;
    body: string;
    imageUrl?: string;
    data?: Record<string, string>;
};

export async function sendNotification({
    token,
    title,
    body,
    imageUrl,
    data = {},
}: Notification) {
    return getMessaging().send({
        token,

        notification: {
            title,
            body,
            ...(imageUrl
                ? {
                    imageUrl,
                }
                : {}),
        },

        data,

        android: {
            priority: "high",
            notification: {
                channelId: "messages",
                sound: "default",
                imageUrl,
                priority: "high",
                defaultSound: true,
                defaultVibrateTimings: true,
            },
        },

        apns: {
            headers: {
                "apns-priority": "10",
            },
            payload: {
                aps: {
                    sound: "default",
                    badge: 1,
                },
            },
            fcmOptions: imageUrl
                ? {
                    imageUrl,
                }
                : undefined,
        },

        webpush: {
            notification: {
                icon: imageUrl,
                image: imageUrl,
            },
        },
    });
}