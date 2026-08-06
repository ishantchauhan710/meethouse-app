import { messageService } from "../services";
import { Message } from "../types/db";

export async function createMessage(
    chatId: string,
    message: Omit<Message, "id" | "createdAt" | "updatedAt">
): Promise<Message> {
    return messageService.createMessage(chatId, message);
}

export async function getMessages(
    chatId: string
): Promise<Message[]> {
    return messageService.getMessages(chatId);
}

export async function getUnreadMessages(
    chatId: string
): Promise<Message[]> {
    return messageService.getUnreadMessages(chatId);
}

export async function updateMessage(
    chatId: string,
    id: string,
    data: Partial<
        Omit<
            Message,
            "id" | "senderId" | "createdAt" | "updatedAt"
        >
    >
): Promise<void> {
    return messageService.updateMessage(
        chatId,
        id,
        data
    );
}

export async function markMessageSeen(
    chatId: string,
    id: string
): Promise<void> {
    return messageService.markMessageSeen(
        chatId,
        id
    );
}

export async function deleteMessage(
    chatId: string,
    id: string
): Promise<void> {
    return messageService.deleteMessage(
        chatId,
        id
    );
}


export async function markAllMessagesSeen(
    chatId: string
): Promise<void> {
    return messageService.markAllMessagesSeen(chatId);
}