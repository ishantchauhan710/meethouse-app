import { getApp } from "@react-native-firebase/app";
import { getFunctions } from "@react-native-firebase/functions";

// Single Cloud Functions client for the app, pinned to the
// asia-south2 region where every callable is deployed. Services
// share this instance instead of each building their own.
export const cloudFunctions = getFunctions(getApp(), "asia-south2");
