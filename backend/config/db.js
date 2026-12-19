import mongoose from "mongoose";

let retryTimer = null;

// Connects to MongoDB. If the connection fails (Atlas paused, IP not allowed,
// wrong URI, network blip) the server stays alive and retries, instead of
// crashing. Crashing made every page of the app show "Failed to fetch".
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set. Add it to the backend environment.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    if (!retryTimer) {
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connectDB();
      }, 10000);
    }

    return false;
  }
};

export default connectDB;
