import * as authService from "@/src/services/auth";

export function login() {
  return authService.loginWithGoogle();
}

export function logout() {
  return authService.logout();
}

export function subscribe(
  callback: Parameters<typeof authService.subscribeToAuth>[0]
) {
  return authService.subscribeToAuth(callback);
}

export function getCurrentUser() {
  return authService.getCurrentUser();
}