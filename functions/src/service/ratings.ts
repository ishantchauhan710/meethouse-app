// Profile-rating callable. Aggregates are recomputed here, in a
// transaction, so clients cannot inflate their own scores.
import { FieldValue } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { db } from "../firebase";
import { requireAuthenticatedUid } from "./requireAuth";
import { ProfileRating, User } from "../types/db";

/**
 * Creates or updates a profile rating and recomputes the rated user's
 * aggregate ratings. Replaces the client-side createOrUpdateProfileRating:
 * the aggregates are server-maintained, so clients cannot inflate them.
 * Ratings use half-star steps (0 to 5, in 0.5 increments).
 */
export const submitProfileRating = onCall(
  {
    region: "asia-south2",
  },
  async (request) => {
    const givenBy = requireAuthenticatedUid(request);
    const { givenTo, criteria } = request.data ?? {};

    if (typeof givenTo !== "string" || !givenTo) {
      throw new HttpsError(
        "invalid-argument",
        "Profile owner ID is required."
      );
    }

    if (givenBy === givenTo) {
      throw new HttpsError(
        "failed-precondition",
        "You cannot rate yourself."
      );
    }

    if (
      !Array.isArray(criteria) ||
      criteria.length !== 10 ||
      criteria.some(
        (value) =>
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 5 ||
          !Number.isInteger(value * 2)
      )
    ) {
      throw new HttpsError(
        "invalid-argument",
        "Each rating must be between 0 and 5, in half-star steps."
      );
    }

    const ratingId = `${givenTo}_${givenBy}`;
    const ratingRef = db.collection("profileRatings").doc(ratingId);
    const userRef = db.collection("users").doc(givenTo);

    await db.runTransaction(async (transaction) => {
      const ratingSnapshot = await transaction.get(ratingRef);
      const userSnapshot = await transaction.get(userRef);

      if (!userSnapshot.exists) {
        throw new HttpsError(
          "not-found",
          "User profile not found."
        );
      }

      const userData = userSnapshot.data() as User;

      const oldRating = ratingSnapshot.exists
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

      const oldCount = Number(userData.ratingsReceived ?? 0);
      const newCount = oldRating ? oldCount : oldCount + 1;

      const currentAverages = [
        Number(userData.criteria1Rating ?? 0),
        Number(userData.criteria2Rating ?? 0),
        Number(userData.criteria3Rating ?? 0),
        Number(userData.criteria4Rating ?? 0),
        Number(userData.criteria5Rating ?? 0),
        Number(userData.criteria6Rating ?? 0),
        Number(userData.criteria7Rating ?? 0),
        Number(userData.criteria8Rating ?? 0),
        Number(userData.criteria9Rating ?? 0),
        Number(userData.criteria10Rating ?? 0),
      ];

      const newAverages = currentAverages.map((average, index) => {
        if (oldRating && oldCriteria) {
          // Remove old rating and add new rating.
          return (
            (average * oldCount -
              oldCriteria[index] +
              criteria[index]) /
            oldCount
          );
        }

        // First/new rating.
        return (average * oldCount + criteria[index]) / newCount;
      });

      const overall =
        newAverages.reduce((sum, value) => sum + value, 0) /
        newAverages.length;

      transaction.set(
        ratingRef,
        {
          id: ratingId,
          criteria1: criteria[0],
          criteria2: criteria[1],
          criteria3: criteria[2],
          criteria4: criteria[3],
          criteria5: criteria[4],
          criteria6: criteria[5],
          criteria7: criteria[6],
          criteria8: criteria[7],
          criteria9: criteria[8],
          criteria10: criteria[9],
          givenBy,
          givenTo,
          ...(oldRating
            ? {}
            : {
              createdAt: FieldValue.serverTimestamp(),
            }),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      transaction.update(userRef, {
        criteria1Rating: Number(newAverages[0].toFixed(2)),
        criteria2Rating: Number(newAverages[1].toFixed(2)),
        criteria3Rating: Number(newAverages[2].toFixed(2)),
        criteria4Rating: Number(newAverages[3].toFixed(2)),
        criteria5Rating: Number(newAverages[4].toFixed(2)),
        criteria6Rating: Number(newAverages[5].toFixed(2)),
        criteria7Rating: Number(newAverages[6].toFixed(2)),
        criteria8Rating: Number(newAverages[7].toFixed(2)),
        criteria9Rating: Number(newAverages[8].toFixed(2)),
        criteria10Rating: Number(newAverages[9].toFixed(2)),
        rating: Number(overall.toFixed(2)),
        ratingsReceived: newCount,
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return { success: true };
  }
);
