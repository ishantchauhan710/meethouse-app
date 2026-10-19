import { User } from "../types/db";


export function calculateProfileCompletionPercent(user: Partial<User>): number {
    const fields = [
        { score: 40 }, // Default completion score

        {
            score: Math.min(user.profilePictureUrls?.length ?? 0, 6) * 5,
        }, // Additional photos: max 30%

        {
            completed: Boolean(user.occupation?.trim()),
            score: 3,
        },
        {
            completed: (user.interests?.length ?? 0) > 0,
            score: 6,
        },
        {
            completed: (user.lookingFor?.length ?? 0) > 0,
            score: 3,
        },
        {
            completed: Boolean(user.zodiac),
            score: 2,
        },
        {
            completed: (user.languages?.length ?? 0) > 0,
            score: 3,
        },
        {
            completed: Boolean(user.religiousBelief),
            score: 1,
        },
        {
            completed: (user.vibes?.length ?? 0) > 0,
            score: 2,
        },
        {
            completed: Boolean(user.meetupFrequency),
            score: 2,
        },
        {
            completed: (user.meetupPlaces?.length ?? 0) > 0,
            score: 8,
        },
    ];

    const percentage = fields.reduce(
        (total, field) =>
            total +
            (!("completed" in field) || field.completed
                ? field.score
                : 0),
        0
    );

    return Math.min(percentage, 100);
}