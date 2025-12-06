// Save messages into the DB and display them
// Get the list of all the users having chat with the logged-in user
import mongoose from "mongoose";
import { Message } from "../models/message.model.js";
import User from "../models/user.model.js";
import { getReceiverSocketId, io } from "../socket/socket.js";

export const getUser = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all unique users who have chatted with the logged-in user
    const chatPartners = await Message.aggregate([
      {
        // Step 1: Filter messages where the logged-in user is either the sender or receiver
        $match: {
          $or: [{ senderId: userId }, { receiverId: userId }],
        },
      },
      {
        // Step 2: For each message, determine the "other" user involved in the chat
        // If I sent the message (senderId == userId), then the other user is the receiver
        // Otherwise, if I received the message, the other user is the sender
        $project: {
          user: {
            $cond: [
              { $eq: ["$senderId", userId] }, // condition
              "$receiverId", // value if true
              "$senderId", // value if false
            ],
          },
        },
      },
      {
        // Step 3: Group all the messages into one set and collect all unique user IDs I have chatted with
        // _id: null means we’re not grouping by sender or receiver — just making one combined group
        $group: {
          _id: null,
          userIds: { $addToSet: "$user" }, // stores unique userIds only
        },
      },
    ]);

    // Extract userIds array
    const userIds = chatPartners[0]?.userIds || []; // Default to empty array if no chat partners
    if (userIds.length === 0) {
      return res
        .status(200)
        .json({ success: true, message: "No chat partners found" });
    }

    // Fetch full user details except password & refreshToken
    const usersList = await User.find({ _id: { $in: userIds } }).select(
      "-password -refreshToken"
    );

    // Count unseen messages from each user and add field into usersList
    await Promise.all(
      usersList.map(async (user) => {
        const unseenCount = await Message.countDocuments({
          senderId: user._id,
          receiverId: userId,
          seen: false,
        });
        user._doc.unseenMessages = unseenCount; // Add unseenMessages field to each user document
      })
    );

    // Send combined response
    return res.status(200).json({
      success: true,
      message: "Successfully fetched list of chat partners",
      usersList,
    });
  } catch (error) {
    console.log("Error during fetching users list:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error during fetching users list",
    });
  }
};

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
