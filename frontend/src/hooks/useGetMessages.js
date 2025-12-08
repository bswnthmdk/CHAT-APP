import { useState, useEffect } from "react";
import axios from "../api/axios";
import { useSocket } from "../context/SocketContext";

const useGetMessages = (selectedUserId) => {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket?.connected) return;

    const handleNewMessage = (newMessage) => {
      // Only add message if it's for the current conversation
      if (
        newMessage.senderId === selectedUserId ||
        newMessage.receiverId === selectedUserId
      ) {
        setMessages((prev) => {
          // Prevent duplicates
          const exists = prev.some(
            (msg) =>
              msg._id === newMessage._id ||
              (msg.text === newMessage.text &&
                msg.senderId === newMessage.senderId &&
                msg.createdAt === newMessage.createdAt)
          );
          if (exists) return prev;
          return [...prev, newMessage];
        });
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, selectedUserId]);

  // Listen for new messages via Socket.IO
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      // Only add message if it's for the current conversation
      if (
        newMessage.senderId === selectedUserId ||
        newMessage.receiverId === selectedUserId
      ) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, selectedUserId]);

  return { loading, messages, setMessages, error };
};

export default useGetMessages;
