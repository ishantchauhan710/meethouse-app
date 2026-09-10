import React, {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useState,
} from "react";
import {
    BackHandler,
    Modal,
    Pressable,
    View,
} from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import Text from "./Text";

export type ConfirmationDialogRef = {
    present: () => void;
    dismiss: () => void;
    forceDismiss: () => void;
};

type Props = {
    title: string;
    description?: string;

    actionText: string;
    cancelText?: string;

    onAction?: () => void;
    onCancel?: () => void;
    onDismiss?: () => void;

    actionVariant?: "default" | "danger";

    /**
     * Show immediately without calling present().
     */
    alwaysOpen?: boolean;

    /**
     * Prevent dismissal through:
     * - Backdrop press
     * - Android back button
     * - dismiss()
     */
    disableDismiss?: boolean;
};

const ConfirmationDialog = forwardRef<
    ConfirmationDialogRef,
    Props
>(
    (
        {
            title,
            description,
            actionText,
            cancelText = "Cancel",
            onAction,
            onCancel,
            onDismiss,
            actionVariant = "default",
            alwaysOpen = false,
            disableDismiss = false,
        },
        ref
    ) => {
        const theme = useTheme();

        const [visible, setVisible] =
            useState(alwaysOpen);

        useEffect(() => {
            setVisible(alwaysOpen);
        }, [alwaysOpen]);

        const forceDismiss = () => {
            setVisible(false);
            onDismiss?.();
        };

        const dismiss = () => {
            if (disableDismiss) return;

            forceDismiss();
        };

        const present = () => {
            setVisible(true);
        };

        useImperativeHandle(ref, () => ({
            present,
            dismiss,
            forceDismiss,
        }));

        useEffect(() => {
            const subscription =
                BackHandler.addEventListener(
                    "hardwareBackPress",
                    () => {
                        if (!visible) return false;

                        if (disableDismiss) {
                            return true;
                        }

                        dismiss();
                        return true;
                    }
                );

            return () =>
                subscription.remove();
        }, [visible, disableDismiss]);

        const handleCancel = () => {
            if (disableDismiss) return;

            onCancel?.();
            forceDismiss();
        };

        const handleAction = () => {
            onAction?.();
            forceDismiss();
        };

        if (!visible) return null;

        return (
            <Modal
                transparent
                visible={visible}
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => {
                    if (!disableDismiss) {
                        dismiss();
                    }
                }}
            >
                <View className="flex-1 items-center justify-center px-6">
                    {/* Backdrop */}
                    <Pressable
                        className="absolute inset-0 bg-black/50"
                        disabled={disableDismiss}
                        onPress={dismiss}
                    />

                    {/* Dialog */}
                    <View
                        className="w-full overflow-hidden rounded-[24px]"
                        style={{
                            backgroundColor: theme.card,
                            maxWidth: 400,
                        }}
                    >
                        {/* Content */}
                        <View className="items-center px-6 pb-5 pt-7">
                            <Text className="text-center text-[20px] font-semibold leading-7">
                                {title}
                            </Text>

                            {description && (
                                <Text className="mt-2.5 text-center text-[15px] leading-[21px] text-muted-foreground">
                                    {description}
                                </Text>
                            )}
                        </View>

                        {/* Actions */}
                        <View className="border-t border-border">
                            <Pressable
                                onPress={handleAction}
                                className="items-center border-b border-border py-4 active:bg-muted"
                            >
                                <Text
                                    className={`text-[17px] font-semibold ${
                                        actionVariant ===
                                        "danger"
                                            ? "text-destructive"
                                            : "text-primary"
                                    }`}
                                >
                                    {actionText}
                                </Text>
                            </Pressable>

                            {cancelText && (
                                <Pressable
                                    onPress={handleCancel}
                                    className="items-center py-4 active:bg-muted"
                                >
                                    <Text className="text-[17px] font-medium">
                                        {cancelText}
                                    </Text>
                                </Pressable>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>
        );
    }
);

ConfirmationDialog.displayName =
    "ConfirmationDialog";

export default ConfirmationDialog;