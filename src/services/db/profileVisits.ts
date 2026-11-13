import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    query,
    serverTimestamp,
    setDoc,
    where,
} from "@react-native-firebase/firestore";

import { getAuth } from "@react-native-firebase/auth";
import { ProfileVisit } from "../../types/db";
import { isCurrentUser } from "./authGuard";

const db = getFirestore();

export const PROFILE_VISITS_COLLECTION =
    "profileVisits";

function getProfileVisitId(
    visitorId: string,
    profileOwnerId: string,
): string {
    return `${profileOwnerId}_${visitorId}`;
}

export async function getProfileVisit(
    visitorId: string,
    profileOwnerId: string,
): Promise<ProfileVisit | null> {
    if (!visitorId || !profileOwnerId) {
        return null;
    }

    if (visitorId === profileOwnerId) {
        return null;
    }

    const id = getProfileVisitId(
        visitorId,
        profileOwnerId,
    );

    const snapshot = await getDoc(
        doc(
            db,
            PROFILE_VISITS_COLLECTION,
            id,
        ),
    );

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.data() as ProfileVisit;
}

export async function getProfileVisitsReceived(
    profileOwnerId: string,
): Promise<ProfileVisit[]> {
    if (!profileOwnerId) {
        return [];
    }

    // Only the profile owner may see who visited them.
    if (!isCurrentUser(profileOwnerId)) {
        return [];
    }

    const snapshot = await getDocs(
        query(
            collection(
                db,
                PROFILE_VISITS_COLLECTION,
            ),
            where(
                "profileOwnerId",
                "==",
                profileOwnerId,
            ),
        ),
    );

    return snapshot.docs.map(
        snapshot =>
            snapshot.data() as ProfileVisit,
    );
}

export async function getProfileVisitsMade(
    visitorId: string,
): Promise<ProfileVisit[]> {
    if (!visitorId) {
        return [];
    }

    // Only the visitor may see the profiles they visited.
    if (!isCurrentUser(visitorId)) {
        return [];
    }

    const snapshot = await getDocs(
        query(
            collection(
                db,
                PROFILE_VISITS_COLLECTION,
            ),
            where(
                "visitorId",
                "==",
                visitorId,
            ),
        ),
    );

    return snapshot.docs.map(
        snapshot =>
            snapshot.data() as ProfileVisit,
    );
}

export async function createProfileVisit(
    profileOwnerId: string,
): Promise<boolean> {
    const visitorId =
        getAuth().currentUser?.uid;

    if (!visitorId) {
        throw new Error(
            "User is not authenticated.",
        );
    }

    if (!profileOwnerId) {
        throw new Error(
            "Profile owner ID is required.",
        );
    }

    if (visitorId === profileOwnerId) {
        return false;
    }

    const id = getProfileVisitId(
        visitorId,
        profileOwnerId,
    );

    await setDoc(
        doc(
            db,
            PROFILE_VISITS_COLLECTION,
            id,
        ),
        {
            id,
            visitorId,
            profileOwnerId,
            lastVisitedAt: serverTimestamp(),
        },
        {
            merge: true,
        },
    );

    return true;
}

export async function deleteProfileVisit(
    visitorId: string,
    profileOwnerId: string,
): Promise<void> {
    if (!visitorId || !profileOwnerId) {
        return;
    }

    if (visitorId === profileOwnerId) {
        return;
    }

    // Only the visitor or the profile owner may delete the visit.
    if (!isCurrentUser(visitorId) && !isCurrentUser(profileOwnerId)) {
        return;
    }

    const id = getProfileVisitId(
        visitorId,
        profileOwnerId,
    );

    await deleteDoc(
        doc(
            db,
            PROFILE_VISITS_COLLECTION,
            id,
        ),
    );
}

export async function profileVisitExists(
    visitorId: string,
    profileOwnerId: string,
): Promise<boolean> {
    if (!visitorId || !profileOwnerId) {
        return false;
    }

    if (visitorId === profileOwnerId) {
        return false;
    }

    const id = getProfileVisitId(
        visitorId,
        profileOwnerId,
    );

    const snapshot = await getDoc(
        doc(
            db,
            PROFILE_VISITS_COLLECTION,
            id,
        ),
    );

    return snapshot.exists();
}