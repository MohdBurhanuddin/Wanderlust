import express from "express";
import mongoose from "mongoose";
import { User, UserModel, AgentModel } from "../models/User.js"; // Import User models
import { createError } from "../utils/error.js"; // Import custom error handling function
import {
  allHotels,
  findHotelById,
  searchFlights,
  resolveAirport,
} from "../data/catalog.js";

const router = express.Router();

// ----------------------------------------------------
// Get a single user by ID
// This function retrieves a user from the database based on the provided ID in the request parameters.
// -----------------------------------------------------
export const getUser = async (req, res, next) => {
  try {
    // Fetch user by ID from request params
    const user = await User.findById(req.params.id);
    res.status(200).json(user); // Send the user data in response
  } catch (err) {
    next(err); // Handle any errors that occur
  }
};

// ----------------------------------------------------
// Get all users
// This function retrieves all users from the database and sends them in the response.
// -----------------------------------------------------
export const getUsers = async (req, res, next) => {
  try {
    // Fetch all users from the database
    const user = await User.find();
    res.status(200).json(user); // Send all users in response
  } catch (err) {
    next(err); // Handle any errors that occur
  }
};

// ----------------------------------------------------
// Request an agent for hire
// This function allows a user to request an agent for a specific date range.
// ------------------------------------------------------
export const requestAgent = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.body; // Extract the start and end dates from request body
    const userId = req.user.id; // Get the authenticated user's ID
    const agentId = req.params.agentId; // Get the agent's ID from request parameters

    console.log("Requesting Agent:", startDate, endDate, userId, agentId);

    // Check if the user and agent IDs are valid MongoDB ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(userId) ||
      !mongoose.Types.ObjectId.isValid(agentId)
    ) {
      return next(createError(400, "Invalid user or agent ID")); // Return error if invalid
    }

    // Check if the start and end dates are provided
    if (!startDate || !endDate) {
      return next(createError(400, "Start and end dates are required"));
    }

    // Convert dates to Date objects and validate the format
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) {
      return next(createError(400, "Invalid date format")); // Return error if invalid date
    }

    // Ensure that the end date is after the start date
    if (start >= end) {
      return next(createError(400, "End date must be after start date"));
    }

    // Find Agent and User
    const agent = await AgentModel.findById(agentId); // Find agent by ID
    if (!agent) {
      return next(createError(404, "Agent not found")); // Return error if agent doesn't exist
    }

    const user = await UserModel.findById(userId); // Find user by ID
    if (!user) {
      return next(createError(404, "User not found")); // Return error if user doesn't exist
    }

    // Check if there's an existing pending request for this user and agent
    const userRequestIndex = user.userReservation.userHireRequests.findIndex(
      (req) => req.agentId.toString() === agentId && req.status === "pending"
    );

    const agentRequestIndex =
      agent.agentReservation.agentHireRequests.findIndex(
        (req) => req.userId.toString() === userId && req.status === "pending"
      );

    const now = new Date();

    if (userRequestIndex !== -1 && agentRequestIndex !== -1) {
      // Both sides have pending request: Overwrite both
      user.userReservation.userHireRequests[userRequestIndex].startDate = start;
      user.userReservation.userHireRequests[userRequestIndex].endDate = end;
      user.userReservation.userHireRequests[userRequestIndex].createdAt = now;

      agent.agentReservation.agentHireRequests[agentRequestIndex].startDate =
        start;
      agent.agentReservation.agentHireRequests[agentRequestIndex].endDate = end;
      agent.agentReservation.agentHireRequests[agentRequestIndex].createdAt =
        now;
    } else {
      // No pending request exists: Create new request in both user and agent documents
      user.userReservation.userHireRequests.push({
        agentId: agent._id,
        startDate: start,
        endDate: end,
        status: "pending",
        createdAt: now,
      });

      agent.agentReservation.agentHireRequests.push({
        userId: user._id,
        startDate: start,
        endDate: end,
        status: "pending",
        createdAt: now,
      });
    }

    // Save Both Documents
    await Promise.all([user.save(), agent.save()]); // Save both the user and agent documents

    // Respond to client
    res.status(200).json({
      success: true,
      message: "Request sent successfully!",
      data: {
        agentId: agent._id,
        startDate,
        endDate,
        status: "pending",
      },
    });
  } catch (err) {
    console.error("Error in requestAgent:", err);
    next(err); // Handle any errors that occur
  }
};

