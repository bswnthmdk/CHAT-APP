import { useState } from "react";
import axios from "../api/axios";

const useSendMessage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (receiverId, messageData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post("/messages/send-messages", {
        receiverId,
        ...messageData,
      });

      if (response.data.success) {
        // DO NOT emit via socket here - backend already does it
        // Just return the message
        return {
          success: true,
          message: response.data.newMessage,
        };
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMsg =
        error.response?.data?.message || "Failed to send message";
      setError(errorMsg);
      return {
        success: false,
        message: errorMsg,
      };
    } finally {
      setLoading(false);
    }
  };

  return { loading, sendMessage, error };
};

export default useSendMessage;
