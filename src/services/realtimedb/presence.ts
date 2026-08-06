import { UserPresence } from "@/src/types/realtimedb";
import {
    getDatabase,
    onDisconnect,
    onValue,
    ref,
    serverTimestamp,
    set
} from "@react-native-firebase/database";

const db = getDatabase();

const STATUS_COLLECTION = "status";

export async function setupPresence(userId: string) {
    const statusRef = ref(db, `${STATUS_COLLECTION}/${userId}`);
    const connectedRef = ref(db, ".info/connected");

    onValue(connectedRef, async (snapshot) => {
        if (!snapshot.val()) {
            return;
        }

        await onDisconnect(statusRef).set({
            online: false,
            lastSeen: serverTimestamp(),
        });

        await set(statusRef, {
            online: true,
            lastSeen: serverTimestamp(),
        });
    });
}

export async function markUserOnline(userId: string) {
    await set(ref(db, `${STATUS_COLLECTION}/${userId}`), {
        online: true,
        lastSeen: serverTimestamp(),
    });
}

export async function markUserOffline(userId: string) {
    await set(ref(db, `${STATUS_COLLECTION}/${userId}`), {
        online: false,
        lastSeen: serverTimestamp(),
    });
}

export function subscribeToPresence(
    userId: string,
    callback: (presence: UserPresence) => void
) {
    const statusRef = ref(db, `${STATUS_COLLECTION}/${userId}`);

    const unsubscribe = onValue(statusRef, (snapshot) => {
        callback(
            snapshot.val() ?? {
                online: false,
                lastSeen: 0,
            }
        );
    });

    return unsubscribe;
}