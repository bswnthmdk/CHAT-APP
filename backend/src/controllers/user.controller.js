import User from "../models/user.model.js";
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
