import dotenv from "dotenv";
dotenv.config();
import { server, app } from "./socket/socket.js";
import { connectDB } from "./db/index.js";

console.log("Starting ChatApp Backend...");
connectDB(app, server); // Connect to DB by invoking the parameterized function
// Add at the bottom of index.js
setInterval(() => {
  const mb = process.memoryUsage().heapUsed / 1024 / 1024;
  console.log(`[MEMORY] Heap used: ${mb.toFixed(2)} MB`);
}, 5000);
