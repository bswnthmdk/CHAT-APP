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
  const socketRef = useRef(null); // useRef for stable socket instance
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    // if no user -> ensure socket closed
    if (!currentUser) {
      if (socketRef.current) {
        socketRef.current.off(); // remove all listeners
        socketRef.current.disconnect(); // disconnect cleanly
        socketRef.current = null;
      }
      return;
    }

    // build URL and options
    const url = import.meta.env.VITE_SOCKET_URL || "http://localhost:8000";
    const options = {
      // prefer auth over query; include token if you have one
      auth: { userId: currentUser._id /*, token: currentUser.token?*/ },
      // connection options (tweak as needed)
      reconnectionAttempts: 5,
      transports: ["websocket"],
    };

    // create socket if not already created
    if (!socketRef.current) {
      socketRef.current = io(url, options);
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
      // don't call off() for connect/disconnect if you want global logs, but safe to remove
      // if you're done with the socket entirely, disconnect:
      // socket.disconnect();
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
