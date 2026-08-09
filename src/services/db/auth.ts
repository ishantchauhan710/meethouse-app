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

import { AuthUser } from "../../types/db";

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