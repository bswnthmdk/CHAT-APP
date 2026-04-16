import { io } from "socket.io-client";
import { store } from "../store/index";
import {
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
} from "../store/slices/usersSlice";
import { addMessage, setMessages } from "../store/slices/messagesSlice";
import { setTypingStatus, clearTypingStatus } from "../store/slices/chatSlice";

let socketInstance = null;

/**
 * Initialize socket connection
 * @param {string} userId - Current user ID
 */
export const initializeSocket = (userId) => {
  if (socketInstance?.connected) {
    return socketInstance;
  }

  const url = import.meta.env.VITE_SOCKET_URL || "http://localhost:8000";
  const options = {
    auth: { userId },
    reconnectionAttempts: 5,
    transports: ["websocket"],
  };

  socketInstance = io(url, options);

  // Connection events
  socketInstance.on("connect", () => {
    console.log("Socket connected:", socketInstance.id);
  });

  socketInstance.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
  });

  // Online users
  socketInstance.on("getOnlineUsers", (users) => {
    console.log("Online users:", users);
    store.dispatch(setOnlineUsers(users));
  });

  // New messages
  socketInstance.on("newMessage", (message) => {
    console.log("Received new message:", message);
    store.dispatch(addMessage(message));
  });

  // Typing indicators
  socketInstance.on("userTyping", ({ senderId }) => {
    console.log("User typing:", senderId);
    store.dispatch(setTypingStatus({ userId: senderId, isTyping: true }));
  });

  socketInstance.on("userStopTyping", ({ senderId }) => {
    console.log("User stopped typing:", senderId);
    store.dispatch(clearTypingStatus());
  });

  return socketInstance;
};

/**
 * Get the socket instance
 */
export const getSocket = () => socketInstance;

/**
 * Disconnect socket
 */
export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};

/**
 * Emit typing event
 */
export const emitTyping = (receiverId) => {
  if (socketInstance?.connected) {
    socketInstance.emit("typing", { receiverId });
  }
};

/**
 * Emit stop typing event
 */
export const emitStopTyping = (receiverId) => {
  if (socketInstance?.connected) {
    socketInstance.emit("stopTyping", { receiverId });
  }
};

/**
 * Emit custom socket event
 */
export const emitSocketEvent = (event, data) => {
  if (socketInstance?.connected) {
    socketInstance.emit(event, data);
  }
};

/**
 * Listen to socket event
 */
export const onSocketEvent = (event, callback) => {
  if (socketInstance) {
    socketInstance.on(event, callback);
  }
};

/**
 * Remove socket event listener
 */
export const offSocketEvent = (event, callback) => {
  if (socketInstance) {
    socketInstance.off(event, callback);
  }
};

export default socketInstance;
