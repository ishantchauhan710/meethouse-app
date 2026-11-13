// Private profile fields (email, phone, date of birth, FCM token).
// They live in `userPrivate/{uid}`, readable and writable only by
// the owner, and must never be written to the public user document.
import {
    deleteField,
    doc,
    getDoc,
    getFirestore,
    serverTimestamp,
    setDoc,
} from "@react-native-firebase/firestore";

import { UserPrivate } from "../../types/db";
import { isCurrentUser, requireOwner } from "./authGuard";

const db = getFirestore();

export const USER_PRIVATE_COLLECTION = "userPrivate";

// Reads the caller's own private fields. Returns null when no
// private document exists yet.
export async function getUserPrivate(
    userId: string,
): Promise<UserPrivate | null> {
    requireOwner(userId);

    const snapshot = await getDoc(
        doc(db, USER_PRIVATE_COLLECTION, userId),
    );

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.data() as UserPrivate;
}

// Merges private fields into the caller's own private document.
export async function updateUserPrivate(
    userId: string,
    data: Partial<UserPrivate>,
): Promise<void> {
    requireOwner(userId);

    await setDoc(
        doc(db, USER_PRIVATE_COLLECTION, userId),
        {
            ...data,
            updatedAt: serverTimestamp(),
        },
        { merge: true },
    );
}

// Deletes the stored push token on sign-out. Silently does
// nothing when the caller does not own the document, so sign-out
// cleanup can never throw.
export async function removeFcmToken(
    userId: string,
): Promise<void> {
    if (!isCurrentUser(userId)) {
        return;
    }

    await setDoc(
        doc(db, USER_PRIVATE_COLLECTION, userId),
        {
            fcmToken: deleteField(),
            updatedAt: serverTimestamp(),
        },
        { merge: true },
    );
}
