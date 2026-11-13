import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  getFirestore,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "@react-native-firebase/firestore";

import { useUserStore } from "@/src/store/user";
import { getAuth } from "@react-native-firebase/auth";
import { getRandomBytes } from "expo-crypto";
import { profileVisitService } from "..";
import { User } from "../../types/db";
import { USER_PRIVATE_COLLECTION } from "./userPrivate";

const db = getFirestore();

export const USERS_COLLECTION = "users";

// In-memory cache
export const userCache = new Map<string, User>();

export async function getUser(
  id: string,
  notify?: boolean
): Promise<User | null> {

  console.log("getUser", id);

  if (notify) {
    console.log("getUser - notify");
    await profileVisitService.createProfileVisit(id);
  }

  const cached = userCache.get(id);
  if (cached) {
    return cached;
  }

  const snapshot = await getDoc(
    doc(db, USERS_COLLECTION, id)
  );

  if (!snapshot.exists()) {
    return null;
  }

  const user = snapshot.data() as User;

  userCache.set(id, user);

  return user;
}

export async function getUsersByIds(
  ids: string[]
): Promise<Map<string, User>> {
  const users = new Map<string, User>();

  const uniqueIds = [...new Set(ids)];

  // Already cached
  const missingIds: string[] = [];

  for (const id of uniqueIds) {
    const cached = userCache.get(id);

    if (cached) {
      users.set(id, cached);
    } else {
      missingIds.push(id);
    }
  }

  // Firestore "in" supports up to 10 IDs
  for (let i = 0; i < missingIds.length; i += 10) {
    const chunk = missingIds.slice(i, i + 10);

    const snapshot = await getDocs(
      query(
        collection(db, USERS_COLLECTION),
        where(documentId(), "in", chunk)
      )
    );

    snapshot.forEach((doc) => {
      const user = doc.data() as User;

      userCache.set(doc.id, user);
      users.set(doc.id, user);
    });
  }

  return users;
}

// Creates a user document, splitting private fields into the
// owner-only `userPrivate` document in the same batch.
export async function createUser(
  user: Omit<User, "uid" | "createdAt" | "updatedAt" | "referralId">
): Promise<User> {
  // Private fields live in `userPrivate`, never in the public user doc.
  const { email, phoneNumber, dateOfBirth, fcmToken, ...publicUser } = user;

  const privateData: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (email !== undefined) privateData.email = email;
  if (phoneNumber !== undefined) privateData.phoneNumber = phoneNumber;
  if (dateOfBirth !== undefined) privateData.dateOfBirth = dateOfBirth;
  if (fcmToken !== undefined) privateData.fcmToken = fcmToken;

  const batch = writeBatch(db);

  batch.set(doc(db, USERS_COLLECTION, user.id), {
    ...publicUser,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, USER_PRIVATE_COLLECTION, user.id), privateData);

  await batch.commit();

  const referralId = await generateReferralId(user.id);

  const newUser = {
    ...user,
    referralId,
  } as User;

  userCache.set(user.id, newUser);

  if (useUserStore.getState().user?.id === user.id) {
    useUserStore.getState().updateUser({ referralId });
  }

  return newUser;
}
// Updates public profile fields only. Private fields are stripped
// here and must go through updateUserPrivate instead.
export async function updateUser(
  id: string,
  data: Partial<Omit<User, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  // Private fields live in `userPrivate` and are never written here;
  // use updateUserPrivate for email, phone, date of birth, and tokens.
  const publicData = { ...data };
  delete publicData.email;
  delete publicData.phoneNumber;
  delete publicData.dateOfBirth;
  delete publicData.fcmToken;

  if (Object.keys(publicData).length > 0) {
    await updateDoc(
      doc(db, USERS_COLLECTION, id),
      {
        ...publicData,
        updatedAt: serverTimestamp(),
      }
    );
  }

  // Update repository cache
  const cached = userCache.get(id);

  if (cached) {
    userCache.set(id, {
      ...cached,
      ...publicData,
    });
  }

  // Update Zustand store
  useUserStore.getState().updateUser(publicData);
}


export async function userExists(
  id: string
): Promise<boolean> {
  if (userCache.has(id)) {
    return true;
  }

  const snapshot = await getDoc(
    doc(db, USERS_COLLECTION, id)
  );

  return snapshot.exists();
}

export function clearUserCache() {
  userCache.clear();
}

