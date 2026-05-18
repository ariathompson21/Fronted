'use client';
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

let socket: Socket | null = null;

export const useSocket = () => {
  const { isAuthenticated } = useAuthStore();
  const ref = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    const token = localStorage.getItem('access_token');
    if (!token) return;

    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => console.log('Socket connected'));
    socket.on('disconnect', () => console.log('Socket disconnected'));

    socket.on('order:completed', (data) => {
      toast.success(`Order ${data.order_number} delivered!`);
    });

    socket.on('wallet:deposit_confirmed', (data) => {
      toast.success(`Deposit of $${data.amount} confirmed!`);
    });

    socket.on('announcement:new', (data) => {
      toast(data.title, { icon: '📢', duration: 6000 });
    });

    ref.current = socket;
    return () => { socket?.disconnect(); socket = null; };
  }, [isAuthenticated]);

  return ref.current;
};

export const getSocket = () => socket;
