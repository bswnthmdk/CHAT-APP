import { Server } from "socket.io";
import http from "http";
import app from "../app.js";

const server = http.createServer(app); // Create HTTP server using the Express app

// Initialize Socket.io server
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST"],
  },
});

// Store online users: userId -> socketId
const userSocketMap = new Map();

// Helper function to get socket ID for a user
export const getReceiverSocketId = (receiverId) => {
  return userSocketMap.get(receiverId);
};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  const userId = socket.handshake.auth.userId || socket.handshake.query.userId;

  if (userId && userId !== "undefined") {
    userSocketMap.set(userId, socket.id);
    console.log(`User ${userId} mapped to socket ${socket.id}`);

    // Emit online users to all connected clients
    io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
  }

  // Listen for typing events
  socket.on("typing", ({ receiverId }) => {
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { senderId: userId });
    }
  });

  socket.on("stopTyping", ({ receiverId }) => {
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userStopTyping", { senderId: userId });
    }
  });

  socket.on("sendMessage", async (data) => {
    const { receiverId, text, image } = data;
    const receiverSocketId = getReceiverSocketId(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", {
        senderId: userId,
        receiverId,
        text,
        image,
        createdAt: new Date(),
      });
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);

    if (userId) {
      userSocketMap.delete(userId);
      // Emit updated online users list
      io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
    }
  });
});

export { app, io, server };
