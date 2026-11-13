// RevenueCat webhook endpoint. Grants and revokes premium from
// verified purchase events only; the shared secret is checked on
// every request, and redeliveries are idempotent.
import { timingSafeEqual } from "node:crypto";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

import { db } from "../firebase";

// Configure this secret with:
//   firebase functions:secrets:set REVENUECAT_WEBHOOK_SECRET
// and set the same value as the webhook authorization header in the
// RevenueCat dashboard. The client identifies itself to RevenueCat
// with the Firebase UID (Purchases.logIn), so `app_user_id` is the
// UID whose premium status this webhook updates.
const REVENUECAT_WEBHOOK_SECRET = defineSecret(
  "REVENUECAT_WEBHOOK_SECRET"
);

const GRANT_EVENTS = new Set([
  "INITIAL_PURCHASE",
  "RENEWAL",
  "UNCANCELLATION",
  "NON_RENEWING_PURCHASE",
]);

const REVOKE_EVENTS = new Set(["CANCELLATION", "EXPIRATION"]);

// Constant-time secret comparison: a plain === would leak the
// secret's prefix length through timing.
function secretsMatch(provided: string, expected: string): boolean {
  if (!expected) {
    return false;
  }

  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

// Makes a store transaction id safe as a Firestore document id,
// so a crafted id cannot escape the purchases collection.
function sanitizeDocId(raw: string): string {
  return raw.replace(/[^A-Za-z0-9._-]/g, "_");
}

/**
 * RevenueCat webhook. Verifies the shared-secret Authorization header,
 * then grants or revokes premium from verified purchase events. This
 * replaces the client-side premium sync, which never ran: the call
 * site was commented out, so paying users got nothing, and any client
 * could have granted itself premium. Purchase documents are keyed by
 * the store transaction id, so redeliveries are idempotent.
 */
export const revenueCatWebhook = onRequest(
  {
    region: "asia-south2",
    secrets: [REVENUECAT_WEBHOOK_SECRET],
  },
  async (request, response) => {
    if (request.method !== "POST") {
      response.status(405).send("Method not allowed.");
      return;
    }

    const authHeader = request.get("authorization") ?? "";
    const provided = authHeader.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : "";

    if (!secretsMatch(provided, REVENUECAT_WEBHOOK_SECRET.value())) {
      response.status(401).send("Unauthorized.");
      return;
    }

    const event = request.body?.event;
    const type = event?.type;
    const appUserId = event?.app_user_id;

    if (
      typeof type !== "string" ||
      typeof appUserId !== "string" ||
      !appUserId
    ) {
      response.status(400).send("Malformed event.");
      return;
    }

    if (!GRANT_EVENTS.has(type) && !REVOKE_EVENTS.has(type)) {
      console.log(`Ignoring RevenueCat event ${type}.`);
      response.status(200).send({ received: true });
      return;
    }

    const userRef = db.collection("users").doc(appUserId);
    const userSnapshot = await userRef.get();

    if (!userSnapshot.exists) {
      // Unknown app_user_id (for example an anonymous RevenueCat ID
      // from before logIn adoption). Acknowledge so RevenueCat does
      // not retry a payload that can never succeed.
      console.log(`RevenueCat event ${type} for unknown user.`);
      response.status(200).send({ received: true });
      return;
    }

    if (GRANT_EVENTS.has(type)) {
      const transactionId = event.store_transaction_id;
      const productId = event.product_id;
      const purchasedAtMs = event.purchased_at_ms;
      const expirationAtMs = event.expiration_at_ms;

      if (typeof transactionId !== "string" || !transactionId) {
        response.status(400).send("Missing store transaction id.");
        return;
      }

      const purchaseRef = db
        .collection("purchases")
        .doc(`rc_${sanitizeDocId(transactionId)}`);
      const purchaseSnapshot = await purchaseRef.get();

      if (purchaseSnapshot.exists) {
        response.status(200).send({ received: true, duplicate: true });
        return;
      }

      const purchasedOn = Timestamp.fromDate(
        new Date(purchasedAtMs ?? Date.now())
      );
      const expiresOn =
        typeof expirationAtMs === "number"
          ? Timestamp.fromDate(new Date(expirationAtMs))
          : null;

      const batch = db.batch();
      batch.set(purchaseRef, {
        id: purchaseRef.id,
        userId: appUserId,
        productId: typeof productId === "string" ? productId : "",
        transactionId,
        platform: event.store === "APP_STORE" ? "ios" : "android",
        purchasedOn,
        expiresOn,
        status: "active",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      batch.update(userRef, {
        hasPremium: true,
        premiumActivatedOn: purchasedOn,
        premiumExpiresOn: expiresOn,
        updatedAt: FieldValue.serverTimestamp(),
      });
      await batch.commit();

      console.log(`Premium granted for RevenueCat event ${type}.`);
      response.status(200).send({ received: true });
      return;
    }

    // CANCELLATION / EXPIRATION
    await userRef.update({
      hasPremium: false,
      updatedAt: FieldValue.serverTimestamp(),
    });

    console.log(`Premium revoked for RevenueCat event ${type}.`);
    response.status(200).send({ received: true });
  }
);
