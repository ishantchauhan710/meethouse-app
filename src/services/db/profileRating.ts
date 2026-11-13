import { getApp } from "@react-native-firebase/app";
import { getAuth } from "@react-native-firebase/auth";
import {
    doc,
    getDoc,
    getFirestore,
} from "@react-native-firebase/firestore";
import {
    getFunctions,
    httpsCallable,
} from "@react-native-firebase/functions";

import { ProfileRating } from "../../types/db";

const db = getFirestore();
const functions = getFunctions(getApp(), "asia-south2");

export const PROFILE_RATINGS_COLLECTION = "profileRatings";

function getProfileRatingId(
    givenBy: string,
    givenTo: string,
): string {
    return `${givenTo}_${givenBy}`;
}

export async function createOrUpdateProfileRating(
    givenTo: string,
    criteria1: number,
    criteria2: number,
    criteria3: number,
    criteria4: number,
    criteria5: number,
    criteria6: number,
    criteria7: number,
    criteria8: number,
    criteria9: number,
    criteria10: number,
): Promise<boolean> {
    const givenBy = getAuth().currentUser?.uid;

    if (!givenBy) {
        throw new Error("User is not authenticated.");
    }

    if (!givenTo) {
        throw new Error("Profile owner ID is required.");
    }

    if (givenBy === givenTo) {
        return false;
    }

    const criteria = [
        criteria1,
        criteria2,
        criteria3,
        criteria4,
        criteria5,
        criteria6,
        criteria7,
        criteria8,
        criteria9,
        criteria10,
    ];

    if (
        criteria.some(
            (value) =>
                !Number.isFinite(value) ||
                value < 0 ||
                value > 5 ||
                !Number.isInteger(value * 2),
        )
    ) {
        throw new Error(
            "Each rating must be between 0 and 5, in half-star steps.",
        );
    }

    const callable = httpsCallable<
        { givenTo: string; criteria: number[] },
        { success: boolean }
    >(functions, "submitProfileRating");

    await callable({ givenTo, criteria });

    return true;
}


export async function getProfileRating(
    givenBy: string,
    givenTo: string,
): Promise<ProfileRating | null> {
    if (!givenBy || !givenTo) {
        return null;
    }

    if (givenBy === givenTo) {
        return null;
    }

    const id = getProfileRatingId(
        givenBy,
        givenTo,
    );

    const snapshot = await getDoc(
        doc(
            db,
            PROFILE_RATINGS_COLLECTION,
            id,
        ),
    );

    if (!snapshot.exists()) {
        return null;
    }

    return snapshot.data() as ProfileRating;
}
