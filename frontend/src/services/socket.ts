import { io, Socket } from 'socket.io-client';
import { store } from '../store/store';
import { updateAssignmentInList } from '../store/slices/assignmentSlice';
import { addNotification, setSyncStatus } from '../store/slices/uiSlice';
import { Assignment, Notification } from '../types';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket?.connected) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  // Assignment updates
  socket.on('assignment:updated', (assignment: Assignment) => {
    store.dispatch(updateAssignmentInList(assignment));
  });

  socket.on('assignment:new', (assignment: Assignment) => {
    store.dispatch(updateAssignmentInList(assignment));
    store.dispatch(
      addNotification({
        id: `notif-${Date.now()}`,
        type: 'sync',
        title: 'New Assignment',
        message: `"${assignment.title}" was detected from ${assignment.source}`,
        read: false,
        actionUrl: `/assignments/${assignment.id}`,
        createdAt: new Date().toISOString(),
      })
    );
  });

  // Sync status
  socket.on('sync:started', () => {
    store.dispatch(setSyncStatus('syncing'));
  });

  socket.on('sync:completed', (data: { newCount: number }) => {
    store.dispatch(setSyncStatus('success'));
    if (data.newCount > 0) {
      store.dispatch(
        addNotification({
          id: `notif-${Date.now()}`,
          type: 'sync',
          title: 'Sync Complete',
          message: `Found ${data.newCount} new assignment(s)`,
          read: false,
          createdAt: new Date().toISOString(),
        })
      );
    }
  });

  socket.on('sync:error', () => {
    store.dispatch(setSyncStatus('error'));
  });

  // AI generation
  socket.on('ai:completed', (data: { assignmentId: string; version: number }) => {
    store.dispatch(
      addNotification({
        id: `notif-${Date.now()}`,
        type: 'ai_complete',
        title: 'AI Generation Complete',
        message: `Version ${data.version} is ready for review`,
        read: false,
        actionUrl: `/ai-generator?assignment=${data.assignmentId}`,
        createdAt: new Date().toISOString(),
      })
    );
  });

  // Collaboration
  socket.on('collaboration:message', (data: { groupId: string; message: string; userName: string }) => {
    store.dispatch(
      addNotification({
        id: `notif-${Date.now()}`,
        type: 'collaboration',
        title: 'New Message',
        message: `${data.userName}: ${data.message}`,
        read: false,
        actionUrl: `/collaboration?group=${data.groupId}`,
        createdAt: new Date().toISOString(),
      })
    );
  });

  // Grade updates
  socket.on('grade:received', (data: { assignmentId: string; grade: number; subject: string }) => {
    store.dispatch(
      addNotification({
        id: `notif-${Date.now()}`,
        type: 'grade',
        title: 'Grade Received',
        message: `You received ${data.grade}% on your ${data.subject} assignment`,
        read: false,
        actionUrl: `/assignments/${data.assignmentId}`,
        createdAt: new Date().toISOString(),
      })
    );
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = (): Socket | null => socket;

export const emitEvent = (event: string, data?: any) => {
  if (socket?.connected) {
    socket.emit(event, data);
  }
};

export const joinRoom = (room: string) => {
  emitEvent('join:room', { room });
};

export const leaveRoom = (room: string) => {
  emitEvent('leave:room', { room });
};
