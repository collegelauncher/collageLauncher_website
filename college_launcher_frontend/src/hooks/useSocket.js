"use client";

import { useEffect, useCallback } from "react";
import { useSocketContext } from "@/provider/SocketProvider";

export const useSocket = (userId) => {
  const { socket, isConnected } = useSocketContext();

  useEffect(() => {
    if (!socket || !isConnected || !userId) return;

    socket.emit("join-dashboard", userId);

    return () => {
      socket.emit("leave-dashboard", userId);
    };
  }, [socket, isConnected, userId]);

  const subscribe = useCallback((event, callback) => {
    if (!socket) return;
    socket.on(event, callback);
    return () => socket.off(event, callback);
  }, [socket]);

  const unsubscribe = useCallback((event) => {
    if (!socket) return;
    socket.off(event);
  }, [socket]);

  return { socket, subscribe, unsubscribe, isConnected };
};