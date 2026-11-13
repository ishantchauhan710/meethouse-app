// Repository pass-throughs for the private-profile service.
import { userPrivateService } from "../services";
import { UserPrivate } from "../types/db";

export function getUserPrivate(
    userId: string,
) {
    return userPrivateService.getUserPrivate(userId);
}

export function updateUserPrivate(
    userId: string,
    data: Partial<UserPrivate>,
) {
    return userPrivateService.updateUserPrivate(userId, data);
}

export function removeFcmToken(
    userId: string,
) {
    return userPrivateService.removeFcmToken(userId);
}
