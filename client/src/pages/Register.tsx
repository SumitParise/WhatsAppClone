import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { MessageSquare, ShieldAlert } from 'lucide-react';
import { authApi } from '../services/api';
import { setAuth } from '../redux/slices/authSlice';
import signalRService from '../services/signalr';

const registerSchema = zod.object({
  username: zod.string().min(3, 'Username must be at least 3 characters').max(50),
  email: zod.string().email('Invalid email address'),
  phone: zod.string().min(8, 'Phone number must be at least 8 characters').max(20),
  password: zod.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormInputs = zod.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormInputs) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.register(data);
      dispatch(
        setAuth({
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        })
      );
      signalRService.connect(response.accessToken);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error creating account. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eae6df] dark:bg-[#0a1014] flex flex-col justify-center items-center px-4 relative py-12">
      <div className="absolute top-0 left-0 w-full h-[220px] bg-[#00a884] dark:bg-[#202c33] -z-10 hidden sm:block" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-[#111b21] rounded-[24px] shadow-2xl p-8 border border-[#e9edef] dark:border-[#222e35]"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 bg-[#00a884] rounded-full flex items-center justify-center text-white mb-3 shadow-lg shadow-[#00a884]/30">
            <MessageSquare className="w-8 h-8 fill-current" />
          </div>
          <h2 className="text-2xl font-bold text-[#111b21] dark:text-[#e9edef]">Create Account</h2>
          <p className="text-[#667781] dark:text-[#8696a0] text-sm mt-1 text-center">
            Sign up to start messaging
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm mb-4 border border-red-200 dark:border-red-900/30"
          >
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#667781] dark:text-[#8696a0] mb-1">
              Username
            </label>
            <input
              type="text"
              {...register('username')}
              placeholder="e.g. alice"
              className="w-full bg-[#f0f2f5] dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00a884] transition-all"
            />
            {errors.username && (
              <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#667781] dark:text-[#8696a0] mb-1">
              Email Address
            </label>
            <input
              type="email"
              {...register('email')}
              placeholder="e.g. alice@whatsapp.com"
              className="w-full bg-[#f0f2f5] dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00a884] transition-all"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#667781] dark:text-[#8696a0] mb-1">
              Phone Number
            </label>
            <input
              type="text"
              {...register('phone')}
              placeholder="e.g. +1234567890"
              className="w-full bg-[#f0f2f5] dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00a884] transition-all"
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#667781] dark:text-[#8696a0] mb-1">
              Password
            </label>
            <input
              type="password"
              {...register('password')}
              placeholder="••••••••"
              className="w-full bg-[#f0f2f5] dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] border border-[#e9edef] dark:border-[#222e35] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#00a884] transition-all"
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00a884] hover:bg-[#008f72] disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl shadow-md transition-all duration-200 mt-2 flex items-center justify-center gap-2 hover:cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#667781] dark:text-[#8696a0]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[#00a884] font-semibold hover:underline cursor-pointer"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
