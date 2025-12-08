import express from "express";
import {
  signupUser,
  loginUser,
  getAllUsers,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const userRouter = express.Router();

// Public routes
userRouter.route("/signup").post(signupUser);
userRouter.route("/login").post(loginUser);

// Protected routes
userRouter.route("/get-all-users").get(verifyJWT, getAllUsers);
export default userRouter;
