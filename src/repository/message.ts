import { messageService } from "../services";
import { Message } from "../types/db";

export function sendMessage(
  chatId: string,
  text: string
) {
  return messageService.sendMessage(chatId, text);
}

export function getMessages(
  chatId: string,
  pageSize?: number
) {
  return messageService.getMessages(
    chatId,
    pageSize
  );
}

export function getMoreMessages(
  chatId: string,
  lastMessage: Message,
  pageSize?: number
) {
  return messageService.getMoreMessages(
    chatId,
    lastMessage,
    pageSize
  );
}

export function listenMessages(
  chatId: string,
  callback: (messages: Message[]) => void
) {
  return messageService.listenMessages(
    chatId,
    callback
  );
}

export function markChatAsRead(
  chatId: string
) {
  return messageService.markChatAsRead(chatId);
}