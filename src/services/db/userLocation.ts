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
  where,
} from "@react-native-firebase/firestore";

import { getFunctions, httpsCallable } from "@react-native-firebase/functions";

import {
  distanceBetween,
  geohashForLocation,
  geohashQueryBounds,
} from "geofire-common";
import { debounce } from "lodash";

const app = getApp();

const functions = getFunctions(app, "asia-south2")


import { userRepository } from "@/src/repository";
import { getApp } from "@react-native-firebase/app";
import { LocationData } from "../../types/app";
import { UserLocation } from "../../types/db";

const db = getFirestore();

// Discovery locations. Stored coordinates are rounded to ~100 m
// and ghost-mode users carry visible == false, so exact live
// positions are never stored or returned to other users.
const USER_LOCATIONS_COLLECTION = "user_locations";

// Stores the caller's approximate location for discovery, with
// the visibility flag from the caller's ghost-mode setting.
export async function updateUserLocation(
  userId: string,
  location: LocationData,
  visible: boolean
): Promise<void> {
  // Discovery uses an approximate area only (~100 m): round the stored
  // coordinates to 3 decimals. Exact coordinates are never stored.
  const latitude = Math.round(location.latitude * 1000) / 1000;
  const longitude = Math.round(location.longitude * 1000) / 1000;

  await setDoc(
    doc(db, USER_LOCATIONS_COLLECTION, userId),
    {
      id: userId,
      userId,
      latitude,
      longitude,
      geohash: geohashForLocation([
        latitude,
        longitude,
      ]),
      visible,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  );
}

// Flips the discovery visibility flag without touching the
// stored coordinates. Used by the ghost-mode toggle.
export async function setUserLocationVisibility(
  userId: string,
  visible: boolean
): Promise<void> {
  await setDoc(
    doc(db, USER_LOCATIONS_COLLECTION, userId),
    {
      visible,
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
          where("visible", "==", true),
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
const userLocationCache = new Map<string, any>();

export interface MapViewport {
  southWest: [number, number];
  northEast: [number, number];
  zoom: number;
}

const getLimitForZoom = (zoom: number): number => {
  if (zoom <= 12) return 12;   // City/Neighborhood view: Cap at 12 markers
  if (zoom <= 15) return 50;   // District/Street view: Cap at 50 markers
  if (zoom <= 18) return 150;  // Neighborhood/Block view: Cap at 150 markers
  return 300;                  // Deepest zoom (Event hall/venue): Show up to 300
};


// Live query: keeps the caller supplied with the users visible in a map
// viewport, ordered nearest-first. Discovery is anchored on `anchor` (the
// user's own location), not the viewport center, so panning the map never
// pushes nearby users out of the radius circle; the viewport only clips
// what is drawn. Returns an unsubscribe function.
export function watchViewportUsers(
  viewport: MapViewport,
  onChange: (users: UserLocation[], totalCountInView: number) => void,
  radiusInM?: number,
  anchor?: [number, number],
  resultLimit?: number
): () => void {
  if (
    !viewport ||
    !viewport.southWest ||
    !viewport.northEast ||
    typeof viewport.zoom !== "number"
  ) {
    console.warn("⚠️ watchViewportUsers received invalid viewport:", viewport);
    onChange([], 0);
    return () => {};
  }

  const { southWest, northEast, zoom } = viewport;

  if (
    !Array.isArray(southWest) || southWest.length < 2 ||
    !Array.isArray(northEast) || northEast.length < 2
  ) {
    console.warn("⚠️ Invalid coordinates:", { southWest, northEast });
    onChange([], 0);
    return () => {};
  }

  const centerLat = (southWest[0] + northEast[0]) / 2;
  const centerLng = (southWest[1] + northEast[1]) / 2;

  // Discovery is anchored on the user (or their custom location), NOT on the
  // viewport center: centering the radius on the viewport made users vanish
  // whenever the map was panned or zoomed, because they fell outside the
  // radius circle around the moved center. The viewport only clips what is
  // drawn; the anchor decides who counts as nearby.
  const [anchorLat, anchorLng] = anchor ?? [centerLat, centerLng];

  let bounds;

  try {
    const calculatedRadius = distanceBetween(
      [centerLat, centerLng],
      [northEast[0], northEast[1]]
    ) * 1000;

    bounds = geohashQueryBounds(
      [anchorLat, anchorLng],
      radiusInM ?? calculatedRadius
    );
  } catch (err) {
    console.error("❌ Error calculating geohash bounds:", err);
    onChange([], 0);
    return () => {};
  }

  const queryResults = bounds.map(() => new Map<string, UserLocation>());

  // Guards against stale emits: emit() awaits profile fetches, so a slow
  // earlier emit could otherwise overwrite a newer one and flicker markers.
  let latestEmitSequence = 0;

  // Merges the geohash query snapshots into one nearest-first list of
  // visible users and hands it to onChange. Runs on every snapshot update;
  // each run is stamped with a sequence number so a slow earlier run can
  // never overwrite a newer one, and a failed run leaves the last good
  // markers on screen instead of clearing the map.
  const emit = async () => {
    const thisEmitSequence = ++latestEmitSequence;

    try {
      const merged = new Map<string, UserLocation>();

      queryResults.forEach((result) => {
        result.forEach((location) => {
          if (location?.userId) {
            merged.set(location.userId, location);
          }
        });
      });

      // Single pass: viewport clip + radius check + distance, computed once
      // per location (previously the distance was computed twice).
      const withDistance: (UserLocation & {
        distanceInM: number;
        distance: string;
      })[] = [];

      merged.forEach((location) => {
        if (
          typeof location.latitude !== "number" ||
          typeof location.longitude !== "number"
        ) return;

        if (
          location.latitude < southWest[0] ||
          location.latitude > northEast[0] ||
          location.longitude < southWest[1] ||
          location.longitude > northEast[1]
        ) return;

        const distanceInM = distanceBetween(
          [anchorLat, anchorLng],
          [location.latitude, location.longitude]
        ) * 1000;

        if (radiusInM != null && distanceInM > radiusInM) return;

        withDistance.push({
          ...location,
          distanceInM,
          distance: distanceInM.toFixed(0),
        });
      });

      withDistance.sort((a, b) => a.distanceInM - b.distanceInM);

      const totalCountInView = withDistance.length;

      const limit = resultLimit ?? getLimitForZoom(zoom);

      // Walk nearest-first in batches, populating profiles until `limit`
      // visible (non-ghost) users are collected. The old code only examined
      // the nearest 2x limit, so when many of those were ghost-mode or had
      // unloaded profiles, the map showed far fewer users than existed.
      const visibleUsers: UserLocation[] = [];
      const batchSize = Math.max(limit, 25);

      for (
        let start = 0;
        start < withDistance.length && visibleUsers.length < limit;
        start += batchSize
      ) {
        const batch = withDistance.slice(start, start + batchSize);

        const missingLocations = batch.filter(
          (location) => location?.userId && !userLocationCache.has(location.userId)
        );

        if (missingLocations.length > 0) {
          try {
            const newlyPopulated = await populateUsers(missingLocations);

            if (thisEmitSequence !== latestEmitSequence) return;

            if (Array.isArray(newlyPopulated)) {
              newlyPopulated.forEach((populatedLocation) => {
                if (populatedLocation?.userId && populatedLocation.user) {
                  userLocationCache.set(populatedLocation.userId, populatedLocation.user);
                }
              });
            }
          } catch (popError) {
            console.error("Error populating users:", popError);
          }
        }

        for (const location of batch) {
          const user =
            (location.userId && userLocationCache.get(location.userId)) ||
            location.user ||
            null;

          if (user && !user.ghostMode) {
            visibleUsers.push({ ...location, user });
          }

          if (visibleUsers.length >= limit) break;
        }
      }

      if (thisEmitSequence !== latestEmitSequence) return;

      onChange(visibleUsers.slice(0, limit), totalCountInView);
    } catch (emitError) {
      // Keep the last good markers on screen: clearing on a transient error
      // made every user vanish until the next snapshot arrived.
      console.error("Error in watchViewportUsers emit:", emitError);
    }
  };

  const debouncedEmit = debounce(emit, 300);

  const unsubscribes = bounds.map(([start, end], index) =>
    onSnapshot(
      query(
        collection(db, USER_LOCATIONS_COLLECTION),
        where("visible", "==", true),
        orderBy("geohash"),
        startAt(start),
        endAt(end)
      ),
      async (snapshot) => {
        if (!snapshot?.forEach) return;

        const locations = queryResults[index];
        if (!locations) return;

        locations.clear();

        snapshot.forEach((doc) => {
          if (doc?.exists()) {
            const location = doc.data() as UserLocation;
            if (location?.userId) {
              locations.set(location.userId, location);
            }
          }
        });

        await debouncedEmit();
      }
    )
  );

  return () => {
    debouncedEmit.cancel();

    unsubscribes.forEach((unsubscribe) => {
      if (typeof unsubscribe === "function") unsubscribe();
    });
  };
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
          where("visible", "==", true),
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