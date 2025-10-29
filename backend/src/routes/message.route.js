import express from "express";
import {
  getMessages,
  markMessagesAsSeen,
  sendMessages,
} from "../controllers/message.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const messageRouter = express.Router();

// Protected routes
messageRouter.route("/send-messages").post(verifyJWT, sendMessages);
messageRouter.route("/get-messages/:otherUserId").get(verifyJWT, getMessages);
messageRouter
  .route("/mark-messages-as-seen/:otherUserId")
  .post(verifyJWT, markMessagesAsSeen);
export default messageRouter;
