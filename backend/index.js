import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import hotelRoute from "./routes/hotel.js";
import userRoute from "./routes/user.js";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.js";
import flightRoute from "./routes/flight.js";
import agentRoute from "./routes/agent.js";
import cors from "cors";

dotenv.config();

// Fail fast with a clear message if required configuration is missing
const missing = ["JWT"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(
    `Missing required environment variable(s): ${missing.join(", ")}. ` +
      "Copy .env.example to .env and fill in the values."
  );
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 8800;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// Middleware
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// MongoDB Connection
const connect = async () => {
  try {
    // Local MongoDB by default (no remote/cloud database needed)
    await mongoose.connect(
      process.env.MONGO || "mongodb://127.0.0.1:27017/wanderlust"
    );
    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error.message);
    throw error;
  }
};

// API Routes
app.use("/api/auth", authRoute);
app.use("/api/hotels", hotelRoute);
app.use("/api/users", userRoute);
app.use("/api/flights", flightRoute);
app.use("/api/agents", agentRoute);

// Error Handling Middleware
app.use((err, req, res, next) => {
  const errStatus = err.status || 500;
  const errMessage = err.message || "Something went wrong";
  return res.status(errStatus).json({
    success: false,
    status: errStatus,
    message: errMessage,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
});

// Test Route
app.get("/", (req, res) => {
  res.send("Hi in the main");
});

// Start Server (only after the database is reachable)
connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Connected to Backend on Port ${PORT}`);
    });
  })
  .catch(() => {
    console.error(
      "Server not started. Check that MongoDB is running and MONGO in .env is correct."
    );
    process.exit(1);
  });
