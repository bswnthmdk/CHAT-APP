import { useState } from "react";
import { Menu } from "lucide-react";
import ChatBox from "../components/ChatBox";
import Sidebar from "../components/Sidebar";
import ProfileSettings from "./ProfileSettings.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";

function HomePage() {
  const [selectedChat, setSelectedChat] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);

  const handleSelectChat = (user) => {
    setSelectedChat(user);
    setShowLeftSidebar(false);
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

      {/* Mobile Overlay */}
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
          onSelectChat={handleSelectChat}
          selectedChatId={selectedChat?._id}
          onShowProfile={() => setShowProfile(true)}
        />
      </div>

      {/* Chat Box with Error Boundary */}
      <ErrorBoundary>
        <ChatBox selectedChat={selectedChat} />
      </ErrorBoundary>

      {/* Profile Page Overlay */}
      {showProfile && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
          <ProfileSettings onClose={() => setShowProfile(false)} />
        </div>
      )}
    </div>
  );
}

export default HomePage;
