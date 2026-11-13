import { HttpsError } from "firebase-functions/v2/https";

/**
 * Shared callable guard: returns the caller's Firebase UID, rejecting
 * unauthenticated calls. Every callable starts here so no handler runs
 * without a verified user. The message is overridable only to preserve
 * one caller's existing wording.
 */
export function requireAuthenticatedUid(
  request: { auth?: { uid: string } | null },
  message = "Authentication required."
): string {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", message);
  }

  return request.auth.uid;
}
