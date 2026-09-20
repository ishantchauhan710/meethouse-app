import { chatRequestService } from "../services";
import { ChatRequest } from "../types/db";

export function createChatRequest(
    receiverId: string,
    message: string
) {
    return chatRequestService.createChatRequest(
        receiverId,
        message
    );
}

export function acceptChatRequest(
    request: ChatRequest
) {
    return chatRequestService.acceptChatRequest(
        request
    );
}

export function updateChatRequest(
    id: string,
    data: Parameters<
        typeof chatRequestService.updateChatRequest
    >[1]
) {
    return chatRequestService.updateChatRequest(
        id,
        data
    );
}

export function deleteChatRequest(
    id: string
) {
    return chatRequestService.deleteChatRequest(id);
}

export function getReceivedChatRequests() {
    return chatRequestService.getReceivedChatRequests();
}

export function getSentChatRequests() {
    return chatRequestService.getSentChatRequests();
}

export function hasPendingChatRequest(
    otherUserId: string
) {
    return chatRequestService.hasPendingChatRequest(
        otherUserId
    );
}

export function hasAcceptedChatRequest(
    otherUserId: string
) {
    return chatRequestService.hasAcceptedChatRequest(
        otherUserId
    );
}

export function getChatStatus(
    targetUserId: string
) {
    return chatRequestService.getChatStatus(
        targetUserId
    );
}

export function invalidateChatStatusCache(
    targetUserId: string
) {
    return chatRequestService.invalidateChatStatusCache(
        targetUserId
    );
}

export function setChatStatusCache(
    targetUserId: string,
    result: Parameters<
        typeof chatRequestService.setChatStatusCache
    >[1]
) {
    return chatRequestService.setChatStatusCache(
        targetUserId,
        result
    );
}