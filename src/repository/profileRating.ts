import { profileRatingService } from "../services";

export function createOrUpdateProfileRating(
    givenTo: string,
    criteria1: number,
    criteria2: number,
    criteria3: number,
    criteria4: number,
    criteria5: number,
    criteria6: number,
    criteria7: number,
    criteria8: number,
    criteria9: number,
    criteria10: number,
) {
    return profileRatingService.createOrUpdateProfileRating(
        givenTo,
        criteria1,
        criteria2,
        criteria3,
        criteria4,
        criteria5,
        criteria6,
        criteria7,
        criteria8,
        criteria9,
        criteria10,
    );
}

export function getProfileRating(
    givenBy: string,
    givenTo: string,
) {
    return profileRatingService.getProfileRating(
        givenBy,
        givenTo,
    );
}