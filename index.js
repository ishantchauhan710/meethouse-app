import {
    getMessaging,
    setBackgroundMessageHandler,
} from "@react-native-firebase/messaging";

// Background notifications
setBackgroundMessageHandler(
  getMessaging(),
  async remoteMessage => {
    console.log(
      "Background message received",
      remoteMessage
    );
  }
);

import "expo-router/entry";

