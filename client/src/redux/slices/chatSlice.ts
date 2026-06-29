import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Chat, Message } from '../../types';

interface ChatState {
  chats: Chat[];
  activeChatId: string | null;
  messages: { [chatId: string]: Message[] };
  typingStatus: { [chatId: string]: { [userId: string]: boolean } };
  onlineUsers: { [userId: string]: { status: string; lastSeen?: string } };
}

const initialState: ChatState = {
  chats: [],
  activeChatId: null,
  messages: {},
  typingStatus: {},
  onlineUsers: {},
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setChats: (state, action: PayloadAction<Chat[]>) => {
      state.chats = action.payload;
    },
    setActiveChatId: (state, action: PayloadAction<string | null>) => {
      state.activeChatId = action.payload;
    },
    setMessages: (state, action: PayloadAction<{ chatId: string; messages: Message[] }>) => {
      state.messages[action.payload.chatId] = action.payload.messages;
    },
    addMessages: (state, action: PayloadAction<{ chatId: string; messages: Message[] }>) => {
      const existing = state.messages[action.payload.chatId] || [];
      const newMessages = action.payload.messages.filter(
        (nm) => !existing.some((em) => em.id === nm.id)
      );
      state.messages[action.payload.chatId] = [...existing, ...newMessages].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const { chatId } = action.payload;
      const existing = state.messages[chatId] || [];
      if (!existing.some((m) => m.id === action.payload.id)) {
        state.messages[chatId] = [...existing, action.payload].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }

      const chatIndex = state.chats.findIndex((c) => c.id === chatId);
      if (chatIndex !== -1) {
        const chat = state.chats[chatIndex];
        chat.lastMessage = action.payload;
        chat.updatedAt = action.payload.createdAt;
        
        if (state.activeChatId !== chatId) {
          chat.unreadCount += 1;
        }

        state.chats.splice(chatIndex, 1);
        state.chats.unshift(chat);
      }
    },
    clearChatUnreadCount: (state, action: PayloadAction<string>) => {
      const chat = state.chats.find((c) => c.id === action.payload);
      if (chat) {
        chat.unreadCount = 0;
      }
    },
    setTyping: (state, action: PayloadAction<{ chatId: string; userId: string; isTyping: boolean }>) => {
      const { chatId, userId, isTyping } = action.payload;
      if (!state.typingStatus[chatId]) {
        state.typingStatus[chatId] = {};
      }
      state.typingStatus[chatId][userId] = isTyping;
    },
    setPresence: (state, action: PayloadAction<{ userId: string; status: string; lastSeen?: string }>) => {
      const { userId, status, lastSeen } = action.payload;
      state.onlineUsers[userId] = { status, lastSeen };
      
      state.chats.forEach((chat) => {
        const member = chat.members.find((m) => m.id === userId);
        if (member) {
          member.status = status;
          member.lastSeen = lastSeen;
        }
      });
    },
    updateChat: (state, action: PayloadAction<Chat>) => {
      const index = state.chats.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.chats[index] = { ...state.chats[index], ...action.payload };
      } else {
        state.chats.unshift(action.payload);
      }
    },
  },
});

export const {
  setChats,
  setActiveChatId,
  setMessages,
  addMessages,
  addMessage,
  clearChatUnreadCount,
  setTyping,
  setPresence,
  updateChat,
} = chatSlice.actions;

export default chatSlice.reducer;
