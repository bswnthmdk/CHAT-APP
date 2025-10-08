import React from "react";
import { Bell, Lock, Info, LogOut, X } from "lucide-react";
import { imagesDummyData } from "../assets/assets";

function RightSidebar({ selectedChat, isOpen, onClose }) {
  if (!selectedChat) return null;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed md:relative right-0 top-0 h-screen
        w-80 bg-white/90 backdrop-blur-sm border-l border-gray-200
        transition-transform duration-300 z-50
        ${isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"}
      `}
      >
        {/* Close Button (Mobile) */}
        <button
          onClick={onClose}
          className="md:hidden absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="h-full overflow-y-auto">
          {/* Profile Section */}
          <div className="p-6 text-center border-b border-gray-200">
            <div className="relative inline-block mb-4">
              <img
                src={selectedChat.profilePic}
                alt={selectedChat.fullName}
                className="w-24 h-24 rounded-full object-cover mx-auto"
              />
              <div className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">
              {selectedChat.fullName}
            </h2>
            <p className="text-sm text-gray-500">{selectedChat.email}</p>
            <p className="text-sm text-gray-600 mt-3 italic">
              "{selectedChat.bio}"
            </p>
          </div>

          {/* Media Section */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <span>Shared Media</span>
              <span className="text-xs text-gray-400">
                ({imagesDummyData.length})
              </span>
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {imagesDummyData.slice(0, 6).map((img, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <img
                    src={img}
                    alt={`Media ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            <button className="w-full mt-3 text-sm text-purple-500 hover:text-purple-600 font-medium">
              View All Media
            </button>
          </div>

          {/* Settings Section */}
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Chat Settings
            </h3>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors text-left">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="text-sm text-gray-700">Notifications</span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors text-left">
                <Lock className="w-5 h-5 text-gray-600" />
                <span className="text-sm text-gray-700">Privacy & Safety</span>
              </button>
              <button className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors text-left">
                <Info className="w-5 h-5 text-gray-600" />
                <span className="text-sm text-gray-700">Chat Info</span>
              </button>
            </div>
          </div>

          {/* Actions Section */}
          <div className="p-4 border-t border-gray-200">
            <button className="w-full flex items-center justify-center gap-2 p-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors">
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium">Block User</span>
            </button>
            <button className="w-full mt-2 text-sm text-gray-500 hover:text-gray-700 p-2">
              Report User
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default RightSidebar;