// ----------------------------------------------------
// Get all pending requests for a user
// This function retrieves all pending requests for the authenticated user and includes agent details.
// -----------------------------------------------------
export const getUserRequests = async (req, res, next) => {
  try {
    const userId = req.user.id; // Get the authenticated user's ID

    const user = await UserModel.findById(userId); // Find user by ID
    if (!user) {
      return next(createError(404, "User not found")); // Return error if user doesn't exist
    }

    // Get all pending requests for the user
    const pendingRequests = user.userReservation?.userHireRequests || [];

    // Fetch agent details for each request
    const requestsWithAgentDetails = await Promise.all(
      pendingRequests.map(async (request) => {
        const agent = await mongoose.connection.db
          .collection("users")
          .findOne({ _id: new mongoose.Types.ObjectId(request.agentId) });

        return {
          ...request.toObject(),
          agent: agent
            ? {
                _id: agent._id,
                username: agent.username,
                email: agent.email,
                city: agent.city,
                phone: agent.phone,
                price: agent.price,
                location: agent.location,
                rating: agent.rating,
              }
            : null,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: requestsWithAgentDetails.length,
      data: requestsWithAgentDetails,
    });
  } catch (err) {
    next(err); // Handle any errors that occur
  }
};

// ----------------------------------------------------
// Get all hired agents for a user
// This function retrieves all hired agents for the authenticated user and includes agent details.
// -----------------------------------------------------
export const getUserHiredAgents = async (req, res, next) => {
  try {
    const userId = req.user.id; // Get the authenticated user's ID

    const user = await UserModel.findById(userId); // Find user by ID
    if (!user) {
      return next(createError(404, "User not found")); // Return error if user doesn't exist
    }

    // Retrieve all hired agents
    const hiredAgents = user.userReservation.userHiredAgents || [];

    // Fetch agent details for each hired agent
    const agentDetails = await Promise.all(
      hiredAgents.map(async (hiredAgent) => {
        // Only include active relationships (where status is "active")
        if (hiredAgent.status !== "active") {
          return null;
        }

        const agent = await AgentModel.findById(hiredAgent.agentId);
        return agent
          ? {
              _id: agent._id,
              username: agent.username,
              email: agent.email,
              relationship: {
                startDate: hiredAgent.startDate,
                endDate: hiredAgent.endDate,
                hiredAt: hiredAgent.hiredAt,
                status: hiredAgent.status,
                _id: hiredAgent._id, // Include hiredAgent's ID for reference
              },
            }
          : null;
      })
    );

    const validAgents = agentDetails.filter((agent) => agent !== null); // Remove null values

    res.status(200).json({
      success: true,
      count: validAgents.length,
      data: validAgents,
    });
  } catch (err) {
    next(err); // Handle any errors that occur
  }
};

// ----------------------------------------------------
// Get all cancelled agents for a user
// This function retrieves all cancelled agents for the authenticated user and includes agent details.
// -----------------------------------------------------
export const getUserCancelledAgents = async (req, res, next) => {
  try {
    const userId = req.user.id; // Get the authenticated user's ID

    const user = await UserModel.findById(userId); // Find user by ID
    if (!user) {
      return next(createError(404, "User not found")); // Return error if user doesn't exist
    }

    // Retrieve all cancelled agents
    const cancelledAgents = user.userReservation.userCancelledRequest || [];

    // Fetch agent details for each cancelled request
    const cancelledAgentDetails = await Promise.all(
      cancelledAgents.map(async (cancelledAgent) => {
        // Only include cancelled requests (status is "rejected" or "cancelled")
        if (
          cancelledAgent.status !== "rejected" &&
          cancelledAgent.status !== "cancelled"
        ) {
          return null;
        }

        const agent = await AgentModel.findById(cancelledAgent.agentId);
        return agent
          ? {
              _id: agent._id,
              username: agent.username,
              email: agent.email,
              request: {
                startDate: cancelledAgent.startDate,
                endDate: cancelledAgent.endDate,
                cancelledAt: cancelledAgent.cancelledAt,
                status: cancelledAgent.status,
                _id: cancelledAgent._id, // Include cancelledAgent's ID for reference
              },
            }
          : null;
      })
    );

    const validCancelledAgents = cancelledAgentDetails.filter(
      (agent) => agent !== null
    ); // Remove null values

    res.status(200).json({
      success: true,
      count: validCancelledAgents.length,
      data: validCancelledAgents,
    });
  } catch (err) {
    next(err); // Handle any errors that occur
  }
};

// ----------------------------------------------------
// Bookmarking a hotel or flight
// This function allows a user to bookmark a hotel or flight by toggling its bookmark status.
// -----------------------------------------------------
export const bookmarkItem = async (req, res) => {
  const { id, type, action } = req.body;
  const userId = req.user.id;

  if (
    !id ||
    !type ||
    (type !== "hotel" && type !== "flight") ||
    (action !== "bookmark" && action !== "book")
  ) {
    return res.status(400).send({
      error:
        "Invalid request. 'id', 'type' ('hotel' or 'flight'), and 'action' ('bookmark' or 'book') are required.",
    });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send({ error: "User not found." });
    }

    let reservation = user.reservations.find(
      (r) => r.type === type && r.itemId === id
    );

    if (reservation) {
      if (action === "bookmark") {
        reservation.isBookmarked = !reservation.isBookmarked;
      } else if (action === "book") {
        reservation.isBooked = !reservation.isBooked;
      }
    } else {
      // Create new entry with appropriate flags
      reservation = {
        type,
        itemId: id,
        isBookmarked: action === "bookmark",
        isBooked: action === "book",
      };
      user.reservations.push(reservation);
    }

    await user.save();

    return res.status(200).send({
      message: `${type} ${action} ${
        reservation ? "toggled" : "added"
      } successfully.`,
      data: {
        isBookmarked: reservation
          ? reservation.isBookmarked
          : action === "bookmark",
        isBooked: reservation ? reservation.isBooked : action === "book",
      },
    });
  } catch (error) {
    console.error("Reservation toggle error:", error);
    return res.status(500).send({ error: "Server error" });
  }
};

export const getBookmarkStatus = async (req, res) => {
  const { id, type } = req.query;
  const userId = req.user.id;

  console.log("Fetching bookmark status for:", id, type, userId);

  if (!id || !type) {
    return res.status(400).send("Missing 'id' or 'type'.");
  }

  try {
    const user = await User.findById(userId);
    const reservation = user?.reservations?.find(
      (r) => r.itemId === id && r.type === type
    );

    return res.status(200).json({
      isBookmarked: reservation?.isBookmarked || false,
      isBooked: reservation?.isBooked || false,
    });
  } catch (error) {
    console.error("Error fetching bookmark status:", error);
    res.status(500).send("Server error");
  }
};

// PATCH /api/preferences
export const updateUserPreferences = async (req, res) => {
  try {
    const userId = req.user.id; // From cookie-based auth middleware
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const preferenceFields = [
      "destination",
      "departureLocation",
      "startDate",
      "endDate",
      "budget",
      "interests",
      "foodPreferences",
      "travelStyle",
      "pace",
      "adults",
      "kids",
    ];

    const updateData = {};
    for (const field of preferenceFields) {
      const value = req.body[field];
      if (value !== undefined && value !== null) {
        updateData[`userPreferences.${field}`] = value;
      }
    }

    // Check if user already exists
    let userDoc = await UserModel.findById(userId);

    if (!userDoc) {
      // Insert new document
      userDoc = new UserModel({
        _id: userId,
        userPreferences: {},
      });

      for (const key in updateData) {
        const fieldKey = key.split(".")[1];
        userDoc.userPreferences[fieldKey] = req.body[fieldKey];
      }

      await userDoc.save();
      return res
        .status(201)
        .json({ message: "Preferences created", data: userDoc });
    } else {
      // Update only specified fields
      const updatedDoc = await UserModel.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
      );

      return res
        .status(200)
        .json({ message: "Preferences updated", data: updatedDoc });
    }
  } catch (error) {
    console.error("Update error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ============================================================================
// Chatbot
// Uses Google Gemini when API_KEY is set in .env; otherwise answers locally
// from the Wanderlust catalog (hotels / flights from mock-data.json).
// ============================================================================
export const nightsBetween = (start, end) => {
  const s = new Date(start);
  const e = new Date(end);
  const n = Math.round((e - s) / 86400000);
  return Number.isFinite(n) && n > 0 ? n : 5;
};

const localChatReply = (messages, preferences) => {
  const last = String(messages[messages.length - 1]?.message || "");
  const isFirst = messages.length <= 1;

  // Destination: a city mentioned in the latest message, else the saved preference
  const mentioned = allHotels().find((h) =>
    last.toLowerCase().includes(h.city.toLowerCase())
  );
  const destination = mentioned?.city || preferences.destination;
  const budget = Number(preferences.budget) || null;
  const nights = nightsBetween(preferences.startDate, preferences.endDate);
  const lines = [];

  if (isFirst) {
    lines.push(
      "Hello and welcome to **Wanderlust**! I'm your travel assistant. 🌍"
    );
  }

  if (!destination) {
    lines.push(
      "Tell me where you'd like to go (for example *Paris*, *Dubai*, *Tokyo* or *Lahore*) and your budget, and I'll suggest hotels, flights and things to do."
    );
    return lines.join("\n\n");
  }

  const cityHotels = allHotels().filter(
    (h) => h.city.toLowerCase() === destination.toLowerCase()
  );
  const affordable = budget
    ? cityHotels.filter((h) => h.lowestPrice * nights <= budget * 0.7)
    : cityHotels;
  const picks = (affordable.length ? affordable : cityHotels)
    .sort((a, b) => b.reviewScore - a.reviewScore)
    .slice(0, 3);

  lines.push(
    `Here is a plan for **${destination}**` +
      (budget ? ` with a budget of **$${budget}**` : "") +
      ` for about **${nights} night${nights > 1 ? "s" : ""}**:`
  );

  if (picks.length) {
    lines.push(
      "**Where to stay**\n" +
        picks
          .map(
            (h) =>
              `- **${h.name}** (${h.starRating}★, rated ${h.reviewScore}/5) – from $${h.lowestPrice}/night. ${h.description}`
          )
          .join("\n")
    );
  } else {
    lines.push(
      `I don't have hotels for ${destination} in the catalog yet, but you can search it on the Hotels page and we'll show the best available stays.`
    );
  }

  const fromAirport = preferences.departureLocation
    ? resolveAirport(preferences.departureLocation)
    : null;
  const toAirport = resolveAirport(destination);
  if (fromAirport && toAirport && fromAirport.skyId !== toAirport.skyId) {
    const date =
      (preferences.startDate && String(preferences.startDate).slice(0, 10)) ||
      new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const result = searchFlights({
      from: fromAirport.skyId,
      to: toAirport.skyId,
      departDate: date,
    });
    const cheapest = result.data.itineraries[0];
    if (cheapest) {
      lines.push(
        `**Getting there**\n- Flights from ${fromAirport.city} (${fromAirport.skyId}) to ${toAirport.city} (${toAirport.skyId}) start at about **${cheapest.price.formatted}** with ${cheapest.legs[0].carriers.marketing[0].name}.`
      );
    }
  }

  const interests = preferences.interests || [];
  if (interests.length) {
    lines.push(
      `**Things to do** based on your interests (${interests.join(
        ", "
      )}): ask me about any of them and I'll go into detail, or hire one of our travel agents from your dashboard for a fully planned itinerary.`
    );
  }

  if (budget && picks.length) {
    const est = picks[0].lowestPrice * nights;
    lines.push(
      `💡 Estimated stay at ${picks[0].name}: **$${est}** for ${nights} nights, leaving about **$${Math.max(
        budget - est,
        0
      )}** for flights, food and activities.`
    );
  }
  return lines.join("\n\n");
};

export const getChatbotResponse = async (req, res) => {
  const { messages = [] } = req.body;
  const preferences = req.body.preferences || {};

  const API_KEY = process.env.API_KEY; // optional Google Gemini API key
  const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

  // No key configured -> answer locally (fully offline)
  if (!API_KEY) {
    return res.json({ reply: localChatReply(messages, preferences) });
  }

  try {
    const initialPromptArr = [
      {
        text: "You are a professional assistant for a travel and tours company named Wanderlust, and you will be getting questions from users of the company. You are tasked to answer those questions in a friendly and professional manner.",
      },
      {
        text: "Only greet the user on the initial message. Avoid repeating greetings in later responses.",
      },
      {
        text: "Ask users about their budget, and interest, and then based on the inputs help them plan their next vacation or travel destination. Recommend them the big tourist attractions, and in an engaging way help them decide where do they want to go next.",
      },
      {
        text: "Give detailed answers regarding traveling and tours. Only provide concise answers if a user requests them. Build up on the responses of users, and make the chat interesting.",
      },
      {
        text: "Do not entertain any irrelevant requests that are not related to traveling or exploring the world.",
      },
    ];

    const contextMessage = {
      text: `User preferences: Destination: ${
        preferences.destination
      }, Travel dates: ${preferences.startDate} to ${
        preferences.endDate
      }, Budget: $${preferences.budget}, Interests: ${(
        preferences.interests || []
      ).join(", ")}, Travel style: ${preferences.travelStyle}, Pace: ${
        preferences.pace
      }/5, Travelers: ${preferences.adults} adults and ${
        preferences.kids
      } kids.`,
    };

    const isFirstMessage = messages.length === 1;
    const parts = isFirstMessage
      ? [
          ...initialPromptArr,
          contextMessage,
          ...messages.map((m) => ({ text: m.message })),
        ]
      : messages.slice(-6).map((m) => ({ text: m.message }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts }] }),
      }
    );
    const data = await response.json();
    if (!response.ok) throw new Error("Gemini API returned an error");

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, no response.";
    res.json({ reply });
  } catch (err) {
    console.error("Gemini failed, using local chatbot:", err.message);
    res.json({ reply: localChatReply(messages, preferences) });
  }
};

