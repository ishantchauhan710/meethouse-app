import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { distanceBetween, geohashForLocation, geohashQueryBounds } from "geofire-common";

import { GENDER_OPTIONS, LOOKING_FOR_OPTIONS, MEETUP_FREQUENCY_OPTIONS, OCCUPATION_OPTIONS, RELIGIOUS_BELIEF_OPTIONS, VIBE_OPTIONS, ZODIAC_OPTIONS } from "../constants/data";
import { USERS } from "../constants/users";
import { auth, db } from "../firebase";
import { User, UserLocation } from "../types/db";

// Seeds demo users near the given location when too few real users
// are nearby. Runs server-side only: bot accounts get random
// per-account passwords, and their coordinates are rounded like
// every other stored location.
export async function handleBotCreation(
    latitude: number,
    longitude: number,
    radiusInM: number,
) {
    console.log("--------------------------------");
    console.log("handleBotCreation triggered");
    console.log("Radius:", radiusInM);
    console.log("--------------------------------");

    const shouldCreate = await shouldCreateBots(
        latitude,
        longitude,
        radiusInM,
    );

    if (!shouldCreate) {
        console.log("No bots needed");
        return;
    }

    // Number of bots = radius in kilometers eg 25Km = 25 bots with random coords within that radius
    const botsNeeded = 3; //Math.ceil(radiusInM / 1000);
    console.log("Bots needed:", botsNeeded);

    // Get global bot index from DB
    let lastBotIndex = 0;
    const ref = db.collection("bot_config").doc("global");
    const snap = await ref.get();
    if (!snap.exists) {
        // Create global bot index
        await ref.set({ lastBotCreationIndex: botsNeeded });
    } else {
        const data = snap.data();

        if (typeof data?.lastBotCreationIndex === "number") {
            lastBotIndex = data.lastBotCreationIndex;
        }

        // Increment global bot index by bots needed
        await ref.update({
            lastBotCreationIndex:
                FieldValue.increment(botsNeeded),
        });

        console.log("Starting bot index:", lastBotIndex);
        console.log("Incremented global bot index by:", botsNeeded);
    }

    // Get bot profiles from JSON
    const botData = USERS.slice(lastBotIndex, lastBotIndex + botsNeeded);

    console.log("Bot profiles selected:", botData.length);

    if (botData.length === 0) {
        console.log("No more bot profiles available.");
        return;
    }

    // Create bots
    for (let i = 0; i < botData.length; i++) {

        const bot = botData[i];
        const profile = bot.user;
        const password = randomBytes(32).toString("base64url"); // Random per-bot password, never logged or stored.

        // Create Firebase Auth account
        const authUser = await auth.createUser({
            email: profile.email,
            password,
            displayName: profile.displayName,
            emailVerified: true,
            disabled: false,
        });

        const uid = authUser.uid;

        console.log(`Created Auth user ${i + 1}/${botData.length}:`, uid);


        // Generate random coordinates within radius and provided coords
        const randomCoordinates = getRandomCoordinates(latitude, longitude, radiusInM);
        // Discovery uses an approximate area only (~100 m): round the
        // stored coordinates to 3 decimals, like real user locations.
        const botLatitude = Math.round(randomCoordinates.latitude * 1000) / 1000;
        const botLongitude = Math.round(randomCoordinates.longitude * 1000) / 1000;

        const geohash = geohashForLocation([
            botLatitude,
            botLongitude,
        ]);

        // Private fields live in `userPrivate`, never in the user doc.
        const botDateOfBirth =
            getRandomDateForAge(profile.age).toISOString();

        // Firestore User Document
        const userData: User = {
            id: uid,
            uid,
            displayName: profile.displayName,
            age: profile.age,
            bio: profile.bio,
            interests: profile.interests ?? [],
            lookingFor: getRandomItems(LOOKING_FOR_OPTIONS, getRandomNumber(3)),
            gender: getRandomItem(GENDER_OPTIONS)!,
            occupation: getRandomItem(OCCUPATION_OPTIONS)!,
            profilePictureUrl: profile.profilePictureUrl ?? "",
            profilePictureUrls: profile.profilePictureUrls ?? [],
            accountStatus: "active",
            emailVerified: true,
            accountVerified: true,
            profileCompleted: false,
            religiousBelief: getRandomItem(RELIGIOUS_BELIEF_OPTIONS)!.id,
            zodiac: getRandomItem(ZODIAC_OPTIONS)!.id,
            languages: getRandomItems(['English', 'Hindi'], getRandomNumber(2)),
            vibes: getRandomItems(VIBE_OPTIONS, getRandomNumber(3)),
            meetupFrequency: getRandomItem(MEETUP_FREQUENCY_OPTIONS)!.id,
            blockedUserIds: [],
            archivedChatIds: [],
            // Discovery
            useCustomLocation: false,
            discoveryRadius: 5, // Km
            // Privacy
            ghostMode: false,
            anonymousBrowseMode: false,
            // Bot marker
            isBot: true,

            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        };

        // Firestore User Location Document
        const locationData: UserLocation = {
            id: uid,
            userId: uid,
            latitude: botLatitude,
            longitude: botLongitude,
            geohash,
            visible: true,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        };

        // ------------------------------------------------
        // Write both documents
        // ------------------------------------------------

        const batch = db.batch();

        batch.set(db.collection("users").doc(uid), userData);

        batch.set(db.collection("user_locations").doc(uid), locationData);

        batch.set(db.collection("userPrivate").doc(uid), {
            email: profile.email,
            dateOfBirth: botDateOfBirth,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        });

        await batch.commit();

        console.log(`Created Firestore data for bot: ${profile.displayName}`);
    }

    console.log(`Successfully created ${botData.length} bots.`);

    console.log("--------------------------------");
}

