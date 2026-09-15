import {
  collection,
  doc,
  endAt,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAt,
} from "@react-native-firebase/firestore";

import { connectFunctionsEmulator, getFunctions, httpsCallable } from "@react-native-firebase/functions";

import {
  distanceBetween,
  geohashForLocation,
  geohashQueryBounds,
} from "geofire-common";


const app = getApp();

const functions = getFunctions(app);

if (__DEV__) {
  connectFunctionsEmulator(
    functions,
    "10.0.2.2",
    5001
  );
}


import { userRepository } from "@/src/repository";
import { getApp } from "@react-native-firebase/app";
import { LocationData } from "../../types/app";
import { UserLocation } from "../../types/db";

const db = getFirestore();

const USER_LOCATIONS_COLLECTION = "user_locations";

export async function updateUserLocation(
  userId: string,
  location: LocationData
): Promise<void> {
  console.log("[Location] Updating user location:", userId, location);

  await setDoc(
    doc(db, USER_LOCATIONS_COLLECTION, userId),
    {
      id: userId,
      userId,
      latitude: location.latitude,
      longitude: location.longitude,
      geohash: geohashForLocation([
        location.latitude,
        location.longitude,
      ]),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  );
}

async function populateUsers(
  locations: UserLocation[]
): Promise<UserLocation[]> {
  if (locations.length === 0) {
    return [];
  }

  const users = await userRepository.getUsersByIds(
    locations.map((location) => location.userId)
  );

  return locations.map((location) => ({
    ...location,
    user: users.get(location.userId),
  }));
}

export async function getNearbyUsers(
  latitude: number,
  longitude: number,
  radiusInM: number
): Promise<UserLocation[]> {
  const bounds = geohashQueryBounds(
    [latitude, longitude],
    radiusInM
  );

  const snapshots = await Promise.all(
    bounds.map(([start, end]) =>
      getDocs(
        query(
          collection(db, USER_LOCATIONS_COLLECTION),
          orderBy("geohash"),
          startAt(start),
          endAt(end)
        )
      )
    )
  );

  const locations = new Map<string, UserLocation>();

  snapshots.forEach((snapshot) => {
    snapshot.forEach((doc) => {
      const location = doc.data() as UserLocation;

      const distance =
        distanceBetween(
          [latitude, longitude],
          [location.latitude, location.longitude]
        ) * 1000;

      if (distance <= radiusInM) {
        locations.set(location.userId, location);
      }
    });
  });

  return populateUsers([...locations.values()]);
}

export function watchNearbyUsers(
  currentLatitude: number,
  currentLongitude: number,
  radiusInM: number,
  onChange: (users: UserLocation[]) => void
): () => void {
  const bounds = geohashQueryBounds(
    [currentLatitude, currentLongitude],
    radiusInM
  );

  const queryResults = bounds.map(
    () => new Map<string, UserLocation>()
  );

  const emit = async () => {
    const merged = new Map<string, UserLocation>();

    queryResults.forEach((result) => {
      result.forEach((location) => {
        merged.set(location.userId, location);
      });
    });

    const nearbyLocations = [...merged.values()].map(
      (location) => {
        const distanceInM =
          distanceBetween(
            [currentLatitude, currentLongitude],
            [location.latitude, location.longitude]
          ) * 1000;

        return {
          ...location,
          distanceInM,
        };
      }
    );

    const populated = await populateUsers(
      nearbyLocations
    );

    // Exclude users with Ghost Mode enabled
    const visibleUsers = populated.filter(
      (location) => !location.user?.ghostMode
    );

    const targetCount = Math.ceil(
      radiusInM / 1000
    );

    console.log(
      "populated.length",
      populated.length
    );

    console.log(
      "visibleUsers.length",
      visibleUsers.length
    );

    console.log(
      "targetCount",
      targetCount
    );

    if (visibleUsers.length < targetCount) {
      console.log("ensureNearbyUsers");

      ensureNearbyUsers(
        currentLatitude,
        currentLongitude,
        radiusInM
      );
    }

    onChange(visibleUsers);
  };

  const unsubscribes = bounds.map(
    ([start, end], index) =>
      onSnapshot(
        query(
          collection(
            db,
            USER_LOCATIONS_COLLECTION
          ),
          orderBy("geohash"),
          startAt(start),
          endAt(end)
        ),
        async (snapshot) => {
          const locations =
            queryResults[index];

          locations.clear();

          snapshot.forEach((doc) => {
            const location =
              doc.data() as UserLocation;

            const distanceInM =
              distanceBetween(
                [
                  currentLatitude,
                  currentLongitude,
                ],
                [
                  location.latitude,
                  location.longitude,
                ]
              ) * 1000;

            if (distanceInM <= radiusInM) {
              locations.set(
                location.userId,
                {
                  ...location,
                  distance:
                    distanceInM
                      .toFixed(0),
                }
              );
            }
          });

          await emit();
        }
      )
  );

  return () => {
    unsubscribes.forEach(
      (unsubscribe) => unsubscribe()
    );
  };
}

export async function getUserLocation(
  userId: string
): Promise<UserLocation | null> {
  const snapshot = await getDoc(
    doc(db, USER_LOCATIONS_COLLECTION, userId)
  );

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as UserLocation;
}


async function ensureNearbyUsers(
  latitude: number,
  longitude: number,
  radiusInM: number,
) {
  const callable = httpsCallable(functions, "ensureNearbyUsers");

  await callable({
    latitude,
    longitude,
    radiusInM,
  });
}