import { initializeFirebase } from "./db/firebase";

export function initializeServices() {
    initializeFirebase();
}