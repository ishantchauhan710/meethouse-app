import { LocatedUser } from "../types/app";
import { User, UserLocation } from "../types/db";

export function createLocatedUser(
    user: User,
    location: UserLocation
): LocatedUser {
    return {
        user,
        location,
    };
}