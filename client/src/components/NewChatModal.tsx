import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search } from 'lucide-react';
import { authApi, chatApi } from '../services/api';
import { User } from '../types';
import Avatar from './Avatar';
import { useDispatch } from 'react-redux';
import { setActiveChatId, updateChat } from '../redux/slices/chatSlice';
import signalRService from '../services/signalr';

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewChatModal({ isOpen, onClose }: NewChatModalProps) {
  const dispatch = useDispatch();
  const [users, setUsers] = React.useState<User[]>([]);
  const [search, setSearch] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setLoading(true);
      authApi
        .getAllUsers()
        .then((res) => setUsers(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  const handleStartChat = async (targetUser: User) => {
    try {
      const chat = await chatApi.createChat({
        targetUserId: targetUser.id,
        isGroup: false,
      });

      dispatch(updateChat(chat));
      dispatch(setActiveChatId(chat.id));
      signalRService.joinChat(chat.id);
      onClose();
    } catch (err) {
      console.error('Error starting chat:', err);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-white dark:bg-[#111b21] rounded-2xl shadow-2xl overflow-hidden border border-[#e9edef] dark:border-[#222e35] flex flex-col h-[550px]"
          >
            <div className="bg-[#00a884] dark:bg-[#202c33] text-white p-4 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-lg">New Chat</h3>
              <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-[#f0f2f5] dark:bg-[#111b21] border-b border-[#e9edef] dark:border-[#222e35] shrink-0">
              <div className="relative flex items-center bg-white dark:bg-[#202c33] rounded-lg px-3 py-2 border border-[#e9edef] dark:border-[#222e35]">
                <Search className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Search user name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent focus:outline-none text-sm text-[#111b21] dark:text-[#e9edef]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#e9edef] dark:divide-[#222e35]">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-8 h-8 border-3 border-[#00a884] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleStartChat(user)}
                    className="w-full p-3 flex items-center gap-3 hover:bg-[#f0f2f5] dark:hover:bg-[#202c33]/50 transition-colors text-left cursor-pointer"
                  >
                    <Avatar src={user.avatarUrl} name={user.username} isOnline={user.status === 'Online'} />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-[#111b21] dark:text-[#e9edef] truncate">
                        {user.username}
                      </h4>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{user.bio}</p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                  No users found
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
