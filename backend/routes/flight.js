import express from "express";
import {
  getFlights,
  autocompleteFlight,
  getFlightDetails,
} from "../contollers/flight.js";

const router = express.Router();

// ============================
// Flight Routes
// ============================

// Get all flights

router.get("/getFlights", getFlights);

// Get a specific flight by ID

router.get("/autocomplete", autocompleteFlight);

router.get("/get/flightDetail/:id", getFlightDetails);
export default router;
