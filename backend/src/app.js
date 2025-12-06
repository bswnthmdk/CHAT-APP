import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.route.js";
import messageRouter from "./routes/message.route.js";

const app = express();

console.log("Starting ChatApp Backend Server...");

// Middlewares
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json()); // To parse JSON bodies
app.use(express.urlencoded({ extended: true, limit: "16kb" })); // To parse URL-encoded bodies
app.use(express.static("public")); // Serve static files from the 'public' directory
app.use(cookieParser()); // To parse cookies from incoming requests

const API_BASE_PATH = "/chat-app/api";

// Register routes
app.use(`${API_BASE_PATH}/users`, userRouter);
app.use(`${API_BASE_PATH}/messages`, messageRouter);

// Basic route to check server status
app.get("/", (req, res) => {
  res.send("ChatApp server is running!");
});

// Handle 404 (keep this last)
app.use((req, res) => {
  console.log(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  });
});

console.log("Backend configuration complete");

export default app;