// ============================================================================
// Hotel matching (replaces the old Python service on port 5000)
// Ranks a city's hotels against the user's saved preferences.
// ============================================================================
const STYLE_KEYWORDS = {
  luxury: ["luxury", "palace", "spa", "private", "fine dining", "villa", "butler"],
  budget: ["budget", "hostel", "compact", "affordable", "shared", "value"],
  standard: ["modern", "central", "comfortable", "boutique", "restaurant"],
};

const scoreHotel = (hotel, prefs = {}, nights = 5) => {
  const text = `${hotel.name} ${hotel.description} ${hotel.amenities.join(
    " "
  )} ${hotel.propertyType}`.toLowerCase();
  let score = hotel.reviewScore; // base: guest rating (0-5)

  // interests & food preferences mentioned in the hotel text
  for (const word of [...(prefs.interests || []), ...(prefs.foodPreferences || [])]) {
    const w = String(word).toLowerCase();
    if (w && text.includes(w)) score += 1;
    else if (w.split(" ").some((part) => part.length > 3 && text.includes(part)))
      score += 0.5;
  }

  // travel style
  const style = prefs.travelStyle || "standard";
  for (const kw of STYLE_KEYWORDS[style] || []) if (text.includes(kw)) score += 0.4;
  if (style === "luxury") score += (hotel.starRating - 3) * 0.4;
  if (style === "budget") score += (3 - hotel.starRating) * 0.4;

  // budget fit (hotel should use at most ~70% of the trip budget)
  const budget = Number(prefs.budget) || 0;
  if (budget) {
    const cost = hotel.lowestPrice * nights;
    score += cost <= budget * 0.7 ? 1 : -Math.min(3, (cost - budget * 0.7) / (budget * 0.3));
  }
  return Math.round(score * 100) / 100;
};

