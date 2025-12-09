import { useState, useRef, useEffect } from "react";
import {
  Send,
  Smile,
  Phone,
  Video,
  MoreVertical,
  Image,
  Loader,
} from "lucide-react";
import ProfileAndMedia from "./ProfileAndMedia";
import useGetMessages from "../hooks/useGetMessages";
import useSendMessage from "../hooks/useSendMessage";
import useTypingIndicator from "../hooks/useTypingIndicator";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

function ChatBox({ selectedChat }) {
  // State
  const [showProfileAndMedia, setShowProfileAndMedia] = useState(false);
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // Refs
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Contexts & Hooks
  const { currentUser } = useAuth();
  const { onlineUsers } = useSocket();
  const { loading, messages, setMessages } = useGetMessages(selectedChat?._id);
  const { sendMessage, loading: sendingMessage } = useSendMessage();
  const { isTyping, emitTyping, emitStopTyping } = useTypingIndicator(
    selectedChat?._id
  );

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Debug logs
  useEffect(() => {
    if (selectedChat) {
      console.log("ChatBox mounted/updated:", {
        selectedChatId: selectedChat._id,
        messagesCount: messages.length,
        loading,
      });
    }
  }, [selectedChat, messages, loading]);

  // Handle sending text message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedChat || sendingMessage) {
      return;
    }

    const messageText = message.trim();
    setMessage("");
    emitStopTyping(selectedChat._id);

    try {
      const result = await sendMessage(selectedChat._id, { text: messageText });
      console.log("Send message result:", result);

      // For sender, add message immediately (optimistic update)
      if (result?.success && result?.message) {
        setMessages((prev) => {
          // Check if message already exists (from socket)
          const exists = prev.some((msg) => msg._id === result.message._id);
          if (!exists) {
            return [...prev, result.message];
          }
          return prev;
        });
      } else if (!result?.success) {
        // Only restore message on failure
        setMessage(messageText);
        console.error("Failed to send message");
      }
    } catch (error) {
      console.error("Error in handleSendMessage:", error);
      setMessage(messageText);
    }
  };

  // Handle image upload
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedChat) return;

    setImageUploading(true);

    try {
      const reader = new FileReader();

      reader.onloadend = async () => {
        try {
          const result = await sendMessage(selectedChat._id, {
            image: reader.result,
          });

          console.log("Image upload result:", result);

          // For sender, add message immediately
          if (result?.success && result?.message) {
            setMessages((prev) => {
              const exists = prev.some((msg) => msg._id === result.message._id);
              if (!exists) {
                return [...prev, result.message];
              }
              return prev;
            });
          } else if (!result?.success) {
            console.error("Failed to send image");
          }
        } catch (error) {
          console.error("Error sending image:", error);
        } finally {
          setImageUploading(false);
        }
      };

      reader.onerror = () => {
        console.error("FileReader error");
        setImageUploading(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error in handleImageUpload:", error);
      setImageUploading(false);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle typing
  const handleTyping = (e) => {
    const value = e.target.value;
    setMessage(value);

    if (!selectedChat) return;

    if (value.trim()) {
      emitTyping(selectedChat._id);
    } else {
      emitStopTyping(selectedChat._id);
    }
  };

  // Handle emoji click
  const handleEmojiClick = (emoji) => {
    setMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Format time
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      console.error("Error formatting time:", error);
      return "";
    }
  };

  // Check if user is online
  const isUserOnline = (userId) => {
    if (!userId || !Array.isArray(onlineUsers)) return false;
    return onlineUsers.includes(String(userId));
  };

  // Empty state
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
                  alt={selectedChat.fullname || selectedChat.fullName || "User"}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {isUserOnline(selectedChat._id) && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div>
                <h2 className="font-semibold text-gray-800">
                  {selectedChat.fullname ||
                    selectedChat.fullName ||
                    "Unknown User"}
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
            messages.map((msg, index) => {
              if (!msg) return null;

              const isSender = msg.senderId === currentUser?._id;
              const messageKey = msg._id || `msg-${index}-${msg.createdAt}`;

              return (
                <div
                  key={messageKey}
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
                          ? currentUser?.profilePic ||
                            `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?._id}`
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
                          <p className="text-sm break-words">{msg.text}</p>
                        </div>
                      )}
                      {msg.image && (
                        <div className="mt-1">
                          <img
                            src={msg.image}
                            alt="Sent"
                            className="rounded-lg max-w-xs h-auto shadow-md"
                            onError={(e) => {
                              console.error("Image load error:", msg.image);
                              e.target.style.display = "none";
                            }}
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
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Smile className="w-5 h-5 text-gray-600" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageUploading}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              {imageUploading ? (
                <Loader className="w-5 h-5 text-gray-600 animate-spin" />
              ) : (
                <Image className="w-5 h-5 text-gray-600" />
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={imageUploading}
            />

            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={handleTyping}
              className="flex-1 px-4 py-2.5 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <button
              type="submit"
              disabled={!message.trim() || sendingMessage}
              className="p-2.5 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              {sendingMessage ? (
                <Loader className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Send className="w-5 h-5 text-white" />
              )}
            </button>
          </form>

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
                    type="button"
                    onClick={() => handleEmojiClick(emoji)}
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
