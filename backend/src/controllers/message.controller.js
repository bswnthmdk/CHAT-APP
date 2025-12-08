// Save messages into the DB and display them
// Get the list of all the users having chat with the logged-in user
import mongoose from "mongoose";
import Message from "../models/message.model.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

// Sending messages means just creating new message documents in the DB
export const sendMessages = async (req, res) => {
  try {
    // Recieve message data
    const { receiverId, text, image } = req.body;
    const senderId = req.user._id;

    // Validate message data
    if (!receiverId || (!text && !image)) {
      return res
        .status(400)
        .json({ success: false, message: "Message data incomplete" });
    }

    // Validate recieverId
    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid receiverId" });
    }

    // Create new message document
    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image,
    });
    await newMessage.save();

    // Emit the new message to the receiver if they are online
    try {
      const receiverSocketId = getReceiverSocketId(String(receiverId));
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", newMessage.toObject());
      }
      // Emit acknowledgement/back-to-sender (useful if you want to update UI immediately)
      // const senderSocketId = getReceiverSocketId(String(senderId));
      // if (senderSocketId && io) {
      //   io.to(senderSocketId).emit("messageSent", {
      //     ...newMessage.toObject(),
      //   });
      // }
    } catch (emitError) {
      console.log("Socket emit error: ", emitError);
    }

    // Return success response
    return res.status(200).json({
      success: true,
      message: "Message sent successfully",
      newMessage,
    });
  } catch (error) {
    console.log("Error during sending message:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during sending message",
    });
  }
};

// Getting messages means fetching message documents from the DB by some queries
export const getMessages = async (req, res) => {
  try {
    // Recieve query params
    const userId = req.user._id; // logged-in user (me)
    const otherUserId = req.params.otherUserId; // the person whose messages I am viewing

    // Fetch messages between logged-in user and the other user
    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId },
      ],
    }).sort({ createdAt: 1 }); // Sort in ascending order of creation time

    // Check if message exists
    if (!messages) {
      return res.status(400).json({
        success: false,
        message: "No messages found between the users",
      });
    }

    // Return success reponse
    return res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      messages,
    });
  } catch (error) {
    console.log("Error during fetching messages:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during fetching messages",
    });
  }
};

export const markMessagesAsSeen = async (req, res) => {
  try {
    const receiverId = req.user._id; // logged-in user (me)
    const senderId = req.params.otherUserId; // the person whose messages I am viewing

    // Update all unseen
    const result = await Message.updateMany(
      { senderId, receiverId, seen: false },
      { $set: { seen: true } }
    );

    // Check if messages were updated
    if (result.nModified === 0) {
      return res.status(400).json({
        success: false,
        message: "No unseen messages to mark as seen",
      });
    }
    // Return success response
    return res.status(200).json({
      success: true,
      message: "Messages are marked as seen successfully",
    });
  } catch (error) {
    console.log("Error during marking messsages as seen:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during marking messages as seen",
    });
  }
};
