import mongoose from "mongoose";
import User from "../models/user.model.js";
import Message from "../models/message.model.js";

export const signupUser = async (req, res) => {
  try {
    const { fullname, username, email, password } = req.body;
    // Validate user data
    if (!fullname || !username || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }
    // Check email validation
    function isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    }

    if (!isValidEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid email format" });
    }
    // Check existancy of user
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "This email or username is already registered",
      });
    }
    // Create new user document
    const newUser = new User({ fullname, username, email, password });
    await newUser.save();

    // Get user data to return (exluding password)
    const createdUser = await User.findById(newUser._id).select("-password");
    if (!createdUser) {
      return res
        .status(400)
        .json({ success: false, message: "Failed to create new user" });
    }
    // Return success response

    return res.status(200).json({
      success: true,
      message: "User registered successfully",
      user: createdUser,
    });
  } catch (error) {
    console.log("Error during user signup:", error);
    return res.status(400).json({
      success: false,
      message: "Internal server error during signup",
    });
  }
};
export const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    // Validate user data
    if (!identifier || !password) {
      return res.json({ success: false, message: "All fields are required" });
    }
    // Check user existancy
    const userExists = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });
    if (!userExists) {
      return res.json({ success: false, message: "User not found" });
    }
    // Verify password
    const isPasswordValid = await userExists.isPasswordCorrect(password);
    if (!isPasswordValid) {
      return res.json({ success: false, message: "Invalid password" });
    }
    // Generate tokens
    const accessToken = userExists.generateAccessToken();
    const refreshToken = userExists.generateRefreshToken();
    // Save refresh token in the db
    userExists.refreshToken = refreshToken;
    await userExists.save({ validateBeforeSave: false });

    // Get user data to return (exluding password and refresh token)
    const loggedInUser = await User.findById(userExists._id).select(
      "-password -refreshToken"
    );
    // Return success response
    return res
      .status(200)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
        maxAge: 20 * 24 * 60 * 60 * 1000, // 20 days
      })
      .cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .json({
        success: true,
        message: "Login successful",
        user: loggedInUser,
        token: accessToken,
      });
  } catch (error) {
    console.log("Error during user login:", error);
    return res.status(400).json({
      success: false,
      message: "Internal server error during login",
    });
  }
};
export const getAllUsers = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const userId = req.user._id;
    const userOid = userId;

    // 1) Find unique chat partner IDs (same as your pipeline but ensure ObjectId used)
    const chatPartners = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: userOid }, { receiverId: userOid }],
        },
      },
      {
        $project: {
          other: {
            $cond: [
              { $eq: ["$senderId", userOid] },
              "$receiverId",
              "$senderId",
            ],
          },
          // optionally keep timestamp for sorting later:
          createdAt: 1,
        },
      },
      {
        $group: {
          _id: "$other",
        },
      },
      {
        $replaceRoot: { newRoot: { userId: "$_id" } },
      },
    ]);

    const userIds = chatPartners.map((p) => p.userId) || [];

    // If no partners, return consistent empty array
    if (userIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No chat partners found",
        usersList: [],
      });
    }

    // 2) Fetch user details (exclude sensitive fields)
    const usersList = await User.find({ _id: { $in: userIds } })
      .select("-password -refreshToken")
      .lean(); // .lean() returns plain objects which is cleaner to mutate

    // 3) Compute unseen counts in one aggregation (avoids N+1)
    const unseenAgg = await Message.aggregate([
      {
        $match: {
          receiverId: userOid,
          senderId: { $in: userIds },
          seen: false,
        },
      },
      {
        $group: {
          _id: "$senderId",
          count: { $sum: 1 },
        },
      },
    ]);

    const unseenMap = unseenAgg.reduce((acc, cur) => {
      acc[String(cur._id)] = cur.count;
      return acc;
    }, {});

    // 4) (Optional) get last message and last message time for each partner in one aggregation.
    // Skipping here for brevity; you can add if you want message previews & sort by latest.

    // 5) Attach unseenMessages and return clean list
    const resultList = usersList.map((u) => {
      const idStr = String(u._id);
      return {
        ...u,
        unseenMessages: unseenMap[idStr] || 0,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Successfully fetched list of chat partners",
      usersList: resultList,
    });
  } catch (error) {
    console.error("Error during fetching users list:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during fetching users list",
    });
  }
};
export const updateProfileInfo = async (req, res) => {
  try {
    const { newFullname, newUsername, newBio, newAvatarUrl } = req.body;
    // Validate input
    if (!newFullname || !newUsername || !newBio || !newAvatarUrl) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required to update",
      });
    }
    // Get user._id from the req.body
  } catch (error) {}
};
