import * as authService from "../services/authService";

export async function loginWithGoogle() {
  return authService.signInWithGoogle();
}

export async function logout() {
  return authService.signOut();
}