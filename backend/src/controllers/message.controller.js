// Save messages into the DB and display them

import { Message } from "../models/message.model";
import { User } from "../models/user.model.js";

// Get the list of all the users having chat with the logged-in user
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";

export const getUser = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all unique users who have chatted with the logged-in user
    const chatPartners = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: userId }, { receiverId: userId }],
        },
      },
      {
        $project: {
          user: {
            $cond: [{ $eq: ["$senderId", userId] }, "$receiverId", "$senderId"],
          },
        },
      },
      {
        $group: {
          _id: null,
          userIds: { $addToSet: "$user" }, // get unique user ids
        },
      },
    ]);

    // Extract userIds array
    const userIds = chatPartners[0]?.userIds || [];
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
