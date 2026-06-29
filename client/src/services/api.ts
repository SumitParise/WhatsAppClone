import client from '../api/client';
import { AuthResponse, Chat, Message, User } from '../types';

export const authApi = {
  register: async (data: any): Promise<AuthResponse> => {
    const res = await client.post('/auth/register', data);
    return res.data;
  },
  login: async (data: any): Promise<AuthResponse> => {
    const res = await client.post('/auth/login', data);
    return res.data;
  },
  logout: async (refreshToken: string): Promise<boolean> => {
    const res = await client.post('/auth/logout', { refreshToken });
    return res.data;
  },
  getProfile: async (): Promise<User> => {
    const res = await client.get('/users/profile');
    return res.data;
  },
  updateProfile: async (data: { username?: string; bio?: string; avatarUrl?: string }): Promise<User> => {
    const res = await client.put('/users/profile', data);
    return res.data;
  },
  getAllUsers: async (): Promise<User[]> => {
    const res = await client.get('/users');
    return res.data;
  },
};

export const chatApi = {
  getChats: async (): Promise<Chat[]> => {
    const res = await client.get('/chats');
    return res.data;
  },
  createChat: async (data: {
    targetUserId?: string;
    name?: string;
    isGroup: boolean;
    groupDescription?: string;
    groupAvatarUrl?: string;
    memberIds?: string[];
  }): Promise<Chat> => {
    const res = await client.post('/chats', data);
    return res.data;
  },
};

export const messageApi = {
  getMessages: async (chatId: string, skip = 0, take = 50): Promise<Message[]> => {
    const res = await client.get(`/messages/${chatId}?skip=${skip}&take=${take}`);
    return res.data;
  },
  sendMessage: async (data: {
    chatId: string;
    content: string;
    type: number;
    fileUrl?: string;
    fileName?: string;
    fileSize?: number;
    parentMessageId?: string;
  }): Promise<Message> => {
    const res = await client.post('/messages', data);
    return res.data;
  },
};

export const fileApi = {
  uploadFile: async (file: File): Promise<{ fileUrl: string; fileName: string; fileSize: number; contentType: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await client.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};
export default { authApi, chatApi, messageApi, fileApi };
