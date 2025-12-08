import { useEffect, useState } from "react";
import axios from "../api/axios";

export default function useGetUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAllUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/users/get-all-users");
      const list =
        res.data?.users || res.data?.usersList || res.data?.data?.users || [];
      setUsers(list);
    } catch (err) {
      console.error("useUsers fetch error:", err);
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllUsers();
  }, []);

  return { users, setUsers, loading, error, refresh: fetchAllUsers };
}
