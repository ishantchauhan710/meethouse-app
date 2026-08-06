import { create } from "zustand";

import { ChatRequest } from "../types/db";

type ChatRequestStore = {
    requests: ChatRequest[];

    setRequests: (
        requests: ChatRequest[]
    ) => void;

    addOrUpdateRequest: (
        request: ChatRequest
    ) => void;

    removeRequest: (
        requestId: string
    ) => void;

    clear: () => void;
};

export const useChatRequestStore =
    create<ChatRequestStore>((set) => ({
        requests: [],

        setRequests: (requests) =>
            set({ requests }),

        addOrUpdateRequest: (request) =>
            set((state) => {
                const index =
                    state.requests.findIndex(
                        (r) => r.id === request.id
                    );

                if (index === -1) {
                    return {
                        requests: [
                            request,
                            ...state.requests,
                        ],
                    };
                }

                const requests = [
                    ...state.requests,
                ];

                requests[index] = request;

                return { requests };
            }),

        removeRequest: (requestId) =>
            set((state) => ({
                requests:
                    state.requests.filter(
                        (r) => r.id !== requestId
                    ),
            })),

        clear: () =>
            set({
                requests: [],
            }),
    }));