export function removeUserFromCache(id: string) {
  userCache.delete(id);
}

export async function blockUser(
  targetUserId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  if (uid === targetUserId) {
    throw new Error("You cannot block yourself.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      blockedUserIds: arrayUnion(targetUserId),
      updatedAt: serverTimestamp(),
    }
  );

  const currentUser =
    useUserStore.getState().user;

  const blockedUserIds = [
    ...new Set([
      ...(currentUser?.blockedUserIds ?? []),
      targetUserId,
    ]),
  ];

  // Update Zustand
  useUserStore.getState().updateUser({
    blockedUserIds,
  });

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      blockedUserIds,
    });
  }
}
export async function unblockUser(
  targetUserId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      blockedUserIds: arrayRemove(targetUserId),
      updatedAt: serverTimestamp(),
    }
  );

  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      blockedUserIds: (
        cached.blockedUserIds ?? []
      ).filter(id => id !== targetUserId),
    });
  }

  const currentUser =
    useUserStore.getState().user;

  if (currentUser) {
    useUserStore.getState().updateUser({
      blockedUserIds: (
        currentUser.blockedUserIds ?? []
      ).filter(id => id !== targetUserId),
    });
  }
}

export function isUserBlocked(
  targetUserId: string
): boolean {
  return (
    useUserStore
      .getState()
      .user
      ?.blockedUserIds
      ?.includes(targetUserId) ?? false
  );
}

export async function getBlockedUsers(): Promise<User[]> {
  const blockedUserIds =
    useUserStore.getState().user?.blockedUserIds ?? [];

  if (blockedUserIds.length === 0) {
    return [];
  }

  const users = await getUsersByIds(blockedUserIds);

  return blockedUserIds
    .map(id => users.get(id))
    .filter((user): user is User => user !== undefined);
}

export async function archiveChat(
  chatId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      archivedChatIds: arrayUnion(chatId),
      updatedAt: serverTimestamp(),
    }
  );

  const currentUser =
    useUserStore.getState().user;

  const archivedChatIds = [
    ...new Set([
      ...(currentUser?.archivedChatIds ?? []),
      chatId,
    ]),
  ];

  // Update Zustand
  useUserStore.getState().updateUser({
    archivedChatIds,
  });

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      archivedChatIds,
    });
  }
}

export async function unarchiveChat(
  chatId: string
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  await updateDoc(
    doc(db, USERS_COLLECTION, uid),
    {
      archivedChatIds: arrayRemove(chatId),
      updatedAt: serverTimestamp(),
    }
  );

  const currentUser =
    useUserStore.getState().user;

  const archivedChatIds = (
    currentUser?.archivedChatIds ?? []
  ).filter(id => id !== chatId);

  // Update Zustand
  useUserStore.getState().updateUser({
    archivedChatIds,
  });

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      archivedChatIds,
    });
  }
}

export function isChatArchived(
  chatId: string
): boolean {
  return (
    useUserStore
      .getState()
      .user
      ?.archivedChatIds
      ?.includes(chatId) ?? false
  );
}

export async function generateReferralId(
  uid: string
): Promise<string> {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  while (true) {
    let referralId = "";

    // Cryptographically random bytes: referral codes must not be
    // guessable the way Math.random-based codes would be.
    const bytes = getRandomBytes(8);

    for (let i = 0; i < 8; i++) {
      referralId += chars[bytes[i] % chars.length];
    }

    const referralRef = doc(db, "referrals", referralId);
    const userRef = doc(db, USERS_COLLECTION, uid);

    try {
      await runTransaction(db, async (transaction) => {
        const referralSnapshot = await transaction.get(referralRef);

        if (referralSnapshot.exists()) {
          throw new Error("REFERRAL_ID_EXISTS");
        }

        transaction.set(referralRef, {
          uid,
          createdAt: serverTimestamp(),
        });

        transaction.update(userRef, {
          referralId,
          updatedAt: serverTimestamp(),
        });
      });

      // Update repository cache
      const cached = userCache.get(uid);

      if (cached) {
        userCache.set(uid, {
          ...cached,
          referralId,
        });
      }

      // Update Zustand store
      if (useUserStore.getState().user?.id === uid) {
        useUserStore.getState().updateUser({
          referralId,
        });
      }

      return referralId;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "REFERRAL_ID_EXISTS"
      ) {
        continue;
      }

      throw error;
    }
  }
}