function getRandomCoordinates(
    latitude: number,
    longitude: number,
    radiusInM: number,
) {
    // Random distance from center.
    // sqrt() makes points uniformly distributed across the area.
    const distance =
        Math.sqrt(Math.random()) * radiusInM;

    // Random direction
    const angle = Math.random() * 2 * Math.PI;

    // Convert meters to degrees
    const metersPerDegreeLat = 111_320;

    const metersPerDegreeLon =
        111_320 *
        Math.cos((latitude * Math.PI) / 180);

    const deltaLat =
        (distance * Math.cos(angle)) /
        metersPerDegreeLat;

    const deltaLon =
        (distance * Math.sin(angle)) /
        metersPerDegreeLon;

    return {
        latitude: latitude + deltaLat,
        longitude: longitude + deltaLon,
    };
}

function getRandomItem<T>(array: readonly T[]): T | undefined {
    return array[Math.floor(Math.random() * array.length)];
}

function getRandomItems<T>(
    array: readonly T[],
    count: number = 1,
): T[] {
    return [...array]
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.min(count, array.length));
}

function getRandomNumber(n: number): number {
    return Math.floor(Math.random() * n) + 1;
}

function getRandomDateForAge(age: number): Date {
    const today = new Date();

    const birthYear = today.getFullYear() - age;

    const start = new Date(birthYear, 0, 1);
    const end = new Date(birthYear, 11, 31);

    const randomTime =
        start.getTime() +
        Math.random() * (end.getTime() - start.getTime());

    return new Date(randomTime);
}

async function shouldCreateBots(
    latitude: number,
    longitude: number,
    radiusInM: number,
): Promise<boolean> {
    // const targetCount = Math.ceil(radiusInM / 1000);

    let targetCount = 3;
    // if (km < 5) {
    //     targetCount = 3;
    // } else if (km < 10) {
    //     targetCount = 5;
    // } else if (km < 15) {
    //     targetCount = 7;
    // } else if (km < 20) {
    //     targetCount = 10;
    // } else if (km < 25) {
    //     targetCount = 12;
    // }

    console.log("Target bot count for radius:", targetCount);

    const bounds = geohashQueryBounds(
        [latitude, longitude],
        radiusInM,
    );

    const snapshots = await Promise.all(
        bounds.map(([start, end]) =>
            db
                .collection("user_locations")
                .orderBy("geohash")
                .startAt(start)
                .endAt(end)
                .get()
        )
    );

    const userIds = new Set<string>();

    for (const snapshot of snapshots) {
        for (const doc of snapshot.docs) {
            const location = doc.data();

            if (
                typeof location.latitude !== "number" ||
                typeof location.longitude !== "number"
            ) {
                continue;
            }

            const distance =
                distanceBetween(
                    [latitude, longitude],
                    [
                        location.latitude,
                        location.longitude,
                    ],
                ) * 1000;

            if (distance <= radiusInM) {
                userIds.add(location.userId);
            }
        }
    }

    const currentCount = userIds.size;

    console.log("Current users:", currentCount);
    console.log("Target count:", targetCount);

    return currentCount < targetCount;
}