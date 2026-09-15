import { auth, bucket, db } from "../firebase";

export async function deleteBotUsers() {
    // Find all bot users
    const snapshot = await db
        .collection("users")
        .where("isBot", "==", true)
        .get();

    console.log(`Found ${snapshot.size} bot users`);

    for (const doc of snapshot.docs) {
        const uid = doc.id;

        console.log(`Deleting bot: ${uid}`);

        // 1. Delete the entire Firestore user document
        //    INCLUDING all nested subcollections.
        await db.recursiveDelete(doc.ref);

        // 2. Delete userLocations/{uid}
        const locationRef = db.collection("userLocations").doc(uid);

        if ((await locationRef.get()).exists) {
            await db.recursiveDelete(locationRef);
        }

        // 3. Delete Firebase Storage files belonging to this user
        try {
            await bucket.deleteFiles({
                prefix: `users/${uid}/`,
            });
        } catch (error) {
            console.warn(
                `Storage deletion failed for ${uid}:`,
                error
            );
        }

        // 4. Delete Firebase Authentication account
        try {
            await auth.deleteUser(uid);
        } catch (error: any) {
            if (error.code === "auth/user-not-found") {
                console.log(`Auth account already missing: ${uid}`);
            } else {
                console.error(
                    `Auth deletion failed for ${uid}:`,
                    error
                );
            }
        }

        console.log(`✓ Deleted ${uid}`);
    }

    console.log("Finished deleting bot users.");
}

deleteBotUsers().catch(console.error);