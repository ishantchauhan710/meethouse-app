import { Image } from "expo-image";
import React, { memo } from "react";
import Pressable from "./Pressable";

type SignInWithGoogleProps = {
  onPress?: () => void;
  disabled?: boolean;
};

const BUTTON_WIDTH = 228; // 175 * 1.3
const BUTTON_HEIGHT = 52; // 40 * 1.3

function SignInWithGoogle({
  onPress,
  disabled = false,
}: SignInWithGoogleProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className="items-center active:opacity-90"
    >
      <Image
        source={require("@/assets/images/google-sign-in.png")}
        contentFit="contain"
        style={{
          width: BUTTON_WIDTH,
          height: BUTTON_HEIGHT,
        }}
        cachePolicy="memory-disk"
      />
    </Pressable>
  );
}

export default memo(SignInWithGoogle);