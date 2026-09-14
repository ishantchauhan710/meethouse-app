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
import {
  distanceBetween,
  geohashForLocation,
  geohashQueryBounds,
} from "geofire-common";

import { userRepository } from "@/src/repository";
import { USERS } from "@/src/temp/users2";
import { LocationData } from "../../types/app";
import { User, UserLocation } from "../../types/db";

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

    const nearbyLocations = [...merged.values()].map((location) => {
      const distanceInM =
        distanceBetween(
          [currentLatitude, currentLongitude],
          [location.latitude, location.longitude]
        ) * 1000;

      return {
        ...location,
        distanceInM,
      };
    });

    const populated = await populateUsers(nearbyLocations);

    const nearbyMockUsers = []// getNearbyMockUsers()

    // onChange([...nearbyMockUsers]);
    onChange([...nearbyMockUsers, ...populated]);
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

            const distanceInM =
              distanceBetween(
                [currentLatitude, currentLongitude],
                [location.latitude, location.longitude]
              ) * 1000;

            if (distanceInM <= radiusInM) {
              locations.set(location.userId, {
                ...location,
                distance: distanceInM.toFixed(0).toString(),
              });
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

function getNearbyMockUsers() {
  let data = USERS//.slice(0,20);

  let mockUsers: User[] = [];
  let mockUserLocations: UserLocation[] = [];

  for (let i = 0; i < data.length; i++) {
    let obj = USERS[i];

    let user: User = {
      id: obj.user.id,
      uid: obj.user.uid,
      displayName: obj.user.displayName,
      age: obj.user.age,
      dateOfBirth: new Date().toISOString(), // TODO
      bio: obj.user.bio,
      interests: obj.user.interests,
      lookingFor: ['Cafe'], // TODO
      gender: 'Female', /// TODO
      occupation: obj.user.occupation,
      profilePictureUrl: obj.user.profilePictureUrl,
      profilePictureUrls: obj.user.profilePictureUrls,
      email: obj.user.email,
      phoneNumber: undefined,
      fcmToken: undefined,
      accountStatus: 'active', // TODO
      emailVerified: obj.user.emailVerified,
      accountVerified: obj.user.accountVerified,
      profileCompleted: obj.user.profileCompleted,
      religiousBelief: ['Christianity'], // TODO
      zodiac: ['Aries'], // TODO
      languages: obj.user.languages,
      vibes: obj.user.vibes,
      meetupFrequency: 'Weekly',
      blockedUserIds: obj.user.blockedUserIds,
      archivedChatIds: obj.user.archivedChatIds,
      // createdAt: obj.user.createdAt,
      // updatedAt: obj.user.updatedAt,
    }

    let userLocation: UserLocation = {
      id: obj.userLocation.id,
      userId: obj.userLocation.userId,
      latitude: obj.userLocation.latitude,
      longitude: obj.userLocation.longitude,
      geohash: obj.userLocation.geohash,
      user: user,
    }

    mockUsers.push(user);
    mockUserLocations.push(userLocation);
  }
  return mockUserLocations;
}

