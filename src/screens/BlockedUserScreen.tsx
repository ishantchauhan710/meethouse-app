import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import { FlatList, View } from "react-native";

import BlockedUserListItem from "../components/chat/BlockedUserListItem";
import AppScreen from "../components/ui/AppScreen";
import ConfirmationDialog, {
    ConfirmationDialogRef,
} from "../components/ui/ConfirmationDialog";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { Image } from "expo-image";
import { userRepository } from "../repository";
import { User } from "../types/db";

export default function BlockedUsersScreen() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    const [selectedUser, setSelectedUser] =
        useState<User | null>(null);

    const dialogRef =
        useRef<ConfirmationDialogRef>(null);

    const loadBlockedUsers = useCallback(async () => {
        try {
            setLoading(true);

            const blockedUsers =
                await userRepository.getBlockedUsers();

            setUsers(blockedUsers);
        } catch (error) {
            console.error(
                "Failed to load blocked users:",
                error
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadBlockedUsers();
    }, [loadBlockedUsers]);

    const openUnblockDialog = (user: User) => {
        setSelectedUser(user);
        dialogRef.current?.present();
    };

    const handleUnblock = async () => {
        if (!selectedUser) return;

        const userId = selectedUser.id;

        try {
            await userRepository.unblockUser(userId);

            // Remove immediately from the list
            setUsers(current =>
                current.filter(
                    user => user.id !== userId
                )
            );
        } catch (error) {
            console.error(
                "Failed to unblock user:",
                error
            );
        } finally {
            setSelectedUser(null);
        }
    };

    return (
        <AppScreen scrollable={false} showHeader showBackButton>
            <VStack className="flex-1">
                {/* Header */}
                <View>
                    <Text className="text-2xl font-bold text-foreground">
                        Blocked People
                    </Text>

                    {users.length > 0 && (
                        <Text className="mt-1 text-base text-muted-foreground">
                            People you have blocked
                        </Text>
                    )}
                </View>

                {/* Users */}
                <FlatList
                    data={users}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingBottom: 24,
                    }}
                    renderItem={({ item }) => (
                        <BlockedUserListItem
                            image={
                                item.profilePictureUrl
                            }
                            name={item.displayName}
                            onUnblock={() =>
                                openUnblockDialog(item)
                            }
                        />
                    )}
                    ListEmptyComponent={
                        !loading ? (
                            <VStack
                                align="center"
                                justify="center"
                                className="flex-1 px-10 pb-20"
                            >
                                <Image
                                    source={require("@/assets/images/app/blocklist_blank.png")}
                                    contentFit="contain"
                                    style={{
                                        width: 160,
                                        height: 160,
                                        marginBottom: 20,
                                    }}
                                />

                                <Text className="text-center text-[16px] font-medium text-foreground">
                                    No blocked people
                                </Text>

                                <Text className="mt-2 max-w-[260px] text-center text-[13px] leading-[19px] text-muted-foreground">
                                    People you block will
                                    appear here.
                                </Text>
                            </VStack>
                        ) : null
                    }
                />

                {/* Unblock Confirmation */}
                <ConfirmationDialog
                    ref={dialogRef}
                    title="Unblock person?"
                    description={
                        selectedUser
                            ? `Are you sure you want to unblock ${selectedUser.displayName}?`
                            : undefined
                    }
                    actionText="Unblock"
                    cancelText="Cancel"
                    actionVariant="default"
                    onAction={handleUnblock}
                    onCancel={() =>
                        setSelectedUser(null)
                    }
                    onDismiss={() =>
                        setSelectedUser(null)
                    }
                />
            </VStack>
        </AppScreen>
    );
}