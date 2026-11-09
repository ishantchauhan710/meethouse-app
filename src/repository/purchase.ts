import { Timestamp } from "@react-native-firebase/firestore";
import { purchaseService } from "../services";

export function giveUserPremium(
    productId: string,
    transactionId: string,
    platform: "ios" | "android",
    purchasedOn: Timestamp,
    expiresOn: Timestamp | null,
) {
    return purchaseService.giveUserPremium(
        productId,
        transactionId,
        platform,
        purchasedOn,
        expiresOn,
    );
}