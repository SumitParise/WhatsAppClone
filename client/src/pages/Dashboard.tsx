import React, { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Users,
  Sun,
  Moon,
  LogOut,
  Search,
  Paperclip,
  Smile,
  Send,
  MoreVertical,
  ChevronDown,
  CornerUpLeft,
  Trash,
  Check,
  CheckCheck,
  User,
  X,
  Paperclip as AttachmentIcon,
  Image as ImageIcon,
  FileText as FileIcon
} from 'lucide-react';

import { RootState } from '../redux/store';
import {
  setChats,
  setActiveChatId,
  setMessages,
  addMessage,
  clearChatUnreadCount,
  setPresence
} from '../redux/slices/chatSlice';
import { logout } from '../redux/slices/authSlice';
import { chatApi, messageApi, fileApi, authApi } from '../services/api';
import signalRService from '../services/signalr';

import Avatar from '../components/Avatar';
import NewChatModal from '../components/NewChatModal';
import CreateGroupModal from '../components/CreateGroupModal';
import ProfileDrawer from '../components/ProfileDrawer';
import RightDetailsPanel from '../components/RightDetailsPanel';
import { Message, Chat } from '../types';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { chats, activeChatId, messages, typingStatus, onlineUsers } = useSelector(
    (state: RootState) => state.chat
  );

  // Modals & Drawers State
  const [isNewChatOpen, setIsNewChatOpen] = React.useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = React.useState(false);

  // Search & Inputs
  const [chatSearch, setChatSearch] = React.useState('');
  const [messageInput, setMessageInput] = React.useState('');
  const [replyMessage, setReplyMessage] = React.useState<Message | null>(null);

  // Theme
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');

  // Attachment Dropdown
  const [showAttachMenu, setShowAttachMenu] = React.useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  const activeChat = chats.find((c) => c.id === activeChatId);
  const chatMessages = activeChatId ? messages[activeChatId] || [] : [];

  // Theme toggler
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme as 'light' | 'dark');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Initial Fetch Chats
  useEffect(() => {
    if (user) {
      chatApi.getChats().then((res) => {
        dispatch(setChats(res));
        // Join SignalR group for each chat
        res.forEach((chat) => {
          signalRService.joinChat(chat.id);
        });
      });
    }
  }, [user, dispatch]);

  // Handle Active Chat changes
  useEffect(() => {
    if (activeChatId && user) {
      dispatch(clearChatUnreadCount(activeChatId));
      messageApi.getMessages(activeChatId).then((res) => {
        dispatch(setMessages({ chatId: activeChatId, messages: res }));
      });
    }
    setReplyMessage(null);
  }, [activeChatId, dispatch, user]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleLogout = async () => {
    const token = localStorage.getItem('refreshToken');
    if (token) {
      await authApi.logout(token);
    }
    signalRService.disconnect();
    dispatch(logout());
  };

  // Send Message handler
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageInput.trim() || !activeChatId) return;

    const text = messageInput;
    setMessageInput('');

    // Trigger typing end immediately
    signalRService.sendTyping(activeChatId, false);

    try {
      const msg = await messageApi.sendMessage({
        chatId: activeChatId,
        content: text,
        type: 1, // Text = 1
        parentMessageId: replyMessage?.id,
      });

      dispatch(addMessage(msg));
      setReplyMessage(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Keyboard typing indicator trigger
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    if (!activeChatId) return;

    // Send typing status
    signalRService.sendTyping(activeChatId, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      signalRService.sendTyping(activeChatId, false);
    }, 2000);
  };

  // Media Attachment Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isImage: boolean) => {
    const file = e.target.files?.[0];
    if (!file || !activeChatId) return;

    setShowAttachMenu(false);
    try {
      const uploadRes = await fileApi.uploadFile(file);
      const baseUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api').replace('/api', '');
      const url = `${baseUrl}${uploadRes.fileUrl}`;

      const msg = await messageApi.sendMessage({
        chatId: activeChatId,
        content: isImage ? 'Sent an image' : `Shared file: ${uploadRes.fileName}`,
        type: isImage ? 2 : 5, // Image = 2, Document = 5
        fileUrl: url,
        fileName: uploadRes.fileName,
        fileSize: uploadRes.fileSize,
      });

      dispatch(addMessage(msg));
    } catch (err) {
      console.error('File upload failed:', err);
    }
  };

  // Date Separators formatting
  const formatDateSeparator = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'TODAY';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'YESTERDAY';
    } else {
      return date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  };

  const getRecipientUser = (chat: Chat) => {
    if (chat.isGroup) return null;
    return chat.members[0];
  };

  const isUserTypingInActiveChat = () => {
    if (!activeChatId) return false;
    const activeChatTyping = typingStatus[activeChatId] || {};
    return Object.keys(activeChatTyping).some((uid) => uid !== user?.id && activeChatTyping[uid]);
  };

  const filteredChats = chats.filter((c) =>
    c.name.toLowerCase().includes(chatSearch.toLowerCase())
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#eae6df] dark:bg-[#0a1014] text-[#111b21] dark:text-[#e9edef] relative">
      
      {/* 1. Profile Slide Drawer */}
      <ProfileDrawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />

      {/* 2. New Chat Modals */}
      <NewChatModal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} />
      <CreateGroupModal isOpen={isCreateGroupOpen} onClose={() => setIsCreateGroupOpen(false)} />

      {/* 3. Left Panel (Sidebar) */}
      <div className="w-[30%] min-w-[340px] max-w-[400px] h-full bg-white dark:bg-[#111b21] flex flex-col border-r border-[#e9edef] dark:border-[#222e35] shrink-0 z-10">
        
        {/* Header */}
        <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-4 py-3 flex items-center justify-between shrink-0">
          <button onClick={() => setIsProfileOpen(true)} className="cursor-pointer">
            <Avatar src={user?.avatarUrl} name={user?.username || 'Me'} size="sm" />
          </button>

          <div className="flex items-center gap-5 text-[#54656f] dark:text-[#aebac1]">
            <button onClick={toggleTheme} title="Toggle Dark/Light Mode" className="hover:text-emerald-500 transition-colors cursor-pointer">
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-yellow-400" />}
            </button>
            <button onClick={() => setIsCreateGroupOpen(true)} title="New Group" className="hover:text-emerald-500 transition-colors cursor-pointer">
              <Users className="w-5 h-5" />
            </button>
            <button onClick={() => setIsNewChatOpen(true)} title="New Chat" className="hover:text-emerald-500 transition-colors cursor-pointer">
              <MessageSquare className="w-5 h-5" />
            </button>
            <button onClick={handleLogout} title="Logout" className="hover:text-red-500 transition-colors cursor-pointer">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="p-2 bg-white dark:bg-[#111b21] border-b border-[#e9edef] dark:border-[#222e35] shrink-0">
          <div className="bg-[#f0f2f5] dark:bg-[#202c33] flex items-center px-4 py-1.5 rounded-lg border border-[#e9edef] dark:border-[#222e35]">
            <Search className="w-5 h-5 text-gray-400 mr-3 shrink-0" />
            <input
              type="text"
              placeholder="Search or start new chat"
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-sm text-[#111b21] dark:text-[#e9edef]"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#e9edef] dark:divide-[#222e35]">
          {filteredChats.map((chat) => {
            const isSelected = chat.id === activeChatId;
            const recipient = getRecipientUser(chat);
            const isOnline = recipient ? onlineUsers[recipient.id]?.status === 'Online' : false;

            return (
              <button
                key={chat.id}
                onClick={() => dispatch(setActiveChatId(chat.id))}
                className={`w-full p-3.5 flex items-center gap-3 transition-colors text-left cursor-pointer ${
                  isSelected ? 'bg-[#eaeebf]/20 dark:bg-[#2a3942]' : 'hover:bg-[#f0f2f5] dark:hover:bg-[#202c33]/40'
                }`}
              >
                <Avatar
                  src={chat.isGroup ? chat.groupAvatarUrl : recipient?.avatarUrl}
                  name={chat.name}
                  isOnline={isOnline}
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-[#111b21] dark:text-[#e9edef] truncate">
                      {chat.name}
                    </h4>
                    <span className="text-[10px] text-gray-400 select-none shrink-0 font-medium">
                      {chat.lastMessage
                        ? new Date(chat.lastMessage.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-gray-400 truncate flex-1 min-w-0 pr-2">
                      {chat.lastMessage ? chat.lastMessage.content : 'No messages yet'}
                    </p>
                    {chat.unreadCount > 0 && (
                      <span className="bg-[#00a884] text-white text-[11px] font-semibold w-5 h-5 rounded-full flex items-center justify-center shrink-0 shadow-sm shadow-[#00a884]/20 animate-pulse">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Active Chat Window / Main Area */}
      <div className="flex-1 h-full bg-[#f8f9fa] dark:bg-[#0b141a] flex flex-col min-w-0 relative">
        {activeChat ? (
          <>
            {/* Header */}
            <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-4 py-3 flex items-center justify-between border-b border-[#e9edef] dark:border-[#222e35] shrink-0 z-10 shadow-xs">
              <button
                onClick={() => setIsRightPanelOpen((prev) => !prev)}
                className="flex items-center gap-3 text-left cursor-pointer hover:opacity-85"
              >
                <Avatar
                  src={activeChat.isGroup ? activeChat.groupAvatarUrl : getRecipientUser(activeChat)?.avatarUrl}
                  name={activeChat.name}
                />
                <div>
                  <h4 className="font-semibold text-sm text-[#111b21] dark:text-[#e9edef] truncate">
                    {activeChat.name}
                  </h4>
                  <p className="text-[11px] text-[#00a884] truncate font-medium">
                    {isUserTypingInActiveChat()
                      ? 'typing...'
                      : activeChat.isGroup
                      ? `${activeChat.members.length} members`
                      : onlineUsers[getRecipientUser(activeChat)?.id || '']?.status || 'Offline'}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-4 text-[#54656f] dark:text-[#aebac1]">
                <button onClick={() => setIsRightPanelOpen((prev) => !prev)} className="hover:text-emerald-500 cursor-pointer">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Panel */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 relative bg-[#efeae2]">
              {/* WhatsApp background pattern */}
              <div className="wa-chat-bg absolute inset-0 -z-0 pointer-events-none" />

              {/* Message List */}
              <div className="relative z-10 space-y-4">
                {chatMessages.map((msg, index) => {
                  const isMe = msg.senderId === user?.id;
                  
                  // Calculate date separator
                  const prevMsg = index > 0 ? chatMessages[index - 1] : null;
                  const showSeparator = !prevMsg || new Date(prevMsg.createdAt).toDateString() !== new Date(msg.createdAt).toDateString();

                  return (
                    <React.Fragment key={msg.id}>
                      {showSeparator && (
                        <div className="flex justify-center my-4">
                          <span className="bg-white dark:bg-[#1f2c34] text-[11px] font-bold text-gray-400 px-3 py-1 rounded-md shadow-xs uppercase tracking-wider">
                            {formatDateSeparator(msg.createdAt)}
                          </span>
                        </div>
                      )}

                      <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[65%] rounded-xl px-3 py-2 shadow-md relative group select-text ${
                            isMe
                              ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef] rounded-tr-none'
                              : 'bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] rounded-tl-none'
                          }`}
                        >
                          {/* Sender name for groups */}
                          {activeChat.isGroup && !isMe && (
                            <p className="text-[11px] font-bold text-[#00a884] mb-1">
                              {msg.senderName}
                            </p>
                          )}

                          {/* Reply preview indicator */}
                          {msg.parentMessageContent && (
                            <div className="mb-2 p-2 bg-black/5 dark:bg-white/5 rounded border-l-4 border-[#00a884] text-xs max-w-full truncate text-[#667781] dark:text-[#8696a0]">
                              {msg.parentMessageContent}
                            </div>
                          )}

                          {/* Image Attachment */}
                          {msg.type === 2 && msg.fileUrl && (
                            <div className="mb-2 max-w-[280px] rounded-lg overflow-hidden border border-gray-100 dark:border-gray-800">
                              <img src={msg.fileUrl} alt="attachment" className="w-full h-auto object-cover max-h-[300px]" />
                            </div>
                          )}

                          {/* File / Doc Attachment */}
                          {msg.type === 5 && msg.fileUrl && (
                            <a
                              href={msg.fileUrl}
                              download={msg.fileName}
                              className="mb-2 flex items-center gap-3 p-2 bg-[#f0f2f5] dark:bg-[#111b21]/50 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                            >
                              <FileIcon className="w-8 h-8 text-[#00a884] shrink-0" />
                              <div className="min-w-0 flex-1 pr-2">
                                <p className="text-xs font-semibold truncate text-[#111b21] dark:text-[#e9edef]">{msg.fileName}</p>
                                <p className="text-[10px] text-gray-400 mt-0.5">
                                  {msg.fileSize ? `${(msg.fileSize / 1024).toFixed(1)} KB` : 'Document'}
                                </p>
                              </div>
                            </a>
                          )}

                          {/* Message Content */}
                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words pb-2 pr-6">
                            {msg.content}
                          </p>

                          {/* Bubble footer (Timestamp & Ticks) */}
                          <div className="absolute bottom-1 right-2 flex items-center gap-1">
                            <span className="text-[9px] text-gray-400 font-medium select-none">
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMe && (
                              <span className="shrink-0 select-none">
                                {msg.status === 3 ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] stroke-[3]" />
                                ) : msg.status === 2 ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-gray-400 stroke-[3]" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 text-gray-400 stroke-[3]" />
                                )}
                              </span>
                            )}
                          </div>

                          {/* Hover Dropdown Action Trigger */}
                          <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setReplyMessage(msg)}
                              title="Reply to message"
                              className="bg-black/10 dark:bg-white/10 p-1 rounded-full text-gray-600 dark:text-gray-300 hover:bg-black/25 cursor-pointer"
                            >
                              <CornerUpLeft className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Reply Bar Panel */}
            {replyMessage && (
              <div className="bg-white dark:bg-[#1f2c34] p-3 border-t border-[#e9edef] dark:border-[#222e35] flex items-center justify-between shrink-0 animate-fade-in-down">
                <div className="border-l-4 border-[#00a884] pl-3">
                  <p className="text-xs font-semibold text-[#00a884]">
                    Replying to {replyMessage.senderName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-[#8696a0] truncate mt-0.5 max-w-[500px]">
                    {replyMessage.content}
                  </p>
                </div>
                <button onClick={() => setReplyMessage(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Input Panel Footer */}
            <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-4 py-2.5 flex items-center gap-4 border-t border-[#e9edef] dark:border-[#222e35] shrink-0 z-10 relative">
              <div className="flex items-center gap-3 text-[#54656f] dark:text-[#aebac1]">
                <button className="hover:text-emerald-500 cursor-pointer">
                  <Smile className="w-6 h-6" />
                </button>
                
                {/* File Attachment Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowAttachMenu((prev) => !prev)}
                    className="hover:text-emerald-500 cursor-pointer"
                  >
                    <Paperclip className="w-6 h-6" />
                  </button>
                  
                  {showAttachMenu && (
                    <div className="absolute bottom-12 left-0 bg-white dark:bg-[#233138] rounded-xl shadow-2xl p-2 border border-[#e9edef] dark:border-[#222e35] flex flex-col gap-2 z-50 animate-fade-in">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-3 p-2.5 hover:bg-[#f0f2f5] dark:hover:bg-[#2a3942] rounded-lg text-[#111b21] dark:text-[#e9edef] text-sm text-left cursor-pointer"
                      >
                        <ImageIcon className="w-5 h-5 text-blue-500" />
                        <span>Photos</span>
                      </button>
                      <button
                        onClick={() => docInputRef.current?.click()}
                        className="flex items-center gap-3 p-2.5 hover:bg-[#f0f2f5] dark:hover:bg-[#2a3942] rounded-lg text-[#111b21] dark:text-[#e9edef] text-sm text-left cursor-pointer"
                      >
                        <FileIcon className="w-5 h-5 text-indigo-500" />
                        <span>Documents</span>
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileUpload(e, true)}
                        className="hidden"
                        accept="image/*"
                      />
                      <input
                        type="file"
                        ref={docInputRef}
                        onChange={(e) => handleFileUpload(e, false)}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Text Input Form */}
              <form onSubmit={handleSendMessage} className="flex-1 flex items-center gap-4">
                <input
                  type="text"
                  placeholder="Type a message"
                  value={messageInput}
                  onChange={handleInputChange}
                  className="flex-1 bg-white dark:bg-[#2a3942] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#00a884] transition-all"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim()}
                  className="bg-[#00a884] hover:bg-[#008f72] text-white p-2 rounded-full shadow-md transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Send className="w-5 h-5 fill-current" />
                </button>
              </form>
            </div>
          </>
        ) : (
          /* Welcome Screen (No active chat) */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#f8f9fa] dark:bg-[#222e35]/25 select-none relative">
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[#00a884] opacity-80" />
            
            <div className="w-[300px] h-[180px] bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-[#54656f] dark:text-[#8696a0] mb-8 shadow-inner">
              <MessageSquare className="w-24 h-24 stroke-[1]" />
            </div>

            <h3 className="text-3xl font-light text-[#41525d] dark:text-[#e9edef]">
              WhatsApp Web
            </h3>
            <p className="text-sm text-gray-500 dark:text-[#8696a0] max-w-[460px] leading-relaxed mt-3">
              Send and receive messages in real-time. Keep your phone connected. Built with Clean Architecture, .NET 10, and React 19.
            </p>
          </div>
        )}
      </div>

      {/* 5. Right Collapsible Detail Drawer Panel */}
      {activeChat && (
        <RightDetailsPanel
          isOpen={isRightPanelOpen}
          onClose={() => setIsRightPanelOpen(false)}
          chat={activeChat}
          messages={chatMessages}
        />
      )}
    </div>
  );
}
