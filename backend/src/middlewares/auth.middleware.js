import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
export const verifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Access token missing, verification failed",
      });
    }
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET); // return the payload data as an obj which contains _id
    // Using the _id from the payload data to find the user obj in the DB
    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken"
    );
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found, verification failed",
      });
    }
    req.user = user; // Attach user model object to the req object
    next();
  } catch (error) {
    console.log("Error during token verification:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error during token verification",
    });
  }
};
