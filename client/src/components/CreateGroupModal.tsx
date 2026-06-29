import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Check } from 'lucide-react';
import { authApi, chatApi } from '../services/api';
import { User } from '../types';
import Avatar from './Avatar';
import { useDispatch } from 'react-redux';
import { setActiveChatId, updateChat } from '../redux/slices/chatSlice';
import signalRService from '../services/signalr';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateGroupModal({ isOpen, onClose }: CreateGroupModalProps) {
  const dispatch = useDispatch();
  const [users, setUsers] = React.useState<User[]>([]);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [groupName, setGroupName] = React.useState('');
  const [groupDesc, setGroupDesc] = React.useState('');
  const [search, setSearch] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setLoading(true);
      authApi
        .getAllUsers()
        .then((res) => setUsers(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    } else {
      setGroupName('');
      setGroupDesc('');
      setSelectedIds([]);
      setSearch('');
    }
  }, [isOpen]);

  const toggleSelect = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || selectedIds.length === 0) return;

    setSubmitting(true);
    try {
      const group = await chatApi.createChat({
        name: groupName,
        isGroup: true,
        groupDescription: groupDesc,
        memberIds: selectedIds,
      });

      dispatch(updateChat(group));
      dispatch(setActiveChatId(group.id));
      signalRService.joinChat(group.id);
      onClose();
    } catch (err) {
      console.error('Error creating group:', err);
    } finally {
      setSubmitting(false);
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
            className="w-full max-w-md bg-white dark:bg-[#111b21] rounded-2xl shadow-2xl overflow-hidden border border-[#e9edef] dark:border-[#222e35] flex flex-col h-[620px]"
          >
            <div className="bg-[#00a884] dark:bg-[#202c33] text-white p-4 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-lg">Create Group Chat</h3>
              <button onClick={onClose} className="hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="flex-1 flex flex-col min-h-0">
              <div className="p-4 space-y-3 border-b border-[#e9edef] dark:border-[#222e35] shrink-0">
                <input
                  type="text"
                  placeholder="Group Subject"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full bg-[#f0f2f5] dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00a884]"
                />
                <input
                  type="text"
                  placeholder="Group Description (Optional)"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  className="w-full bg-[#f0f2f5] dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00a884]"
                />
              </div>

              <div className="p-3 bg-[#f0f2f5] dark:bg-[#111b21] border-b border-[#e9edef] dark:border-[#222e35] shrink-0">
                <div className="relative flex items-center bg-white dark:bg-[#202c33] rounded-lg px-3 py-1.5 border border-[#e9edef] dark:border-[#222e35]">
                  <Search className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search users to add..."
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
                  filteredUsers.map((user) => {
                    const isSelected = selectedIds.includes(user.id);
                    return (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => toggleSelect(user.id)}
                        className="w-full p-3 flex items-center gap-3 hover:bg-[#f0f2f5] dark:hover:bg-[#202c33]/50 transition-colors text-left cursor-pointer"
                      >
                        <Avatar src={user.avatarUrl} name={user.username} />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-[#111b21] dark:text-[#e9edef] truncate">
                            {user.username}
                          </h4>
                          <p className="text-xs text-gray-400 truncate mt-0.5">{user.bio}</p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-[#00a884] border-[#00a884] text-white'
                              : 'border-gray-300 dark:border-gray-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                    No users found
                  </div>
                )}
              </div>

              <div className="p-4 bg-[#f0f2f5] dark:bg-[#202c33] shrink-0 flex justify-end gap-3 border-t border-[#e9edef] dark:border-[#222e35]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || selectedIds.length === 0}
                  className="px-5 py-2 bg-[#00a884] hover:bg-[#008f72] disabled:opacity-50 text-white rounded-xl shadow-md transition-colors cursor-pointer text-sm font-semibold flex items-center gap-1.5"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Create Group'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
