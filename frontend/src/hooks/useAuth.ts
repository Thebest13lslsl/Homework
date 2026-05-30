import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginWithGoogle, loginWithEmail, fetchCurrentUser, logout as logoutAction } from '../store/slices/authSlice';
import { connectSocket, disconnectSocket } from '../services/socket';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, token, isAuthenticated, isLoading, error } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchCurrentUser());
    }
  }, [token, user, dispatch]);

  useEffect(() => {
    if (token) {
      connectSocket(token);
    }
    return () => {
      disconnectSocket();
    };
  }, [token]);

  const handleGoogleLogin = useCallback(
    async (credential: string) => {
      const result = await dispatch(loginWithGoogle(credential));
      if (loginWithGoogle.fulfilled.match(result)) {
        navigate('/');
      }
    },
    [dispatch, navigate]
  );

  const handleEmailLogin = useCallback(
    async (email: string, password: string) => {
      const result = await dispatch(loginWithEmail({ email, password }));
      if (loginWithEmail.fulfilled.match(result)) {
        navigate('/');
      }
    },
    [dispatch, navigate]
  );

  const handleLogout = useCallback(() => {
    dispatch(logoutAction());
    disconnectSocket();
    navigate('/login');
  }, [dispatch, navigate]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    loginWithGoogle: handleGoogleLogin,
    loginWithEmail: handleEmailLogin,
    logout: handleLogout,
  };
};
