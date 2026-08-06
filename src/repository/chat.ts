import { chatService } from "../services";
import { Chat } from "../types/db";

export async function createChat(
    chat: Omit<Chat, "id" | "createdAt" | "updatedAt">
) {
    return chatService.createChat(chat);
}

export async function getChats() {
    return chatService.getChats();
}

export async function updateChat(
    id: string,
    data: Partial<
        Omit<
            Chat,
            | "id"
            | "user1Id"
            | "user2Id"
            | "createdAt"
            | "updatedAt"
        >
    >
) {
    return chatService.updateChat(id, data);
}

export async function deleteChat(id: string) {
    return chatService.deleteChat(id);
}

export async function setTyping(chatId: string, typing: boolean) {
    return chatService.setTyping(chatId, typing);
}