import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { io } from "socket.io-client";

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within SocketContextProvider");
  }
  return context;
};

export const SocketContextProvider = ({ children }) => {
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    console.log("SocketContext useEffect triggered", { currentUser });

    // if no user -> ensure socket closed
    if (!currentUser) {
      console.log("No current user, closing socket");
      if (socketRef.current) {
        socketRef.current.off(); // remove all listeners
        socketRef.current.disconnect(); // disconnect cleanly
        socketRef.current = null;
      }
      return;
    }

    console.log("Setting up socket for user:", currentUser._id);

    // build URL and options
    const url = import.meta.env.VITE_SOCKET_URL || "http://localhost:8000";
    const options = {
      auth: { userId: currentUser._id },
      reconnectionAttempts: 5,
      transports: ["websocket"],
    };

    // create socket if not already created OR if disconnected
    if (!socketRef.current || !socketRef.current.connected) {
      if (socketRef.current) {
        socketRef.current.connect();
      } else {
        socketRef.current = io(url, options);
      }
    }

    const socket = socketRef.current;

    const handleOnlineUsers = (users) => setOnlineUsers(users);

    socket.on("connect", () => {
      console.log("socket connected", socket.id);
    });

    socket.on("getOnlineUsers", handleOnlineUsers);

    socket.on("disconnect", (reason) => {
      console.log("socket disconnected:", reason);
    });

    // cleanup when currentUser changes or component unmounts
    return () => {
      socket.off("getOnlineUsers", handleOnlineUsers);
    };
  }, [currentUser]);

  // expose the socket instance via ref.current
  const value = {
    socket: socketRef.current,
    onlineUsers,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};
