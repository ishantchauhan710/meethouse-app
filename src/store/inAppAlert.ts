import { create } from "zustand";

export type InAppAlertType =
    | "location"
    | "call";

interface InAppAlertState {
    visible: boolean;
    type: InAppAlertType;
    title: string;
    message?: string;
    actionLabel?: string;
    onAction?: (() => void) | null;
    redirectionUrl?: string;

    show: (params: {
        type?: InAppAlertType;
        title: string;
        message?: string;
        actionLabel?: string;
        onAction?: () => void;
        redirectionUrl?: string;
    }) => void;

    hide: () => void;
}

export const useInAppAlertStore = create<InAppAlertState>((set) => ({
    visible: false,
    type: "call",
    title: "Ongoing Call",
    message: '',
    actionLabel: undefined,
    onAction: null,
    redirectionUrl: undefined,

    show: ({
        type = "call",
        title,
        message,
        actionLabel,
        onAction,
        redirectionUrl
    }) =>
        set({
            visible: true,
            type,
            title,
            message,
            actionLabel,
            onAction: onAction ?? null,
            redirectionUrl
        }),

    hide: () =>
        set({
            visible: false,
            onAction: null,
        }),
}));