import { Server } from "socket.io";
import http from "http";
import app from "../app.js";

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST"],
  },
});

const userSocketMap = new Map();

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap.get(receiverId);
};

io.on("connection", (socket) => {
  const userId = socket.handshake.auth.userId || socket.handshake.query.userId;

  // ✅ CHANGE 1 — Guard against missing userId early
  if (!userId || userId === "undefined") {
    console.warn(
      `[SOCKET] Connection rejected — no userId provided. Socket: ${socket.id}`,
    );
    socket.disconnect(true); // disconnect immediately, don't waste resources
    return;
  }

  // ✅ CHANGE 2 — Better connection log with total count
  userSocketMap.set(userId, socket.id);
  console.log(
    `[SOCKET] Connected — userId: ${userId} | socketId: ${socket.id} | Total online: ${userSocketMap.size}`,
  );

  io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));

  socket.on("typing", ({ receiverId }) => {
    // ✅ CHANGE 3 — Guard against missing receiverId
    if (!receiverId) return;

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { senderId: userId });
    }
  });

  socket.on("stopTyping", ({ receiverId }) => {
    // ✅ CHANGE 3 — Same guard
    if (!receiverId) return;

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userStopTyping", { senderId: userId });
    }
  });

  socket.on("sendMessage", async (data) => {
    // ✅ CHANGE 4 — Guard against malformed data
    if (!data || !data.receiverId) return;

    const { receiverId, text, image } = data;

    // ✅ CHANGE 5 — Must have either text or image
    if (!text && !image) return;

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

  socket.on("disconnect", (reason) => {
    // ✅ CHANGE 6 — Log disconnect reason, useful during load testing
    console.log(
      `[SOCKET] Disconnected — userId: ${userId} | reason: ${reason} | Total online: ${userSocketMap.size - 1}`,
    );

    userSocketMap.delete(userId);
    io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
  });

  // ✅ CHANGE 7 — Catch socket errors so one bad client doesn't crash others
  socket.on("error", (err) => {
    console.error(`[SOCKET] Error from userId: ${userId} | ${err.message}`);
  });
});

// ✅ CHANGE 8 — Memory monitor, helpful during load test
// Remove this after testing is done
setInterval(() => {
  const mb = process.memoryUsage().heapUsed / 1024 / 1024;
  console.log(
    `[MEMORY] Heap: ${mb.toFixed(2)} MB | Online users: ${userSocketMap.size}`,
  );
}, 5000);

export { app, io, server };
