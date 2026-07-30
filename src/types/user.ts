import { Timestamp } from "@react-native-firebase/firestore";
import {
  Gender,
  Interest,
  LookingFor,
  Occupation,
} from "../constants/data";

export type AccountStatus = "active" | "blocked";

export interface User {
  id: string;

  displayName: string;
  age: number;
  bio: string;

  interests: Interest[];
  lookingFor: LookingFor[];

  gender: Gender;
  occupation: Occupation;

  profilePictureUrl: string;

  email: string;
  phoneNumber?: string;

  online: boolean;
  accountStatus: AccountStatus;

  emailVerified: boolean;
  profileCompleted: boolean;

  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}