export const rankHotelsForUser = (city, prefs) => {
  const nights = nightsBetween(prefs?.startDate, prefs?.endDate);
  const cityKey = String(city || "").toLowerCase();
  return allHotels()
    .filter((h) => h.city.toLowerCase() === cityKey)
    .map((h) => ({ hotel: h, score: scoreHotel(h, prefs, nights) }))
    .sort((a, b) => b.score - a.score);
};

// GET /api/users/get/allhotelid?query=Paris  -> hotel descriptions + ranking
export const collectHotelIds = async (req, res) => {
  const query = req.query.query || req.body?.query;
  if (!query) return res.status(400).json({ message: "query (city) is required." });

  const hotels = allHotels().filter(
    (h) => h.city.toLowerCase() === String(query).toLowerCase()
  );
  if (!hotels.length) {
    return res.status(200).json({ message: "No hotels found for the given criteria." });
  }
  const finalOutput = {
    city: query,
    hotelDetail: hotels.map((h) => ({
      id: h.id,
      hotelId: h.hotelId,
      description: `${h.description}\n\nGeneral Info:\nname: ${h.name}\nstars: ${h.starRating}\namenities: ${h.amenities.join(", ")}`,
    })),
  };
  const ranked = rankHotelsForUser(query, {});
  res.status(200).json({
    message: "Hotel details collected successfully.",
    finalOutput,
    pythonResponse: {
      hotelIds: ranked.map(({ hotel, score }) => ({ hotelId: hotel.hotelId, id: hotel.id, score })),
    },
  });
};

