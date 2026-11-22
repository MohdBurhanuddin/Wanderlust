import express from "express";
import { verifyToken, verifyAgent } from "../utils/verifyToken.js";
import {
  getAgentRequests,
  processRequest,
  getAgentClients,
  updateAgentProfile,
  getTravelAgents,
  getTravelAgent,
  getAgentCancelledRequests,
} from "../contollers/agent.js";

const router = express.Router();

// ============================
// Agent Routes
// ============================

router.get("/getAgents", getTravelAgents);

router.get("/getAgent/:id", getTravelAgent);

// ============================
// Agent Request Routes
// ============================

router.get("/my-requests", verifyToken, verifyAgent, getAgentRequests);

// Accept or reject a hire request
router.patch("/request/:requestId", verifyToken, verifyAgent, processRequest);

// ============================
// Agent Client Management Routes
// ============================

router.get("/my-clients", verifyToken, verifyAgent, getAgentClients);

// ============================
// Agent Profile Management Routes
// ============================

router.put("/profile", verifyToken, verifyAgent, updateAgentProfile);

// ============================
// Agent Cancelled Request Routes
// ============================

router.get(
  "/my-cancelled-requests",
  verifyToken,
  verifyAgent,
  getAgentCancelledRequests
);

export default router;
