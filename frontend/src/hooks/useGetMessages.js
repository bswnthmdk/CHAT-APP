import { useState, useEffect } from "react";
import axios from "../api/axios";
import { useSocket } from "../context/SocketContext";

const useGetMessages = (selectedUserId) => {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const { socket } = useSocket();

  // Fetch messages when chat is selected
  useEffect(() => {
    const getMessages = async () => {
      if (!selectedUserId) {
        setMessages([]);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(
          `/messages/get-messages/${selectedUserId}`
        );
        if (response.data?.success) {
          setMessages(response.data.messages || []);
        }
      } catch (err) {
        console.error("Error fetching messages:", err);
        setError(err.response?.data?.message || "Failed to fetch messages");
      } finally {
        setLoading(false);
      }
    };

    getMessages();
  }, [selectedUserId]);

  // Listen for new messages via Socket.IO
  useEffect(() => {
    if (!socket?.connected || !selectedUserId) return;

    const handleNewMessage = (newMessage) => {
      console.log("Received new message:", newMessage);

      // Only add message if it's for the current conversation
      if (
        newMessage.senderId === selectedUserId ||
        newMessage.receiverId === selectedUserId
      ) {
        setMessages((prev) => {
          // Prevent duplicates by checking message ID
          const exists = prev.some((msg) => msg._id === newMessage._id);
          if (exists) {
            console.log("Message already exists, skipping");
            return prev;
          }
          return [...prev, newMessage];
        });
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
