import { chatService } from "../services";

export function getChatId(
  userAId: string,
  userBId: string
) {
  return chatService.getChatId(userAId, userBId);
}

export function getChat(chatId: string) {
  return chatService.getChat(chatId);
}

export function getChats() {
  return chatService.getChats();
}

export function getChatRequests() {
  return chatService.getChatRequests();
}

export function chatExists(otherUserId: string) {
  return chatService.chatExists(otherUserId);
}

export function sendChatRequest(
  receiverId: string,
  firstMessage: string
) {
  return chatService.sendChatRequest(
    receiverId,
    firstMessage
  );
}

export function acceptChatRequest(
  chatId: string
) {
  return chatService.acceptChatRequest(chatId);
}

export function declineChatRequest(
  chatId: string
) {
  return chatService.declineChatRequest(chatId);
}

export function cancelChatRequest(
  chatId: string
) {
  return chatService.cancelChatRequest(chatId);
}

export function deleteChat(chatId: string) {
  return chatService.deleteChat(chatId);
}

export function listenChats(
  callback: Parameters<
    typeof chatService.listenChats
  >[0]
) {
  return chatService.listenChats(callback);
}

export function listenChatRequests(
  callback: Parameters<
    typeof chatService.listenChatRequests
  >[0]
) {
  return chatService.listenChatRequests(callback);
}