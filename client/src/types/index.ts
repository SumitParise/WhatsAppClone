export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  bio: string;
  avatarUrl: string;
  status: string;
  lastSeen?: string;
}

export interface Reaction {
  userId: string;
  username: string;
  reaction: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: number;
  status: number;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  parentMessageId?: string;
  parentMessageContent?: string;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  reactions: Reaction[];
}

export interface Chat {
  id: string;
  name: string;
  isGroup: boolean;
  groupDescription: string;
  groupAvatarUrl: string;
  createdById?: string;
  updatedAt: string;
  role: string;
  isArchived: boolean;
  isPinned: boolean;
  isMuted: boolean;
  unreadCount: number;
  lastMessage?: Message;
  members: User[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
