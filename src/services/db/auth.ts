import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPhoneNumber,
  signOut,
  type ConfirmationResult,
} from "@react-native-firebase/auth";

import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";

import {
  deleteToken,
  getMessaging,
} from "@react-native-firebase/messaging";
import Purchases from "react-native-purchases";
import { AuthUser } from "../../types/db";
import { removeFcmToken } from "./userPrivate";

export async function loginWithGoogle(): Promise<AuthUser> {
  try {
    await GoogleSignin.hasPlayServices();

    const response = await GoogleSignin.signIn();

    if (!isSuccessResponse(response)) {
      throw new Error("Google sign in cancelled.");
    }

    const credential = GoogleAuthProvider.credential(
      response.data.idToken
    );

    const result = await signInWithCredential(
      getAuth(),
      credential
    );

    return result.user;
  } catch (error) {
    console.error("Google login error:", error);
    throw error;
  }
}

export async function loginWithPhone(
  phoneNumber: string
): Promise<ConfirmationResult> {
  const confirmation = await signInWithPhoneNumber(
    getAuth(),
    phoneNumber
  );

  return confirmation;
}

export async function confirmPhoneOtp(
  confirmation: ConfirmationResult,
  code: string
): Promise<AuthUser> {
  const result = await confirmation.confirm(code);

  if (!result?.user) {
    throw new Error("Phone verification failed.");
  }

  return result.user;
}

export async function logout(): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (uid) {
    // Best effort: forget the push token before signing out, so the
    // next user of this device never receives the previous user's
    // notifications. Token cleanup must not block sign-out.
    try {
      await removeFcmToken(uid);
    } catch {
      // Ignore: sign-out proceeds regardless.
    }

    try {
      await deleteToken(getMessaging());
    } catch {
      // Ignore: sign-out proceeds regardless.
    }

    try {
      await Purchases.logOut();
    } catch {
      // RevenueCat sign-out is best effort.
    }
  }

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