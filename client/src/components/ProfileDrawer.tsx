import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Pencil, Camera } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { updateUser } from '../redux/slices/authSlice';
import { authApi, fileApi } from '../services/api';
import Avatar from './Avatar';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileDrawer({ isOpen, onClose }: ProfileDrawerProps) {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const [username, setUsername] = React.useState('');
  const [bio, setBio] = React.useState('');
  const [isEditingName, setIsEditingName] = React.useState(false);
  const [isEditingBio, setIsEditingBio] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      setUsername(user.username);
      setBio(user.bio);
    }
  }, [user, isOpen]);

  if (!user) return null;

  const handleUpdateProfile = async (field: 'username' | 'bio' | 'avatarUrl', value: string) => {
    try {
      const updated = await authApi.updateProfile({ [field]: value });
      dispatch(updateUser(updated));
    } catch (err) {
      console.error('Error updating profile:', err);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { fileUrl } = await fileApi.uploadFile(file);
      const baseUrl = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api').replace('/api', '');
      await handleUpdateProfile('avatarUrl', `${baseUrl}${fileUrl}`);
    } catch (err) {
      console.error('Error uploading avatar:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: 'tween', duration: 0.3 }}
          className="absolute inset-0 bg-[#f0f2f5] dark:bg-[#111b21] z-30 flex flex-col w-full sm:w-[400px] border-r border-[#e9edef] dark:border-[#222e35]"
        >
          <div className="bg-[#008069] dark:bg-[#202c33] text-white pt-14 pb-4 px-6 flex items-center gap-6 shrink-0">
            <button onClick={onClose} className="hover:bg-black/10 p-1 rounded-full transition-colors cursor-pointer">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h3 className="font-semibold text-lg">Profile</h3>
          </div>

          <div className="bg-white dark:bg-[#0a1014] py-8 flex flex-col items-center justify-center shrink-0 shadow-xs relative group">
            <div className="relative cursor-pointer">
              <Avatar src={user.avatarUrl} name={user.username} size="lg" />
              <label className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs font-semibold">
                <Camera className="w-5 h-5 mb-1" />
                {uploading ? 'UPLOADING...' : 'CHANGE PHOTO'}
                <input type="file" onChange={handleAvatarChange} className="hidden" accept="image/*" />
              </label>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 py-4">
            <div className="bg-white dark:bg-[#111b21] p-6 shadow-xs">
              <label className="block text-xs font-semibold text-[#008069] dark:text-[#00e676] mb-3">Your Name</label>
              <div className="flex items-center justify-between border-b border-[#e9edef] dark:border-[#222e35] pb-2">
                {isEditingName ? (
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-sm text-[#111b21] dark:text-[#e9edef]"
                    autoFocus
                  />
                ) : (
                  <span className="text-sm text-[#111b21] dark:text-[#e9edef]">{user.username}</span>
                )}
                {isEditingName ? (
                  <button
                    onClick={() => {
                      setIsEditingName(false);
                      handleUpdateProfile('username', username);
                    }}
                    className="text-[#008069] dark:text-[#00e676] cursor-pointer"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                ) : (
                  <button onClick={() => setIsEditingName(true)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                This is not your username or pin. This name will be visible to your WhatsApp contacts.
              </p>
            </div>

            <div className="bg-white dark:bg-[#111b21] p-6 shadow-xs">
              <label className="block text-xs font-semibold text-[#008069] dark:text-[#00e676] mb-3">About</label>
              <div className="flex items-center justify-between border-b border-[#e9edef] dark:border-[#222e35] pb-2">
                {isEditingBio ? (
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-sm text-[#111b21] dark:text-[#e9edef]"
                    autoFocus
                  />
                ) : (
                  <span className="text-sm text-[#111b21] dark:text-[#e9edef]">{user.bio}</span>
                )}
                {isEditingBio ? (
                  <button
                    onClick={() => {
                      setIsEditingBio(false);
                      handleUpdateProfile('bio', bio);
                    }}
                    className="text-[#008069] dark:text-[#00e676] cursor-pointer"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                ) : (
                  <button onClick={() => setIsEditingBio(true)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
