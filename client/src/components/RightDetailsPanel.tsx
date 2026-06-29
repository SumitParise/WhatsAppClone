import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image, FileText } from 'lucide-react';
import { Chat, Message } from '../types';
import Avatar from './Avatar';

interface RightDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  chat: Chat;
  messages: Message[];
}

export default function RightDetailsPanel({ isOpen, onClose, chat, messages }: RightDetailsPanelProps) {
  const mediaMessages = messages.filter((m) => m.type === 2);
  const docMessages = messages.filter((m) => m.type === 5 || m.type === 6);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'tween', duration: 0.3 }}
          className="w-full sm:w-[350px] md:w-[400px] h-full bg-[#f0f2f5] dark:bg-[#111b21] border-l border-[#e9edef] dark:border-[#222e35] flex flex-col z-20 shrink-0"
        >
          <div className="bg-white dark:bg-[#202c33] border-b border-[#e9edef] dark:border-[#222e35] p-4 flex items-center gap-4 shrink-0 text-[#111b21] dark:text-[#e9edef]">
            <button onClick={onClose} className="hover:bg-[#f0f2f5] dark:hover:bg-[#202c33] p-1 rounded-full transition-colors cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-semibold text-base">Chat Info</h3>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            <div className="bg-white dark:bg-[#111b21] p-6 flex flex-col items-center border-b border-[#e9edef] dark:border-[#222e35] text-center">
              <Avatar src={chat.isGroup ? chat.groupAvatarUrl : chat.members[0]?.avatarUrl} name={chat.name} size="lg" />
              <h4 className="font-bold text-lg text-[#111b21] dark:text-[#e9edef] mt-4">{chat.name}</h4>
              <p className="text-xs text-gray-400 mt-1">
                {chat.isGroup ? `Group • ${chat.members.length} members` : chat.members[0]?.phone}
              </p>
              {chat.isGroup && chat.groupDescription && (
                <p className="text-sm text-gray-500 dark:text-[#8696a0] mt-3 px-4 italic">
                  "{chat.groupDescription}"
                </p>
              )}
            </div>

            {mediaMessages.length > 0 && (
              <div className="bg-white dark:bg-[#111b21] p-4 border-y border-[#e9edef] dark:border-[#222e35]">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  <Image className="w-4 h-4" />
                  <span>Media ({mediaMessages.length})</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {mediaMessages.slice(0, 6).map((msg) => (
                    <a
                      key={msg.id}
                      href={msg.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 hover:opacity-85 transition-opacity"
                    >
                      <img src={msg.fileUrl} alt="shared" className="w-full h-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {docMessages.length > 0 && (
              <div className="bg-white dark:bg-[#111b21] p-4 border-y border-[#e9edef] dark:border-[#222e35]">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  <FileText className="w-4 h-4" />
                  <span>Files ({docMessages.length})</span>
                </div>
                <div className="space-y-2">
                  {docMessages.slice(0, 3).map((msg) => (
                    <a
                      key={msg.id}
                      href={msg.fileUrl}
                      download={msg.fileName}
                      className="flex items-center gap-3 p-2 bg-[#f0f2f5] dark:bg-[#202c33]/50 rounded-lg hover:bg-gray-200 dark:hover:bg-[#202c33] transition-colors"
                    >
                      <FileText className="w-5 h-5 text-[#00a884] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#111b21] dark:text-[#e9edef] truncate">{msg.fileName}</p>
                        <p className="text-xs text-gray-400">
                          {msg.fileSize ? `${(msg.fileSize / 1024).toFixed(1)} KB` : 'Document'}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {chat.isGroup && (
              <div className="bg-white dark:bg-[#111b21] border-y border-[#e9edef] dark:border-[#222e35]">
                <div className="p-4 border-b border-[#e9edef] dark:border-[#222e35] flex items-center justify-between text-[#111b21] dark:text-[#e9edef]">
                  <span className="text-sm font-semibold">{chat.members.length} Members</span>
                </div>
                <div className="divide-y divide-[#e9edef] dark:divide-[#222e35] max-h-[300px] overflow-y-auto">
                  {chat.members.map((member) => (
                    <div key={member.id} className="p-3 flex items-center gap-3">
                      <Avatar src={member.avatarUrl} name={member.username} isOnline={member.status === 'Online'} />
                      <div className="flex-1 min-w-0">
                        <h5 className="font-semibold text-sm text-[#111b21] dark:text-[#e9edef] truncate">{member.username}</h5>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{member.bio}</p>
                      </div>
                      {chat.createdById === member.id && (
                        <span className="text-[10px] uppercase font-bold text-[#00a884] bg-[#00a884]/15 px-1.5 py-0.5 rounded-sm">
                          Group Creator
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
