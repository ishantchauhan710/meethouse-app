import { GoogleSignin } from "@react-native-google-signin/google-signin";

export function initializeFirebase() {
    GoogleSignin.configure({
        webClientId: "455260022925-dohce7q896qhpovrrmp5vm2gr69trnhv.apps.googleusercontent.com",
    });
}