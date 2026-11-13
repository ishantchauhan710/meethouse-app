/**
 * One-off migration: move private user fields from `users/{uid}` to
 * `userPrivate/{uid}`.
 *
 * Copies `email`, `phoneNumber`, `dateOfBirth`, and `fcmToken` out of
 * every user document into the owner-only `userPrivate` collection and
 * deletes them from the user document. Safe to re-run: users with no
 * private fields left are skipped.
 *
 * Run with a Firebase service account that has Firestore admin access:
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json \
 *     npx -y tsx functions/scripts/migrate-private-fields.ts --dry-run
 *
 * Remove `--dry-run` to apply the migration. This script is intentionally
 * outside the functions `src` tree: it is a manual, run-once tool, not a
 * deployed function. Deploy the new Firestore rules only AFTER this
 * migration has run, or existing clients will lose access to their own
 * private fields before the data has moved.
 */

import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { initializeApp } from "firebase-admin/app";

initializeApp();

const db = getFirestore();

const PRIVATE_FIELDS = [
  "email",
  "phoneNumber",
  "dateOfBirth",
  "fcmToken",
] as const;

const PAGE_SIZE = 500;
const BATCH_USERS = 200;

// Pulls the private fields out of a user document, dropping any that
// are absent. Keeps the which-fields-are-private knowledge in one
// place, next to PRIVATE_FIELDS, so main() only moves data.
function extractPrivateFields(
  userData: Record<string, unknown>
): Record<string, unknown> {
  const privateData: Record<string, unknown> = {};

  for (const field of PRIVATE_FIELDS) {
    if (userData[field] !== undefined) {
      privateData[field] = userData[field];
    }
  }

  return privateData;
}

// Walks every user document in pages, copying private fields into
// `userPrivate/{uid}` and deleting them from the user document.
async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");

  console.log(
    dryRun
      ? "Dry run: no writes will be performed."
      : "Migrating private fields users -> userPrivate."
  );

  let lastDoc: FirebaseFirestore.QueryDocumentSnapshot | undefined;
  let scanned = 0;
  let migrated = 0;
  let skipped = 0;

  for (;;) {
    let query = db
      .collection("users")
      .orderBy("__name__")
      .limit(PAGE_SIZE);

    if (lastDoc) {
      query = query.startAfter(lastDoc);
    }

    const snapshot = await query.get();

    if (snapshot.empty) {
      break;
    }

    for (let i = 0; i < snapshot.docs.length; i += BATCH_USERS) {
      const batchDocs = snapshot.docs.slice(i, i + BATCH_USERS);
      const batch = db.batch();
      let batchWrites = 0;

      for (const userDocument of batchDocs) {
        scanned += 1;
        const userData = userDocument.data();
        const privateData = extractPrivateFields(userData);

        if (Object.keys(privateData).length === 0) {
          skipped += 1;
          continue;
        }

        migrated += 1;

        if (dryRun) {
          continue;
        }

        batch.set(
          db.collection("userPrivate").doc(userDocument.id),
          {
            ...privateData,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );

        const deletions: Record<string, unknown> = {};
        for (const field of Object.keys(privateData)) {
          deletions[field] = FieldValue.delete();
        }
        batch.update(userDocument.ref, deletions);
        batchWrites += 1;
      }

      if (!dryRun && batchWrites > 0) {
        await batch.commit();
      }
    }

    lastDoc = snapshot.docs[snapshot.docs.length - 1];

    console.log(
      `Scanned ${scanned} users, ${migrated} to migrate, ` +
        `${skipped} already clean.`
    );

    if (snapshot.docs.length < PAGE_SIZE) {
      break;
    }
  }

  console.log(
    `Done. Scanned ${scanned} users, ${migrated} migrated, ` +
      `${skipped} skipped.`
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });
