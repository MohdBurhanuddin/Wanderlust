// ============================================================================
// Hotel controllers — served from the local catalog (data/mock-data.json),
// no external API needed. Response shapes match the old Skyscanner API.
// ============================================================================
import {
  hotelAutocomplete,
  searchHotels,
  hotelDetail,
  featuredHotels,
  countByCity as countHotelsByCity,
} from "../data/catalog.js";

// ============================
// Autocomplete Route
// GET /api/hotels/autocomplete?query=par
// ============================
export const autocomplete = async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ message: "Query is required" });
  res.status(200).json({ status: true, data: hotelAutocomplete(query) });
};

// ============================
// Hotels Search Route
// GET /api/hotels?entityId=...&checkin=...&checkout=...&min=&max=&page=
// ============================
export const getHotels = async (req, res) => {
  const { entityId, checkin, checkout, min, max, page } = req.query;

  if (!entityId || !checkin || !checkout) {
    return res.status(400).json({
      message: "EntityId, check-in, and check-out dates are required.",
    });
  }

  const minPrice = min ? parseInt(min) : 0;
  const maxPrice = max ? parseInt(max) : Infinity;

  const hotels = searchHotels({
    entityId,
    min: minPrice,
    max: maxPrice,
    page: page || 1,
  });

  if (!hotels.length) {
    return res
      .status(200)
      .json({ message: "No hotels found for the given criteria." });
  }
  res.status(200).json(hotels);
};

// ============================
// Specific Hotel Detail Route
// GET /api/hotels/find/:id
// ============================
export const getHotel = async (req, res) => {
  const data = hotelDetail(req.params.id);
  if (!data) {
    return res
      .status(200)
      .json({ message: "Unable to fetch hotel data", success: false });
  }
  res.status(200).json({ message: "Successful", success: true, data });
};

// ============================
// Featured Hotels Route (home page)
// GET /api/hotels/featured?entityId=<city name>
// ============================
export const featured = async (req, res) => {
  const city = (req.query.entityId || req.query.city || "").trim();
  res.status(200).json(featuredHotels(city));
};

// ============================
// Hotel count per city (home page)
// GET /api/hotels/countByCity?cities=New York,London,Berlin
// ============================
export const countByCity = async (req, res) => {
  const cities = String(req.query.cities || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  res.status(200).json(countHotelsByCity(cities));
};
