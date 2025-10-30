import { useState, useEffect, useRef } from "react";
import { useSocket } from "../context/SocketContext";

const useTypingIndicator = (selectedUserId) => {
  const [isTyping, setIsTyping] = useState(false);
  const { socket } = useSocket();
  const typingTimeoutRef = useRef(null);

  // Listen for typing events
  useEffect(() => {
    if (!socket) return;

    const handleUserTyping = ({ senderId }) => {
      if (senderId === selectedUserId) {
        setIsTyping(true);
      }
    };

    const handleUserStopTyping = ({ senderId }) => {
      if (senderId === selectedUserId) {
        setIsTyping(false);
      }
    };

    socket.on("userTyping", handleUserTyping);
    socket.on("userStopTyping", handleUserStopTyping);

    return () => {
      socket.off("userTyping", handleUserTyping);
      socket.off("userStopTyping", handleUserStopTyping);
    };
  }, [socket, selectedUserId]);

  // Emit typing event
  const emitTyping = (receiverId) => {
    if (!socket || !receiverId) return;

    socket.emit("typing", { receiverId });

    // Auto stop typing after 3 seconds
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping(receiverId);
    }, 3000);
  };

  // Emit stop typing event
  const emitStopTyping = (receiverId) => {
    if (!socket || !receiverId) return;

    socket.emit("stopTyping", { receiverId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };

  return { isTyping, emitTyping, emitStopTyping };
};

export default useTypingIndicator;
