import { couponService } from "../services";
import { CouponType } from "../types/db";

export function createCoupon(
    userId: string,
    type: CouponType,
) {
    return couponService.createCoupon(
        userId,
        type,
    );
}

export function getCoupon(
    code: string,
) {
    return couponService.getCoupon(code);
}

export function getUserCoupons(
    userId: string,
) {
    return couponService.getUserCoupons(userId);
}

export function redeemCoupon(
    code: string,
) {
    return couponService.redeemCoupon(code);
}