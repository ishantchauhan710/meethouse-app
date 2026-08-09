import { AccountStatus, Gender, Interest, LookingFor, Occupation } from "./app";

// Firestore User Document
export interface User {
    id: string;
    uid: string;
    displayName: string;
    age: number;
    dateOfBirth?: string;
    bio: string;
    interests: Interest[];
    lookingFor: LookingFor[];
    gender: Gender;
    occupation: Occupation;
    profilePictureUrl: string;
    email: string;
    phoneNumber?: string;
    fcmToken?: string;
    accountStatus: AccountStatus;
    emailVerified: boolean;
    profileCompleted: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export type UserLocation = {
    id: string;
    userId: string;
    latitude: number;
    longitude: number;
    geohash: string;
    createdAt?: string;
    updatedAt?: string;

    // Local only (populated after joining with users collection)
    user?: User;
};

export type ChatRequestStatus =
    | "pending"
    | "accepted"
    | "declined"
    | "cancelled";

export interface ChatRequest {
    id: string;

    senderId: string;
    receiverId: string;

    message: string;

    status: ChatRequestStatus;

    chatId?: string;

    createdAt?: string;
    updatedAt?: string;

    // Local only
    sender?: User;
    receiver?: User;
}

export interface Chat {
    id: string;

    members: string[];

    lastMessage: string;
    lastMessageSenderId: string;
    lastMessageAt?: string;

    unreadCounts: Record<string, number>;

    createdAt?: string;
    updatedAt?: string;

    typing?: {
        [userId: string]: boolean;
    }

    // Local only
    otherUser?: User;
}

export interface Message {
    id: string;

    senderId: string;

    text?: string;

    seenBy: string[];

    createdAt?: string;
    updatedAt?: string;
}