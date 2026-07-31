import { useTheme } from "@/src/providers/ThemeProvider";
import { User } from "@/src/types/user";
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

const DEFAULT_MESSAGE = (name: string) =>
  `Hey ${name}! I'm also a big coffee lover ☕️

Would love to grab a coffee sometime and connect!`;

const MeetRequestBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  ({ user, onSend }, ref) => {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const [message, setMessage] = useState("");

    useImperativeHandle(ref, () => ({
      present: () => {
        if (user) {
        //   setMessage(DEFAULT_MESSAGE(user.displayName));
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
        <VStack gap="lg">
          <VStack>
            <Text className="text-3xl font-semibold">
              Send Meet Request
            </Text>

            {!!user && (
              <Text className="mt-1 text-lg text-muted-foreground">
                to {user.displayName}
              </Text>
            )}
          </VStack>

          <TextField
            label="Include a note (optional)"
            value={message}
            onChangeText={setMessage}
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

          <Button onPress={handleSend}>
            Send Request
          </Button>
        </VStack>
      </AppBottomSheet>
    );
  }
);

MeetRequestBottomSheet.displayName = "MeetRequestBottomSheet";

export default MeetRequestBottomSheet;