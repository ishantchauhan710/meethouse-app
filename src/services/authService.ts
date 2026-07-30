import {
    signOut as firebaseSignOut,
    getAuth,
    GoogleAuthProvider,
    signInWithCredential,
} from "@react-native-firebase/auth";
import {
    GoogleSignin,
    isSuccessResponse,
} from "@react-native-google-signin/google-signin";

export async function signInWithGoogle() {
    await GoogleSignin.hasPlayServices();

    const response = await GoogleSignin.signIn();

    if (!isSuccessResponse(response)) {
        throw new Error("Google Sign-In cancelled");
    }

    const idToken = response.data.idToken;

    if (!idToken) {
        throw new Error("No ID token returned.");
    }

    const credential = GoogleAuthProvider.credential(idToken);

    return signInWithCredential(getAuth(), credential);
}

export async function signOut() {
    await GoogleSignin.signOut();
    await firebaseSignOut(getAuth());
}