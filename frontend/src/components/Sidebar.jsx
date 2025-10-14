import { useState } from "react";
import { Search, Menu, MessageSquare } from "lucide-react";
import assets, { userDummyData } from "../assets/assets.js";
import ProfilePage from "../pages/ProfilePage.jsx";

function Sidebar({ onSelectChat, selectedChatId }) {
  const [searchQuery, setSearchQuery] = useState(""); // for search bar
  const [showProfile, setShowProfile] = useState(false);
  const [showMenu, setShowMenu] = useState(false); // for menu dropdown

  // variable(new array) to store filtered users and function for filtering users based on search query
  const filteredUsers = userDummyData.filter((user) =>
    user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full md:w-80 h-screen bg-white/90 backdrop-blur-sm border-r border-gray-200 flex flex-col">
      {/* Header, which includes logo, menu-button*/}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          {/* Logo & Name */}
          <div className="flex items-center gap-2">
            <img src={assets.logo_icon} alt="Logo" className="w-10 h-10" />
            <h1 className="text-xl font-bold text-gray-800">QuickChat</h1>
          </div>
          {/* Menu button */}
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
            value={searchQuery} // same as 'searchQuery' state variable
            onChange={(e) => setSearchQuery(e.target.value)} // updating 'searchQuery' state variable on each keystroke
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <div
              key={user._id}
              onClick={() => onSelectChat(user)}
              className={`p-4 border-b border-gray-100 cursor-pointer transition-all hover:bg-gray-50 ${
                selectedChatId === user._id
                  ? "bg-purple-50 border-l-4 border-l-purple-500"
                  : ""
              }`}
            >
              {/* Detail Chat */}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={user.profilePic}
                    alt={user.fullName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                {/* Fullname & Bio*/}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">
                    {user.fullName}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">{user.bio}</p>
                </div>
                {/* Total Unseen Message & Last Online Duration*/}
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs text-gray-400">2m ago</span>
                  <div className="bg-purple-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    2
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare className="w-16 h-16 mb-2" />
            <p>No conversations found</p>
          </div>
        )}
      </div>

      {/* Menu Dropdown */}
      {showMenu && (
        <div className="absolute top-16 right-4 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50 w-48">
          <div
            onClick={() => setShowProfile(true)}
            className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
          >
            Profile Settings
          </div>
          <button className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors">
            Help & Support
          </button>
          <hr className="my-2" />
          <button className="w-full px-4 py-2 text-left text-red-500 hover:bg-gray-100 transition-colors">
            Logout
          </button>
        </div>
      )}
      {showProfile && <ProfilePage />}
    </div>
  );
}

export default Sidebar;
