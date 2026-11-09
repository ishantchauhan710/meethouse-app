import {
    collection,
    doc,
    getFirestore,
    runTransaction,
    serverTimestamp,
    Timestamp,
} from "@react-native-firebase/firestore";

import { useUserStore } from "@/src/store/user";
import { getAuth } from "@react-native-firebase/auth";
import { userCache } from "./user";

const db = getFirestore();

export async function giveUserPremium(
  productId: string,
  transactionId: string,
  platform: "ios" | "android",
  purchasedOn: Timestamp,
  expiresOn: Timestamp | null
): Promise<void> {
  const uid = getAuth().currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  const userRef = doc(db, "users", uid);
  const purchaseRef = doc(collection(db, "purchases"));

  const purchaseData = {
    id: purchaseRef.id,
    userId: uid,
    productId,
    transactionId,
    platform,
    purchasedOn,
    expiresOn,
    status: "active" as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await runTransaction(db, async (transaction) => {
    const userSnapshot = await transaction.get(userRef);

    if (!userSnapshot.exists()) {
      throw new Error("User does not exist.");
    }

    transaction.set(purchaseRef, purchaseData);

    transaction.update(userRef, {
      hasPremium: true,
      premiumActivatedOn: purchasedOn,
      premiumExpiresOn: expiresOn,
      updatedAt: serverTimestamp(),
    });
  });

  // Update Zustand
  if (useUserStore.getState().user?.id === uid) {
    useUserStore.getState().updateUser({
      hasPremium: true,
      premiumActivatedOn: purchasedOn,
      premiumExpiresOn: expiresOn,
    });
  }

  // Update repository cache
  const cached = userCache.get(uid);

  if (cached) {
    userCache.set(uid, {
      ...cached,
      hasPremium: true,
      premiumActivatedOn: purchasedOn,
      premiumExpiresOn: expiresOn,
    });
  }
}