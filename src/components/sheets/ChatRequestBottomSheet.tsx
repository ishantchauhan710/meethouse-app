import { useTheme } from "@/src/providers/ThemeProvider";
import { User } from "@/src/types/db";
import { verifyPremium } from "@/src/util/premium";
import { Ionicons } from "@expo/vector-icons";
import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import AppBottomSheet, {
  AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";
import TextField from "../ui/TextField";

interface Props {
  user?: User | null;
  onSend: (message: string) => void;
}

const ChatRequestBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  ({ user, onSend }, ref) => {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const [message, setMessage] = useState("");

    useImperativeHandle(ref, () => ({
      present: () => {
        if (user) {
          setMessage(`Hi ${user.displayName}! I'd love to connect and get to know you.`);
        }

        sheetRef.current?.present();
      },
      dismiss: () => sheetRef.current?.dismiss(),
      forceDismiss: () => sheetRef.current?.forceDismiss?.(),
    }));

    function handleSend() {
      onSend(message.trim());
      sheetRef.current?.dismiss();
    }

    const theme = useTheme();

    return (
      <AppBottomSheet ref={sheetRef} minHeight={520}>
        <VStack gap="md">
          <VStack>
            <Text className="text-2xl font-semibold">
              Send Chat Request
            </Text>

            {!!user && (
              <Text className="mt-1 text-lg text-muted-foreground">
                To {user.displayName}{":"}
              </Text>
            )}
          </VStack>

          <TextField
            label="Include a note"
            value={message}
            onFocus={() => {
              if(!verifyPremium()) return;
            }}
            onChangeText={(text) => {
              if (!verifyPremium()) return;
                setMessage(text);
            }}
            multiline
            numberOfLines={5}
            maxLength={200}
            placeholder="Write something nice..."
          />

          <VStack gap="md">
            <HStack gap="md" className="items-start">
              <Ionicons
                name="notifications-outline"
                size={20}
                color={theme.accent}
              />

              <Text className="flex-1 text-sm text-muted-foreground">
                They'll be notified about your request.
              </Text>
            </HStack>

            <HStack gap="md" className="items-start">
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={20}
                color={theme.accent}
              />

              <Text className="flex-1 text-sm text-muted-foreground">
                If accepted, you can start chatting instantly.
              </Text>
            </HStack>
          </VStack>

          <Button disabled={!message || message.trim().length === 0} onPress={handleSend}>
            Send Request
          </Button>
        </VStack>
      </AppBottomSheet>
    );
  }
);

ChatRequestBottomSheet.displayName = "ChatRequestBottomSheet";

export default ChatRequestBottomSheet;