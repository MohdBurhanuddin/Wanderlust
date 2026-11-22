import express from "express";
import { register, login, registerAgent } from "../contollers/auth.js";

const router = express.Router();

// ============================
// Authentication Routes
// ============================

// Register a new user
router.post("/register", register);

// User login
router.post("/login", login);

// Register a new agent
router.post("/registerAgent", registerAgent);

export default router;
