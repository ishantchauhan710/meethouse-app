import { userService } from "../services";
import { User } from "../types/db";

export function getUser(id: string, notify?: boolean) {
  return userService.getUser(id, notify);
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

export function isChatArchived(chatId: string) {
  return userService.isChatArchived(chatId);
}

export function archiveChat(chatId: string) {
  return userService.archiveChat(chatId);
}

export function unarchiveChat(chatId: string) {
  return userService.unarchiveChat(chatId);
}

export function generateReferralId(userId: string) {
  return userService.generateReferralId(userId);
}