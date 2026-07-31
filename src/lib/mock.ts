import { UserLocation } from "../types/location";
import { NearbyUser } from "../types/nearby";
import { UserPresence } from "../types/presence";
import { User } from "../types/user";

export const MOCK_USERS: User[] = [
    {
        id: "1",
        displayName: "Aarav Sharma",
        age: 24,
        bio: "Love coffee, long walks, and meaningful conversations.",
        interests: ["Coffee", "Travel", "Music"] as any,
        lookingFor: ["Friends"] as any,
        gender: "male" as any,
        occupation: "Software Engineer" as any,
        profilePictureUrl: "https://i.pravatar.cc/300?img=11",
        email: "aarav@example.com",
        online: true,
        accountStatus: "active" as any,
        emailVerified: true,
        profileCompleted: true,
    },
    {
        id: "2",
        displayName: "Ananya Gupta",
        age: 22,
        bio: "Always up for exploring new cafés and meeting new people.",
        interests: ["Photography", "Food", "Movies"] as any,
        lookingFor: ["Dating"] as any,
        gender: "female" as any,
        occupation: "Student" as any,
        profilePictureUrl: "https://i.pravatar.cc/300?img=32",
        email: "ananya@example.com",
        online: true,
        accountStatus: "active" as any,
        emailVerified: true,
        profileCompleted: true,
    },
    {
        id: "3",
        displayName: "Rohan Verma",
        age: 26,
        bio: "Fitness enthusiast and weekend biker.",
        interests: ["Gym", "Cycling", "Hiking"] as any,
        lookingFor: ["Networking"] as any,
        gender: "male" as any,
        occupation: "Designer" as any,
        profilePictureUrl: "https://i.pravatar.cc/300?img=15",
        email: "rohan@example.com",
        online: false,
        accountStatus: "active" as any,
        emailVerified: true,
        profileCompleted: true,
    },
];

export const MOCK_USER_PRESENCE: UserPresence[] = [
    {
        userId: "1",
        latitude: 28.6139,
        longitude: 77.2090,
        geohash: "",
    },
    {
        userId: "2",
        latitude: 28.6143,
        longitude: 77.2096,
        geohash: "",
    },
    {
        userId: "3",
        latitude: 28.6132,
        longitude: 77.2084,
        geohash: "",
    },
];

export const DEFAULT_LOCATION: UserLocation = {
    latitude: 28.6139,
    longitude: 77.209,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
}


export function getMockNearbyUsers(): NearbyUser[] {
    return MOCK_USER_PRESENCE.map((presence) => ({
        presence,
        user: MOCK_USERS.find(
            (user) => user.id === presence.userId
        )!,
    }));
}