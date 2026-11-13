import type { User as RNUser } from "@react-native-firebase/auth";
import { Timestamp } from "@react-native-firebase/firestore";
import { ReligiousBelief } from "../components/sheets/ReligiousBeliefs";
import { ZodiacSign } from "../components/sheets/ZodiacPickerBottomSheet";
import { AccountStatus, Gender, Interest, LookingFor, Occupation } from "./app";

// Firebase Auth User
export type AuthUser = RNUser;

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
    meetupPlaces?: string[];

    blockedUserIds?: string[];
    archivedChatIds?: string[];

    // Discovery
    useCustomLocation?: boolean;
    customLocationCountryCode?: string;
    customLocationCountry?: string;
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

    // Ratings
    criteria1Rating: number;
    criteria2Rating: number;
    criteria3Rating: number;
    criteria4Rating: number;
    criteria5Rating: number;
    criteria6Rating: number;
    criteria7Rating: number;
    criteria8Rating: number;
    criteria9Rating: number;
    criteria10Rating: number;
    rating: number;
    ratingsReceived: number;

    // Premium
    hasPremium: boolean;
    premiumActivatedOn?: Timestamp;
    premiumExpiresOn?: Timestamp | null;

    rewardCount: number;
    lastRewardClaimedOn?: Timestamp;

    referralId?: string;

    // Free limited features
    maxRequestsPerDay: number;
    requestsSentCount: number;
    resetLimitsOn?: Timestamp;

    createdAt?: Timestamp;
    updatedAt?: Timestamp;
}

// Private profile fields, stored in `userPrivate/{uid}` and readable
// only by the owner. Never written to the public user document.
export interface UserPrivate {
    email?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    fcmToken?: string;
}

export type UserLocation = {
    id: string;
    userId: string;
    latitude: number;
    longitude: number;
    geohash: string;
    // False while the user is in ghost mode: hidden from discovery.
    visible?: boolean;
    createdAt?: Timestamp;
    updatedAt?: Timestamp;

    // Local only (populated after joining with users collection)
    user?: User;
    distance?: string; // Local only; Distance from current location in meters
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

    createdAt?: Timestamp;
    updatedAt?: Timestamp;

    // Local only
    sender?: User;
    receiver?: User;
}

export interface Chat {
    id: string;

    members: string[];

    lastMessage: string;
    lastMessageSenderId: string;
    lastMessageAt?: Timestamp;

    unreadCounts: Record<string, number>;

    createdAt?: Timestamp;
    updatedAt?: Timestamp;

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

    createdAt?: Timestamp;
    updatedAt?: Timestamp;

    type: 'message' | 'call'
}

export interface ProfileVisit {
    id: string;
    visitorId: string;
    profileOwnerId: string;
    lastVisitedAt: Timestamp;
    visitor?: User;
}

export interface ProfileRating {
    id: string;
    criteria1: number;
    criteria2: number;
    criteria3: number;
    criteria4: number;
    criteria5: number;
    criteria6: number;
    criteria7: number;
    criteria8: number;
    criteria9: number;
    criteria10: number;
    givenBy: string;
    givenTo: string;
    createdAt?: Timestamp;
    updatedAt?: Timestamp;
}

export type RewardType = "daily_login" | "referral"

export interface Reward {
    id: string;
    userId: string;
    type: RewardType;
    title: string;
    description: string;
    points: number;
    createdAt?: Timestamp;
}

export type CouponType = "reward" | "custom";
export type CouponStatus = "active" | "used" | "expired" | "disabled";

export interface Coupon {
    id: string;
    code: string;
    type: CouponType;
    userId?: string;
    status: CouponStatus;
    expiresAt?: Timestamp;
    createdAt?: Timestamp;
    usedAt?: Timestamp;
}

export interface Purchase {
    id: string;
    userId: string;

    productId: string;
    transactionId: string;

    platform: "ios" | "android";

    purchasedOn: Timestamp;
    expiresOn: Timestamp | null;

    status: "active" | "expired" | "cancelled" | "refunded";

    createdAt: Timestamp;
    updatedAt: Timestamp;
};