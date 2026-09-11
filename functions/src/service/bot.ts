import { getFirestore } from "firebase-admin/firestore";
import {
    distanceBetween,
    geohashQueryBounds,
} from "geofire-common";

const RADIUS_METERS = 1000;

const db = getFirestore();

export async function maybeSeedBotsForArea(
    triggeredBy: string,
    latitude: number,
    longitude: number
) {
    console.log("=================================");
    console.log("HELLO FROM maybeSeedBotsForArea");
    console.log("Triggered by:", triggeredBy);
    console.log("Latitude:", latitude);
    console.log("Longitude:", longitude);
    console.log("=================================");

    const center: [number, number] = [
        latitude,
        longitude,
    ];

    const bounds = geohashQueryBounds(
        center,
        RADIUS_METERS
    );

    const snapshots = await Promise.all(
        bounds.map(([start, end]) =>
            db
                .collection("userLocations")
                .orderBy("geohash")
                .startAt(start)
                .endAt(end)
                .get()
        )
    );

    const userIds = new Set<string>();

    for (const snapshot of snapshots) {
        for (const userDoc of snapshot.docs) {
            const data = userDoc.data();

            if (
                typeof data.userId !== "string" ||
                typeof data.latitude !== "number" ||
                typeof data.longitude !== "number"
            ) {
                continue;
            }

            // Don't count the user who triggered the function.
            // if (data.userId === triggeredBy) {
            //     continue;
            // }

            const distanceMeters =
                distanceBetween(
                    center,
                    [
                        data.latitude,
                        data.longitude,
                    ]
                ) * 1000;

            if (distanceMeters <= RADIUS_METERS) {
                userIds.add(data.userId);
            }
        }
    }

    const userCount = userIds.size;

    console.log(
        `Users within 1km: ${userCount}`
    );

    return {
        userCount,
    };
}