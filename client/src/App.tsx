import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { store, RootState } from './redux/store';
import { setAuth, logout, setLoading } from './redux/slices/authSlice';
import { authApi } from './services/api';
import signalRService from './services/signalr';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

const queryClient = new QueryClient();

function AppContent() {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (!token || !refreshToken) {
        dispatch(setLoading(false));
        return;
      }

      try {
        const user = await authApi.getProfile();
        dispatch(setAuth({ user, accessToken: token, refreshToken }));
        signalRService.connect(token);
      } catch (err) {
        console.error('Failed to initialize auth', err);
        dispatch(logout());
      } finally {
        dispatch(setLoading(false));
      }
    };

    initializeAuth();

    const handleLogoutEvent = () => {
      signalRService.disconnect();
      dispatch(logout());
    };
    window.addEventListener('auth_logout', handleLogoutEvent);

    return () => {
      window.removeEventListener('auth_logout', handleLogoutEvent);
    };
  }, [dispatch]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#eae6df] dark:bg-[#0a1014] flex flex-col items-center justify-center select-none">
        <div className="w-[120px] h-[120px] bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-inner text-[#00a884]">
          <svg
            className="w-16 h-16 animate-pulse"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.324 5.328 0 11.89 0c3.18.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.328 11.88-11.89 11.88-2.007-.001-3.98-.51-5.733-1.48L0 24zM5.889 19.866c1.645.976 3.256 1.488 4.985 1.49 5.352 0 9.709-4.358 9.711-9.711.002-2.593-1.007-5.031-2.843-6.868C15.908 4.939 13.47 3.93 10.878 3.93c-5.352 0-9.709 4.358-9.711 9.711-.001 1.77.476 3.498 1.385 5.068l-.946 3.454 3.533-.927z" />
          </svg>
        </div>
        <div className="w-48 bg-gray-200 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden relative">
          <div className="bg-[#00a884] h-full rounded-full w-full animate-[loading_2s_infinite]" />
        </div>
        <h1 className="text-sm font-semibold text-gray-500 dark:text-[#8696a0] mt-4 tracking-wider uppercase">
          WhatsApp
        </h1>
        <p className="text-xs text-gray-400 mt-1">End-to-end encrypted</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />}
        />
        <Route
          path="/register"
          element={!isAuthenticated ? <Register /> : <Navigate to="/" replace />}
        />
        <Route
          path="/"
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
    </Provider>
  );
}
