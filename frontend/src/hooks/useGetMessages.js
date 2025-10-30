import { useState, useEffect } from "react";
import axios from "../api/axios";
import { useSocket } from "../context/SocketContext";

const useGetMessages = (selectedUserId) => {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!selectedUserId) {
      setMessages([]);
      return;
    }

    const getMessages = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(
          `/messages/get-messages/${selectedUserId}`
        );

        if (response.data.success) {
          setMessages(response.data.data.messages);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
        setError(error.response?.data?.message || "Failed to fetch messages");
      } finally {
        setLoading(false);
      }
    };

    getMessages();
  }, [selectedUserId]);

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
