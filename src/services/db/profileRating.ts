import {
    doc,
    getDoc,
    getFirestore,
} from "@react-native-firebase/firestore";
import { httpsCallable } from "@react-native-firebase/functions";

import { ProfileRating } from "../../types/db";
import { requireSignedInUser } from "./authGuard";
import { cloudFunctions } from "./functions";

const db = getFirestore();

export const PROFILE_RATINGS_COLLECTION = "profileRatings";

function getProfileRatingId(
    givenBy: string,
    givenTo: string,
): string {
    return `${givenTo}_${givenBy}`;
}

// Submits a profile rating. The client pre-checks the half-star
// steps (mirroring the server validation) and the server callable
// writes the rating and recomputes the aggregates, so clients
// cannot inflate scores. Rating yourself returns false.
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
    const givenBy = requireSignedInUser().uid;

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

    // Half-star steps are allowed: a value is valid when doubling it
    // yields an integer (0, 0.5, 1, ... 5). The previous integer-only
    // check rejected the half-star ratings from the rating screen.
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
    >(cloudFunctions, "submitProfileRating");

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
