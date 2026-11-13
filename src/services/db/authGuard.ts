import { getAuth } from "@react-native-firebase/auth";

import { AuthUser } from "../../types/db";

// Shared sign-in and ownership guards for services. Centralizing
// them keeps the error messages identical everywhere and keeps each
// service focused on its own data.

// Returns the signed-in user, or throws if nobody is signed in.
export function requireSignedInUser(): AuthUser {
    const currentUser = getAuth().currentUser;

    if (!currentUser) {
        throw new Error("User is not authenticated.");
    }

    return currentUser;
}

// Throws unless the signed-in user owns `userId`. Returns the uid
// so callers that need it do not read auth state a second time.
export function requireOwner(userId: string): string {
    const uid = requireSignedInUser().uid;

    if (uid !== userId) {
        throw new Error("Unauthorized.");
    }

    return uid;
}

// True only when the signed-in user is `userId`. Never throws, so
// read guards can fail silently (empty list) instead of erroring.
export function isCurrentUser(userId: string): boolean {
    return getAuth().currentUser?.uid === userId;
}
