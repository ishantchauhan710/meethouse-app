import { rewardService } from "../services";
import { RewardType } from "../types/db";

export function createReward(
    userId: string,
    type: RewardType,
    title: string,
    description: string,
) {
    return rewardService.createReward(
        userId,
        type,
        title,
        description,
    );
}

export function getRewards(
    userId: string,
) {
    return rewardService.getRewards(userId);
}

export function giveReferralPoints(rewardId: string) {
    return rewardService.giveReferralPoints(rewardId);
}