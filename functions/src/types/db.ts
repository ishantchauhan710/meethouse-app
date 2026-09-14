import { FieldValue } from "firebase-admin/firestore";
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
    profilePictureUrls: string[];

    email: string;
    phoneNumber?: string;
    fcmToken?: string;

    accountStatus: AccountStatus;
    emailVerified: boolean;
    accountVerified: boolean;
    profileCompleted: boolean;

    religiousBelief?: ReligiousBelief;
    zodiac?: ZodiacSign;
    languages?: string[];
    vibes?: string[];

    meetupFrequency?: string;

    blockedUserIds?: string[];
    archivedChatIds?: string[];

    // Discovery
    useCustomLocation?: boolean;
    customLocationCountryCode?: string;
    customLocationStateCode?: string;
    customLocationCity?: string;
    customLocationLatitude?: number;
    customLocationLongitude?: number;
    discoveryRadius?: number;

    // Privacy
    ghostMode?: boolean;
    anonymousBrowseMode?: boolean;

    // Others
    isBot?: boolean;

    createdAt?: FieldValue;
    updatedAt?: FieldValue;
}

export type UserLocation = {
    id: string;
    userId: string;
    latitude: number;
    longitude: number;
    geohash: string;
    createdAt?: FieldValue;
    updatedAt?: FieldValue;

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


export type ReligiousBelief =
    | "hindu"
    | "muslim"
    | "christian"
    | "sikh"
    | "buddhist"
    | "jain"
    | "jewish"
    | "agnostic"
    | "atheist"
    | "spiritual"
    | "other"
    | "prefer_not_to_say";

export type ZodiacSign =
    | "aries"
    | "taurus"
    | "gemini"
    | "cancer"
    | "leo"
    | "virgo"
    | "libra"
    | "scorpio"
    | "sagittarius"
    | "capricorn"
    | "aquarius"
    | "pisces";