import { authService } from "../services";

export function loginWithGoogle() {
  return authService.loginWithGoogle();
}

export function loginWithPhone(phoneNumber: string) {
  return authService.loginWithPhone(phoneNumber);
}

export function confirmPhoneOtp(
  confirmation: Parameters<typeof authService.confirmPhoneOtp>[0],
  code: string
) {
  return authService.confirmPhoneOtp(confirmation, code);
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