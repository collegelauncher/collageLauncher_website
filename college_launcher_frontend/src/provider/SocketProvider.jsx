"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { storage } from "@/utils/storage";
import { useAuthContext } from "@/provider/AuthContext";

const SocketContext = createContext({
  socket: null,
  isConnected: false,
});

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated } = useAuthContext();

  useEffect(() => {
    // Only connect if the user is authenticated
    if (!isAuthenticated) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const token = storage.getAccessToken();
    
    // Initialize socket connection
    // NEXT_PUBLIC_SOCKET_URL must be set to the backend root (NO /api suffix)
    // e.g. http://localhost:5000 (dev) or https://your-backend.railway.app (prod)
    const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000"
    const socketInstance = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socketInstance.on("connect", () => {
      console.log("Socket connected:", socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      console.log("Socket disconnected");
      setIsConnected(false);
    });

    // Global Notifications
    socketInstance.on("new_notification", (notification) => {
      toast(notification.title || "You have a new alert", {
        icon: "🔔",
      });
    });

    socketInstance.on("payout_approved", (data) => {
      toast.success(`Payout of ₹${data?.amount || 0} has been approved!`);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => useContext(SocketContext);
