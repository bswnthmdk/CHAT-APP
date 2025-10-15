import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import { connectDB } from "./db/index.js";

console.log("Starting ChatApp Backend...");
connectDB(app);
