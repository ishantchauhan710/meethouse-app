import {
  collection,
  doc,
  documentId,
  endAt,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAt,
  where,
} from "@react-native-firebase/firestore";
import {
  distanceBetween,
  geohashForLocation,
  geohashQueryBounds,
} from "geofire-common";

import { LocationData } from "../types/app";
import { User, UserLocation } from "../types/db";

const db = getFirestore();

const USER_LOCATIONS_COLLECTION = "user_locations";
const USERS_COLLECTION = "users";

// In-memory cache
const userCache = new Map<string, User>();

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

  const idsToFetch = [
    ...new Set(
      locations
        .map((l) => l.userId)
        .filter((id) => !userCache.has(id))
    ),
  ];

  if (idsToFetch.length > 0) {
    const chunks: string[][] = [];

    for (let i = 0; i < idsToFetch.length; i += 10) {
      chunks.push(idsToFetch.slice(i, i + 10));
    }

    const snapshots = await Promise.all(
      chunks.map((chunk) =>
        getDocs(
          query(
            collection(db, USERS_COLLECTION),
            where(documentId(), "in", chunk)
          )
        )
      )
    );

    snapshots.forEach((snapshot) => {
      snapshot.forEach((doc) => {
        userCache.set(doc.id, {
          ...(doc.data() as User),
          id: doc.id,
        });
      });
    });
  }

  return locations.map((location) => ({
    ...location,
    user: userCache.get(location.userId),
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
  latitude: number,
  longitude: number,
  radiusInM: number,
  onChange: (users: UserLocation[]) => void
): () => void {
  const bounds = geohashQueryBounds(
    [latitude, longitude],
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

    const mergedLocations = [...merged.values()];

    // Remove users that are no longer nearby
    const nearbyIds = new Set(
      mergedLocations.map((l) => l.userId)
    );


    for (const id of userCache.keys()) {
      if (!nearbyIds.has(id)) {
        userCache.delete(id);
      }
    }

    onChange(await populateUsers(mergedLocations));
  };

  const unsubscribes = bounds.map(
    ([start, end], index) =>
      onSnapshot(
        query(
          collection(db, USER_LOCATIONS_COLLECTION),
          orderBy("geohash"),
          startAt(start),
          endAt(end)
        ),
        async (snapshot) => {
          const locations = queryResults[index];

          locations.clear();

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

          await emit();
        }
      )
  );

  return () => {
    unsubscribes.forEach((unsubscribe) => unsubscribe());
  };
}