import type { User as RNUser } from "@react-native-firebase/auth";
import { Timestamp } from "@react-native-firebase/firestore";
import { AccountStatus, Gender, Interest, LookingFor, Occupation } from "./app";

// Firebase Auth User
export type AuthUser = RNUser;

// Firestore User Document
export interface User {
    id: string;
    uid: string;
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

export type UserLocation = {
    id: string;
    userId: string;
    latitude: number;
    longitude: number;
    geohash: string;
    createdAt?: Timestamp;
    updatedAt?: Timestamp;

    // Local only (populated after joining with users collection)
    user?: User;
};

export type ChatState =
    | "request"
    | "active";

export interface Chat {
    id: string;

    members: string[];

    state: ChatState;

    // Who needs to accept the request
    requestReceiverId?: string;

    lastMessage: string;
    lastMessageSenderId: string;
    lastMessageAt?: Timestamp;

    unreadCounts: Record<string, number>;

    createdAt?: Timestamp;
    updatedAt?: Timestamp;
}

export type MessageType =
    | "text"
    | "image";

export interface Message {
    id: string;
    chatId: string;
    senderId: string;
    type: MessageType;
    text?: string;
    imageUrl?: string;
    seenBy: string[];
    createdAt?: Timestamp;
    updatedAt?: Timestamp;
}