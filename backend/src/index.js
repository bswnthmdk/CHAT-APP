import dotenv from "dotenv";
dotenv.config();
import { server, app } from "./socket/socket.js";
import { connectDB } from "./db/index.js";

console.log("Starting ChatApp Backend...");
connectDB(app, server); // Connect to DB by invoking the parameterized function
