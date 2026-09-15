import { profileVisitService } from "../services";

export function getProfileVisit(
    visitorId: string,
    profileOwnerId: string,
) {
    return profileVisitService.getProfileVisit(
        visitorId,
        profileOwnerId,
    );
}

export function createProfileVisit(
    profileOwnerId: string,
) {
    return profileVisitService.createProfileVisit(
        profileOwnerId,
    );
}

export function getProfileVisitsReceived(
    profileOwnerId: string,
) {
    return profileVisitService.getProfileVisitsReceived(
        profileOwnerId,
    );
}

export function getProfileVisitsMade(
    visitorId: string,
) {
    return profileVisitService.getProfileVisitsMade(
        visitorId,
    );
}

export function profileVisitExists(
    visitorId: string,
    profileOwnerId: string,
) {
    return profileVisitService.profileVisitExists(
        visitorId,
        profileOwnerId,
    );
}

export function deleteProfileVisit(
    visitorId: string,
    profileOwnerId: string,
) {
    return profileVisitService.deleteProfileVisit(
        visitorId,
        profileOwnerId,
    );
}