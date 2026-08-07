import { getMessaging } from "firebase-admin/messaging";

type Notification = {
    token: string;
    title: string;
    body: string;
    data?: Record<string, string>;
};

export async function sendNotification({
    token,
    title,
    body,
    data = {},
}: Notification) {
    return getMessaging().send({
        token,
        notification: {
            title,
            body,
        },
        data,
        android: {
            priority: "high",
        },
        apns: {
            payload: {
                aps: {
                    sound: "default",
                },
            },
        },
    });
}