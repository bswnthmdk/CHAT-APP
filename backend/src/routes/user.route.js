import express from "express";
import { signupUser, loginUser } from "../controllers/user.controller.js";
const userRouter = express.Router();

// Public routes
userRouter.route("/signup").post(signupUser);
userRouter.route("/login").post(loginUser);

// Protected routes

export default userRouter;
