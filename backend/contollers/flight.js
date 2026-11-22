// ============================================================================
// Flight controllers — served from the local catalog (data/mock-data.json),
// no external API needed. Response shapes match the old Skyscanner API.
// ============================================================================
import {
  flightAutocomplete,
  searchFlights,
  flightDetail,
} from "../data/catalog.js";

// GET /api/flights/autocomplete?query=lon
export const autocompleteFlight = async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ message: "Query is required" });
  res.status(200).json({ status: true, data: flightAutocomplete(query) });
};

// GET /api/flights/getFlights?fromEntityId=LHR&toEntityId=JFK&departDate=...&returnDate=...&tripType=
export const getFlights = async (req, res) => {
  const { toEntityId: to, fromEntityId: from, departDate, tripType, cabinClass } =
    req.query;
  // the frontend sends "returnedDate"; accept both spellings
  const returnDate = req.query.returnDate || req.query.returnedDate;

  if (!to || !from || !departDate) {
    return res.status(400).json({
      message: 'Query parameters "from", "to", and "departDate" are required.',
    });
  }
  if (tripType === "two-way" && !returnDate) {
    return res.status(400).json({
      message: '"returnDate" is required for two-way trips.',
    });
  }

  res.status(200).json(
    searchFlights({
      from,
      to,
      departDate,
      returnDate: tripType === "two-way" ? returnDate : null,
      cabinClass,
    })
  );
};

// GET /api/flights/get/flightDetail/:id?token=...
export const getFlightDetails = async (req, res) => {
  const flightId = req.params.id;
  if (!flightId) {
    return res.status(400).json({ message: "Flight ID is required" });
  }
  const result = flightDetail(flightId);
  if (!result) {
    return res.status(404).json({ message: "Flight not found" });
  }
  res.status(200).json(result);
};
