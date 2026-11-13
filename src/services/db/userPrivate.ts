import { getAuth } from "@react-native-firebase/auth";
import {
    deleteField,
    doc,
    getDoc,
    getFirestore,
    serverTimestamp,
    setDoc,
} from "@react-native-firebase/firestore";

import { UserPrivate } from "../../types/db";

const db = getFirestore();

export const USER_PRIVATE_COLLECTION = "userPrivate";

/**
 * Private profile fields live in `userPrivate/{uid}`, readable and
 * writable only by the owner. They must never be written to the public
 * user document.
 */
export async function getUserPrivate(
    userId: string,
): Promise<UserPrivate | null> {
    const uid = getAuth().currentUser?.uid;

    if (!uid || uid !== userId) {
        throw new Error("Unauthorized.");
    }

    const snapshot = await getDoc(
        doc(db, USER_PRIVATE_COLLECTION, userId),
    );

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.data() as UserPrivate;
}

export async function updateUserPrivate(
    userId: string,
    data: Partial<UserPrivate>,
): Promise<void> {
    const uid = getAuth().currentUser?.uid;

    if (!uid || uid !== userId) {
        throw new Error("Unauthorized.");
    }

    await setDoc(
        doc(db, USER_PRIVATE_COLLECTION, userId),
        {
            ...data,
            updatedAt: serverTimestamp(),
        },
        { merge: true },
    );
}

export async function removeFcmToken(
    userId: string,
): Promise<void> {
    const uid = getAuth().currentUser?.uid;

    if (!uid || uid !== userId) {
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
