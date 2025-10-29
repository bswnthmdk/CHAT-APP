import express from "express";
import {
  getMessages,
  markMessagesAsSeen,
  sendMessages,
} from "../controllers/message.controller";
const messageRouter = express.Router();

// Protected routes
messageRouter.route("/send-messages").post(sendMessages);
messageRouter.route("/get-messages/:otherUserId").get(getMessages);
messageRouter
  .route("/mark-messages-as-seen/:otherUserId")
  .post(markMessagesAsSeen);
export default messageRouter;
