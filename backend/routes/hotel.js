import express from "express";
import mongoose from "mongoose";
import {
  getHotels,
  getHotel,
  autocomplete,
  featured,
  countByCity,
} from "../contollers/hotel.js";

const router = express.Router();

// ============================
// Hotel Routes
// ============================

// Get all hotels
router.get("/", getHotels);

// Get a specific hotel by ID
router.get("/find/:id", getHotel);

// ============================
// Hotel Search and Filter Routes
// ============================

// Get hotels count by city
router.get("/countByCity", countByCity);

// ============================
// Featured Hotel Routes
// ============================

router.get("/featured", featured);

// ============================
// Hotel Autocomplete Routes
// ============================

router.get("/autocomplete", autocomplete);

export default router;
