import { useState, useMemo, useEffect } from "react";
import { Search, Menu, MessageSquare, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logout } from "../store/slices/authSlice";
import { fetchConversations } from "../store/slices/chatSlice";
import { disconnectSocket } from "../services/socketService";
import assets from "../assets/assets.js";

function Sidebar({ onSelectChat, selectedChatId, onShowProfile }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { conversations, loading } = useAppSelector((state) => state.chat);
  const { onlineUsers } = useAppSelector((state) => state.users);
  const { user } = useAppSelector((state) => state.auth);

  // Fetch conversations on mount
  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);

  // normalize online set (strings)
  const onlineSet = useMemo(
    () => new Set(onlineUsers.map((id) => String(id))),
    [onlineUsers]
  );

  // safe filter: normalize name fields and protect against undefined
  const filteredUsers = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    if (!q) return conversations;

    return conversations.filter((u) => {
      const name =
        (u.fullname && String(u.fullname)) ||
        (u.username && String(u.username)) ||
        "";
      return (
        name.toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
      );
    });
  }, [searchQuery, conversations]);

  const handleLogout = () => {
    dispatch(logout());
    disconnectSocket();
    navigate("/login");
  };

  const isUserOnline = (userId) => onlineSet.has(String(userId));

  return (
    <div className="w-full md:w-80 h-screen bg-white/90 backdrop-blur-sm border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <img src={assets.logo_icon} alt="Logo" className="w-10 h-10" />
            <h1 className="text-xl font-bold text-gray-800">QuickChat</h1>
          </div>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          </div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((user) => {
            const uid = String(user._id || user.id || "");
            const displayName = user.fullname || user.username || "Unnamed";
            return (
              <div
                key={uid}
                onClick={() => onSelectChat(user)}
                className={`p-4 border-b border-gray-100 cursor-pointer transition-all hover:bg-gray-50 ${
                  String(selectedChatId) === uid
                    ? "bg-purple-50 border-l-4 border-l-purple-500"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={
                        user.profilePic ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`
                      }
                      alt={displayName}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    {isUserOnline(uid) && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {displayName}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {user.bio || "Hey there! I'm using QuickChat"}
                    </p>
                  </div>

                  {isUserOnline(uid) && (
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-green-500 font-medium">
                        Online
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare className="w-16 h-16 mb-2" />
            <p>
              {searchQuery ? "No users found" : "No conversations available"}
            </p>
          </div>
        )}
      </div>

      {/* Menu Dropdown */}
      {showMenu && (
        <div className="absolute top-16 right-4 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 w-48">
          <button
            onClick={() => {
              onShowProfile();
              setShowMenu(false);
            }}
            className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
          >
            Profile Settings
          </button>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors">
            Help & Support
          </button>
          <hr className="my-2" />
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 text-left text-red-500 hover:bg-gray-100 transition-colors flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
