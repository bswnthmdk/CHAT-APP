import React, { useState } from "react";
import { Menu } from "lucide-react";
import ChatBox from "../components/ChatBox";
import RightSidebar from "../components/RightSidebar";
import Sidebar from "../components/Sidebar";

function HomePage() {
  const [selectedChat, setSelectedChat] = useState(null);
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const [showLeftSidebar, setShowLeftSidebar] = useState(false); // for mobile view

  // function for selecting a chat
  const handleSelectChat = (user) => {
    setSelectedChat(user); // selects the chat of a user
    setShowLeftSidebar(false); // close left sidebar on mobile after selecting a chat
  };

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setShowLeftSidebar(!showLeftSidebar)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg"
      >
        <Menu className="w-6 h-6 text-gray-600" />
      </button>

      {/* Left Sidebar - Mobile Overlay */}
      {showLeftSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setShowLeftSidebar(false)}
        />
      )}

      {/* Left Sidebar */}
      <div
        className={`
        fixed md:relative z-40
        transition-transform duration-300
        ${
          showLeftSidebar
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }
      `}
      >
        <Sidebar
          onSelectChat={handleSelectChat} // passing chat selectoion function
          selectedChatId={selectedChat?._id} // passing id of selected chat's user
        />
      </div>

      {/* Chat Box */}
      <ChatBox selectedChat={selectedChat} />

      {/* Right Sidebar */}
      <RightSidebar
        selectedChat={selectedChat}
        isOpen={showRightSidebar}
        onClose={() => setShowRightSidebar(false)} //
      />

      {/* Right Sidebar Toggle Button */}
      {selectedChat && (
        <button
          onClick={() => setShowRightSidebar(!showRightSidebar)}
          className="md:hidden fixed top-4 right-4 z-30 p-2 bg-white rounded-lg shadow-lg"
        >
          <Menu className="w-6 h-6 text-gray-600" />
        </button>
      )}
    </div>
  );
}

export default HomePage;
