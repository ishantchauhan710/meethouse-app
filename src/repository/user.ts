import * as userService from "../services/user";
import { User } from "../types/user";

export function getUser(id: string) {
  return userService.getUser(id);
}

export function createUser(user: User) {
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