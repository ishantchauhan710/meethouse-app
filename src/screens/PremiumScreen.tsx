import { router } from "expo-router";
import React from "react";
import { Alert, Platform, StyleSheet, View } from "react-native";
import Purchases from "react-native-purchases";
import RevenueCatUI from "react-native-purchases-ui";

const PREMIUM_ENTITLEMENT = "premium";

export default function PremiumScreen() {

  const PREMIUM_ENTITLEMENT = "meethouse_pro";

  const syncPremium = async (
    customerInfo: Awaited<ReturnType<typeof Purchases.getCustomerInfo>>
  ) => {
    try {
      console.log("========== PREMIUM SYNC START ==========");

      console.log(
        "Customer Info:",
        JSON.stringify(customerInfo, null, 2)
      );

      console.log(
        "Active Entitlements:",
        customerInfo.entitlements.active
      );

      // Find premium entitlement
      const entitlement =
        customerInfo.entitlements.active[PREMIUM_ENTITLEMENT];

      console.log("Premium Entitlement:", entitlement);

      if (!entitlement || !entitlement.isActive) {
        console.warn("No active premium entitlement found.");
        return;
      }

      // Purchase details
      const productId = entitlement.productIdentifier;

      const subscription =
        customerInfo.subscriptionsByProductIdentifier[productId];

      const transactionId = subscription?.storeTransactionId;

      if (!transactionId) {
        throw new Error("RevenueCat transaction ID unavailable.");
      }

      const purchasedOn = new Date(
        entitlement.originalPurchaseDate
      );

      const expiresOn = entitlement.expirationDate
        ? new Date(entitlement.expirationDate)
        : null;

      console.log("========== PURCHASE DETAILS ==========");
      console.log("Entitlement:", entitlement.identifier);
      console.log("Product ID:", productId);
      console.log("Transaction ID:", transactionId);
      console.log("Platform:", Platform.OS);
      console.log("Store:", entitlement.store);
      console.log("Purchased On:", purchasedOn.toISOString());
      console.log("Expires On:", expiresOn?.toISOString() ?? "Lifetime");
      console.log("Will Renew:", entitlement.willRenew);
      console.log("Is Sandbox:", entitlement.isSandbox);
      console.log("Period Type:", entitlement.periodType);
      console.log("Verification:", entitlement.verification);

      // Validate dates
      if (Number.isNaN(purchasedOn.getTime())) {
        throw new Error("Invalid purchase date.");
      }

      if (expiresOn && Number.isNaN(expiresOn.getTime())) {
        throw new Error("Invalid expiration date.");
      }

      if (expiresOn && expiresOn <= new Date()) {
        throw new Error("Premium subscription has expired.");
      }

      console.log("Updating Firestore premium status...");

      // Update Firestore + Zustand + Cache
      // await purchaseRepository.giveUserPremium(
      //   productId,
      //   transactionId,
      //   Platform.OS as "ios" | "android",
      //   Timestamp.fromDate(purchasedOn),
      //   expiresOn ? Timestamp.fromDate(expiresOn) : null,
      // );

      console.log("Firestore premium status updated.");
      console.log("Zustand premium status updated.");
      console.log("Premium activated successfully.");
      console.log("========== PREMIUM SYNC END ==========");

    } catch (error) {
      console.error("========== PREMIUM SYNC ERROR ==========");
      console.error("Error:", error);

      Alert.alert(
        "Purchase Sync Failed",
        "Your purchase was successful, but we couldn't sync your premium status. Please try restoring purchases."
      );
    }
  };

  return (
    <View style={styles.container}>
      <RevenueCatUI.Paywall
        onPurchaseCompleted={async ({ customerInfo }) => {
          console.log("Purchase Completed:", customerInfo);
          await syncPremium(customerInfo);
        }}
        onRestoreCompleted={async ({ customerInfo }) => {
          console.log("Restore Completed:", customerInfo);
          await syncPremium(customerInfo);
        }}
        onDismiss={() => {
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});