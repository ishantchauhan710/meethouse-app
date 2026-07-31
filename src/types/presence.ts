import { Timestamp } from "@react-native-firebase/firestore";

export interface UserPresence {
  userId: string;

  latitude: number;
  longitude: number;
  geohash: string;

  updatedAt?: Timestamp;
}