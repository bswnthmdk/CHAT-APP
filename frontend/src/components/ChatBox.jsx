import { useState, useRef, useEffect } from "react";
import { Send, Smile, Phone, Video, MoreVertical, Image } from "lucide-react";
import ProfileAndMedia from "./ProfileAndMedia";
import useGetMessages from "../hooks/useGetMessages";
import useSendMessage from "../hooks/useSendMessage";
import useTypingIndicator from "../hooks/useTypingIndicator";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

function ChatBox({ selectedChat }) {
  const [showProfileAndMedia, setShowProfileAndMedia] = useState(false);
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const { currentUser } = useAuth();
  const { onlineUsers } = useSocket();
  const { loading, messages, setMessages } = useGetMessages(selectedChat?._id);
  const { sendMessage, loading: sendingMessage } = useSendMessage();
  const { isTyping, emitTyping, emitStopTyping } = useTypingIndicator(
    selectedChat?._id
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (message.trim() && selectedChat && !sendingMessage) {
      const messageText = message.trim();
      setMessage("");
      emitStopTyping(selectedChat._id);

      const result = await sendMessage(selectedChat._id, { text: messageText });

      if (result.success) {
        // Message will be added via socket listener in useGetMessages
        // But for immediate feedback, we can add it optimistically
        setMessages((prev) => [...prev, result.message]);
      }
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file && selectedChat) {
      // Convert image to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = await sendMessage(selectedChat._id, {
          image: reader.result,
        });

        if (result.success) {
          setMessages((prev) => [...prev, result.message]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (selectedChat && e.target.value.trim()) {
      emitTyping(selectedChat._id);
    } else {
      emitStopTyping(selectedChat._id);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isUserOnline = (userId) => {
    return onlineUsers.includes(userId);
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
            <Send className="w-12 h-12 text-purple-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Welcome to QuickChat
          </h2>
          <p className="text-gray-500">
            Select a conversation to start messaging
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 flex flex-col bg-gradient-to-br from-purple-50 to-blue-50">
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="relative cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setShowProfileAndMedia(!showProfileAndMedia)}
              >
                <img
                  src={
                    selectedChat.profilePic ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedChat._id}`
                  }
                  alt={selectedChat.fullName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {isUserOnline(selectedChat._id) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div>
                <h2 className="font-semibold text-gray-800">
                  {selectedChat.fullName}
                </h2>
                {isTyping ? (
                  <p className="text-sm text-purple-500">typing...</p>
                ) : (
                  <p
                    className={`text-sm ${
                      isUserOnline(selectedChat._id)
                        ? "text-green-500"
                        : "text-gray-400"
                    }`}
                  >
                    {isUserOnline(selectedChat._id) ? "Online" : "Offline"}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Phone className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Video className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <MoreVertical className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isSender = msg.senderId === currentUser._id;
              return (
                <div
                  key={msg._id}
                  className={`flex ${
                    isSender ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`flex gap-2 max-w-md ${
                      isSender ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <img
                      src={
                        isSender
                          ? currentUser.profilePic ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser._id}`
                          : selectedChat.profilePic ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedChat._id}`
                      }
                      alt="Avatar"
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                    <div>
                      {msg.text && (
                        <div
                          className={`px-4 py-2 rounded-2xl ${
                            isSender
                              ? "bg-purple-500 text-white rounded-tr-none"
                              : "bg-white text-gray-800 rounded-tl-none shadow-sm"
                          }`}
                        >
                          <p className="text-sm">{msg.text}</p>
                        </div>
                      )}
                      {msg.image && (
                        <div className="mt-1">
                          <img
                            src={msg.image}
                            alt="Sent"
                            className="rounded-lg max-w-xs h-auto shadow-md"
                          />
                        </div>
                      )}
                      <p
                        className={`text-xs text-gray-400 mt-1 ${
                          isSender ? "text-right" : "text-left"
                        }`}
                      >
                        {formatTime(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="bg-white/90 backdrop-blur-sm border-t border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Smile className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Image className="w-5 h-5 text-gray-600" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={handleTyping}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage(e)}
              className="flex-1 px-4 py-2.5 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() || sendingMessage}
              className="p-2.5 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Emoji Picker */}
          {showEmojiPicker && (
            <div className="absolute bottom-20 left-4 bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-64 z-50">
              <p className="text-sm text-gray-600 mb-2">Quick Emojis</p>
              <div className="grid grid-cols-8 gap-2">
                {[
                  "😊",
                  "😂",
                  "❤️",
                  "👍",
                  "🎉",
                  "🔥",
                  "😎",
                  "🙌",
                  "😍",
                  "🤔",
                  "😅",
                  "👏",
                  "💯",
                  "✨",
                  "🎊",
                  "😢",
                ].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      setMessage(message + emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="text-2xl hover:bg-gray-100 rounded p-1 transition-colors"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      {showProfileAndMedia && (
        <ProfileAndMedia
          selectedChat={selectedChat}
          isOpen={showProfileAndMedia}
          onClose={() => setShowProfileAndMedia(false)}
        />
      )}
    </>
  );
}

export default ChatBox;
