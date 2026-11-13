import { getAuth } from "@react-native-firebase/auth";
import {
    doc,
    getDoc,
    getFirestore,
    runTransaction,
    serverTimestamp
} from "@react-native-firebase/firestore";

import { ProfileRating } from "../../types/db";
import { USERS_COLLECTION } from "./user";

const db = getFirestore();

export const PROFILE_RATINGS_COLLECTION = "profileRatings";

function getProfileRatingId(
    givenBy: string,
    givenTo: string,
): string {
    return `${givenTo}_${givenBy}`;
}

// Creates or updates the signed-in user's 10-criteria rating of another
// profile, then recomputes the stored per-criteria averages. Values are
// half-star steps between 0 and 5 (see the validation below).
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

    // Half-star steps are allowed: a value is valid when doubling it
    // yields an integer (0, 0.5, 1, ... 5). The previous integer-only
    // check rejected the half-star ratings from the rating screen.
    if (
        criteria.some(
            (value) =>
                !Number.isInteger(value * 2) ||
                value < 0 ||
                value > 5,
        )
    ) {
        throw new Error(
            "Each rating must be between 0 and 5, in half-star steps.",
        );
    }

    const ratingId = getProfileRatingId(
        givenBy,
        givenTo,
    );

    const ratingRef = doc(
        db,
        PROFILE_RATINGS_COLLECTION,
        ratingId,
    );

    const userRef = doc(
        db,
        USERS_COLLECTION,
        givenTo,
    );

    await runTransaction(db, async (transaction) => {
        const ratingSnapshot =
            await transaction.get(ratingRef);

        const userSnapshot =
            await transaction.get(userRef);

        if (!userSnapshot.exists()) {
            throw new Error("User profile not found.");
        }

        const userData = userSnapshot.data();

        const oldRating = ratingSnapshot.exists()
            ? (ratingSnapshot.data() as ProfileRating)
            : null;

        const oldCriteria = oldRating
            ? [
                oldRating.criteria1,
                oldRating.criteria2,
                oldRating.criteria3,
                oldRating.criteria4,
                oldRating.criteria5,
                oldRating.criteria6,
                oldRating.criteria7,
                oldRating.criteria8,
                oldRating.criteria9,
                oldRating.criteria10,
            ]
            : null;

        const newCriteria = criteria;

        const oldCount =
            Number(userData?.ratingsReceived ?? 0);

        const newCount = oldRating
            ? oldCount
            : oldCount + 1;

        const currentAverages = [
            Number(userData?.criteria1Rating ?? 0),
            Number(userData?.criteria2Rating ?? 0),
            Number(userData?.criteria3Rating ?? 0),
            Number(userData?.criteria4Rating ?? 0),
            Number(userData?.criteria5Rating ?? 0),
            Number(userData?.criteria6Rating ?? 0),
            Number(userData?.criteria7Rating ?? 0),
            Number(userData?.criteria8Rating ?? 0),
            Number(userData?.criteria9Rating ?? 0),
            Number(userData?.criteria10Rating ?? 0),
        ];

        const newAverages = currentAverages.map(
            (average, index) => {
                if (oldRating && oldCriteria) {
                    // Remove old rating and add new rating.
                    return (
                        (average * oldCount -
                            oldCriteria[index] +
                            newCriteria[index]) /
                        oldCount
                    );
                }

                // First/new rating.
                return (
                    (average * oldCount +
                        newCriteria[index]) /
                    newCount
                );
            },
        );

        const overall =
            newAverages.reduce(
                (sum, value) => sum + value,
                0,
            ) / newAverages.length;

        // Update individual rating
        transaction.set(
            ratingRef,
            {
                id: ratingId,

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

                givenBy,
                givenTo,

                ...(oldRating
                    ? {}
                    : {
                        createdAt:
                            serverTimestamp(),
                    }),

                updatedAt: serverTimestamp(),
            },
            {
                merge: true,
            },
        );

        // Update user's aggregate ratings
        transaction.update(userRef, {
            criteria1Rating: Number(
                newAverages[0].toFixed(2),
            ),
            criteria2Rating: Number(
                newAverages[1].toFixed(2),
            ),
            criteria3Rating: Number(
                newAverages[2].toFixed(2),
            ),
            criteria4Rating: Number(
                newAverages[3].toFixed(2),
            ),
            criteria5Rating: Number(
                newAverages[4].toFixed(2),
            ),

            criteria6Rating: Number(
                newAverages[5].toFixed(2),
            ),
            criteria7Rating: Number(
                newAverages[6].toFixed(2),
            ),
            criteria8Rating: Number(
                newAverages[7].toFixed(2),
            ),
            criteria9Rating: Number(
                newAverages[8].toFixed(2),
            ),
            criteria10Rating: Number(
                newAverages[9].toFixed(2),
            ),

            rating: Number(overall.toFixed(2)),

            ratingsReceived: newCount,

            updatedAt: serverTimestamp(),
        });
    });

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

