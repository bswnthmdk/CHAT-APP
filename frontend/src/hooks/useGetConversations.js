import { useState, useEffect } from "react";
import axios from "../api/axios";

const useGetConversations = () => {
  const [loading, setLoading] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getConversations = async () => {
      setLoading(true);
      setError(null);
      try {
        // You'll need to create this endpoint in backend
        // It should return all users except the current user
        const response = await axios.get("/users/get-all-users");

        if (response.data.success) {
          setConversations(response.data.data.users);
        }
      } catch (error) {
        console.error("Error fetching conversations:", error);
        setError(
          error.response?.data?.message || "Failed to fetch conversations"
        );
      } finally {
        setLoading(false);
      }
    };

    getConversations();
  }, []);

  return { loading, conversations, error };
};

export default useGetConversations;
