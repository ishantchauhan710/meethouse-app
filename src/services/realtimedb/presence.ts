import { UserPresence } from "@/src/types/realtimedb";
import {
    getDatabase,
    onDisconnect,
    onValue,
    ref,
    serverTimestamp,
    set,
} from "@react-native-firebase/database";

const db = getDatabase();

const STATUS_COLLECTION = "status";

export function setupPresence(userId: string) {
    const statusRef = ref(db, `${STATUS_COLLECTION}/${userId}`);
    const connectedRef = ref(db, ".info/connected");

    return onValue(connectedRef, async (snapshot) => {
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

export function subscribeToAllPresence(
    callback: (presence: Record<string, UserPresence>) => void
) {
    const statusRef = ref(db, STATUS_COLLECTION);

    return onValue(statusRef, (snapshot) => {
        callback(snapshot.val() ?? {});
    });
}