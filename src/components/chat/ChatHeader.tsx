import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";
import UserAvatar from "./UserAvatar";

import { User } from "@/src/types/db";

type Props = {
    user?: User;
};

export default function ChatHeader({
    user,
}: Props) {
    return (
        <HStack className="items-center  border-b border-neutral-200 px-6 py-4 dark:border-border">
            <UserAvatar
                image={user?.profilePictureUrl}
                size={42}
                online={user?.online}
            />

            <VStack gap="sm" className="flex  justify-center">
                <Text className="font-semibold">
                    {user?.displayName}
                </Text>

                <Text className="text-xs text-neutral-500">
                    {user?.online
                        ? "Online"
                        : "Offline"}
                </Text>
            </VStack>
        </HStack>
    );
}