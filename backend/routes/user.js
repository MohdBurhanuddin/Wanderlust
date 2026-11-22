import express from "express";

import {
  getUser,
  getUserHiredAgents,
  getUsers,
  requestAgent,
  getUserRequests,
  getUserCancelledAgents,
  bookmarkItem,
  getBookmarkStatus,
  updateUserPreferences,
  getChatbotResponse,
  collectHotelIds,
  getBestHotels,
  getBestFlights,
  getAffordablePackages,
} from "../contollers/user.js";
import { verifyAdmin, verifyToken, verifyUser } from "../utils/verifyToken.js";

const router = express.Router();

// ============================
// Authentication Routes
// ============================

router.get("/checkauthentication", verifyToken, (req, res, next) => {
  res.send("hello user, you are logged");
});

router.get("/checkuser/:id", verifyUser, (req, res, next) => {
  res.send("hello user");
});

router.get("/checkadmin/:id", verifyAdmin, (req, res, next) => {
  res.send("hello admin");
});

// ============================
// User Routes
// ============================

router.get("/:id", verifyUser, getUser);

router.get("/", verifyAdmin, getUsers);

// ============================
// Agent Request Routes
// ============================

router.post("/request-agent/:agentId", verifyToken, requestAgent);

// ============================
// User Request Management Routes
// ============================

router.get("/get/my-requests", verifyToken, getUserRequests);

router.get("/get/my-agents", verifyToken, getUserHiredAgents);

router.get("/get/my-cancelled-requests", verifyToken, getUserCancelledAgents);

router.patch("/bookmark", verifyToken, bookmarkItem);

router.get("/get/bookmark-status", verifyToken, getBookmarkStatus);

router.patch("/preferences", verifyToken, verifyUser, updateUserPreferences);

router.post("/chatbot", getChatbotResponse);

router.get("/get/allhotelid", collectHotelIds);

router.post("/get/getBestHotels", getBestHotels);

router.post("/get/getBestFlights", verifyToken, verifyUser, getBestFlights);

router.get(
  "/get/getAffordablePackages",
  verifyToken,
  verifyUser,
  getAffordablePackages
);
export default router;
