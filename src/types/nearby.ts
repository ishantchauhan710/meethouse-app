import { UserPresence } from "./presence";
import { User } from "./user";

export interface NearbyUser {
  user: User;
  presence: UserPresence;
}