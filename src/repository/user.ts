import { userService } from "../services";
import { User } from "../types/db";

export function getUser(id: string) {
  return userService.getUser(id);
}

export function createUser(user: Omit<User, "uid" | "createdAt" | "updatedAt">) {
  return userService.createUser(user);
}

export function updateUser(
  id: string,
  data: Partial<User>
) {
  return userService.updateUser(id, data);
}

export function userExists(id: string) {
  return userService.userExists(id);
}

export function getUsersByIds(ids: string[]) {
  return userService.getUsersByIds(ids);
}

export function removeUserFromCache(id: string) {
  userService.removeUserFromCache(id);
}

export function unblockUser(targetUserId: string) {
  return userService.unblockUser(targetUserId);
}

export function blockUser(targetUserId: string) {
  return userService.blockUser(targetUserId);
}

export function isUserBlocked(targetUserId: string) {
  return userService.isUserBlocked(targetUserId);
}

export function getBlockedUsers() {
  return userService.getBlockedUsers();
}