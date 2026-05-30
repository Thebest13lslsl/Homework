import { useEffect, useRef, useCallback, useState } from 'react';
import { Socket } from 'socket.io-client';
import { connectSocket, disconnectSocket, getSocket, joinRoom, leaveRoom } from '../services/socket';
import { useAppSelector } from '../store/hooks';

export const useSocket = () => {
  const { token } = useAppSelector((state) => state.auth);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (token) {
      const socket = connectSocket(token);
      socketRef.current = socket;

      const onConnect = () => setIsConnected(true);
      const onDisconnect = () => setIsConnected(false);

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);

      setIsConnected(socket.connected);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
      };
    }
  }, [token]);

  const subscribe = useCallback((event: string, callback: (...args: any[]) => void) => {
    const socket = getSocket();
    if (socket) {
      socket.on(event, callback);
      return () => {
        socket.off(event, callback);
      };
    }
    return () => {};
  }, []);

  const emit = useCallback((event: string, data?: any) => {
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(event, data);
    }
  }, []);

  const join = useCallback((room: string) => {
    joinRoom(room);
  }, []);

  const leave = useCallback((room: string) => {
    leaveRoom(room);
  }, []);

  return {
    isConnected,
    subscribe,
    emit,
    joinRoom: join,
    leaveRoom: leave,
  };
};