// POST /api/users/get/getBestHotels?userId=...&city=...
export const getBestHotels = async (req, res) => {
  const userId = req.query.userId || req.body?.userId;
  const city = req.query.city || req.body?.city;

  if (!userId || !city) {
    return res.status(400).json({ error: "userId and city are required." });
  }
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ error: "Invalid userId." });
  }

  try {
    const user = await UserModel.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const ranked = rankHotelsForUser(city, user.userPreferences || {});
    if (!ranked.length) {
      return res.status(404).json({ error: `No hotels found in ${city}.` });
    }
    const hotelPreferences = ranked
      .slice(0, 5)
      .map(({ hotel }) => ({ hotelId: hotel.hotelId, id: hotel.id }));

    user.hotelPreferences = hotelPreferences;
    await user.save();

    return res.status(200).json({
      message: `Saved hotel preferences for user ${userId}`,
      hotelPreferences,
      scores: ranked.slice(0, 5).map(({ hotel, score }) => ({ name: hotel.name, score })),
    });
  } catch (error) {
    return res.status(500).json({ error: "An error occurred", details: error.message });
  }
};

// POST /api/users/get/getBestFlights  { fromQuery, toQuery, departDate, returnDate, cabinClass }
export const getBestFlights = async (req, res) => {
  const { fromQuery, toQuery, departDate, returnDate, cabinClass } = req.body;
  const userId = req.user.id;

  if (!fromQuery || !toQuery || !departDate) {
    return res
      .status(400)
      .json({ error: "fromQuery, toQuery, and departDate are required" });
  }

  const from = resolveAirport(fromQuery);
  if (!from) return res.status(404).json({ error: "Could not resolve departure location" });
  const to = resolveAirport(toQuery);
  if (!to) return res.status(404).json({ error: "Could not resolve destination location" });

  try {
    const result = searchFlights({
      from: from.skyId,
      to: to.skyId,
      departDate,
      returnDate,
      cabinClass,
    });
    const bestFlights = result.data.itineraries.map((it) => ({
      token: result.data.token,
      itineraryId: it.id,
      price: it.price.raw,
    }));

    await UserModel.findByIdAndUpdate(userId, {
      $set: { flightPreferences: bestFlights },
    });

    res.json({ message: "Flight preferences saved successfully.", bestFlights });
  } catch (err) {
    console.error("Flight search error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/users/get/getAffordablePackages?checkin=...&checkout=...&budget=...
export const getAffordablePackages = async (req, res) => {
  const userId = req.user.id;
  const params = { ...req.query, ...(req.body || {}) };
  const { checkin, checkout } = params;
  const budget = Number(params.budget);

  if (!checkin || !checkout || !budget) {
    return res
      .status(400)
      .json({ error: "checkin, checkout, and budget are required" });
  }

  try {
    const userData = await UserModel.findById(userId);
    if (!userData) return res.status(404).json({ error: "User not found" });

    const nights = nightsBetween(checkin, checkout);
    const { hotelPreferences = [], flightPreferences = [] } = userData;
    const packages = [];

    for (const pref of hotelPreferences) {
      const hotel = findHotelById(pref.id) || findHotelById(pref.hotelId);
      if (!hotel) continue;
      const hotelCost = hotel.lowestPrice * nights;
      for (const flight of flightPreferences) {
        const totalCost = hotelCost + flight.price;
        if (totalCost <= budget) {
          packages.push({
            hotelId: hotel.hotelId,
            id: hotel.id,
            itineraryId: flight.itineraryId,
            token: flight.token,
            totalCost,
            createdAt: new Date(),
          });
        }
      }
    }
    packages.sort((a, b) => a.totalCost - b.totalCost);

    userData.packages = packages;
    await userData.save();
    res.status(200).json({ packages });
  } catch (error) {
    console.error("Error building packages:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
