import mongoose from "mongoose";
export const connectDB = async (app, server) => {
  try {
    console.log("Attempting to connect to MongoDB...");

    await mongoose.connect(process.env.MONGODB_URL);
    console.log("MongoDB connected successfully!");

    const PORT = process.env.PORT || 8000;
    app.on("error", (error) => {
      console.error("Express App Error:", error);
      //   const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
    });
    server.listen(PORT, () => {
      console.log("ChatApp server is listening!");
    });
  } catch (error) {
    console.error("Database connection failed!");
    console.error("Error details:", error.message);
    process.exit(1);
  }
};
