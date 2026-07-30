// src/services/authService.ts

import {
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithCredential,
    signOut
} from "@react-native-firebase/auth";
import {
    GoogleSignin,
    isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import { AuthUser } from "../types/auth";

export async function loginWithGoogle(): Promise<AuthUser> {
    await GoogleSignin.hasPlayServices();

    const response = await GoogleSignin.signIn();

    if (!isSuccessResponse(response)) {
        throw new Error("Google sign in cancelled.");
    }

    const credential = GoogleAuthProvider.credential(response.data.idToken);

    const result = await signInWithCredential(getAuth(), credential);

    return result.user;
}

export async function logout(): Promise<void> {
    await GoogleSignin.signOut();
    await signOut(getAuth());
}

export function subscribeToAuth(
    callback: (user: AuthUser | null) => void
): () => void {
    return onAuthStateChanged(getAuth(), callback);
}

export function getCurrentUser(): AuthUser | null {
    return getAuth().currentUser;
}