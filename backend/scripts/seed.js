// ============================================================================
// Seeds the LOCAL MongoDB with the users & agents from data/mock-data.json
// (generated from wanderlust_mock_data.xlsx).
//
//   npm run seed
//
// Every seeded account uses the same demo password (SEED_PASSWORD below or
// the SEED_PASSWORD env var). Only the seeded accounts are replaced; any
// accounts you registered yourself are left untouched.
// ============================================================================
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { User, UserModel, AgentModel } from "../models/User.js";
import {
  users,
  agents,
  searchFlights,
  resolveAirport,
} from "../data/catalog.js";
import { nightsBetween, rankHotelsForUser } from "../contollers/user.js";

// ----------------------------------------------------------------------------
// Recommendations for one user, computed from the mock data:
//   hotelPreferences  - top hotels in their destination matched to their prefs
//   flightPreferences - cheapest flights for their route & dates
//   packages          - hotel + flight combos that fit their budget
// Spreadsheet values come first; computed ones are added after them.
// ----------------------------------------------------------------------------
const buildRecommendations = (u) => {
  const prefs = u.userPreferences || {};
  const nights = nightsBetween(prefs.startDate, prefs.endDate);
  const budget = Number(prefs.budget) || 0;

  const ranked = rankHotelsForUser(prefs.destination, prefs).slice(0, 3);
  const hotelPrefs = [...(u.hotelPreferences || [])];
  for (const { hotel } of ranked) {
    if (!hotelPrefs.some((h) => h.hotelId === hotel.hotelId))
      hotelPrefs.push({ hotelId: hotel.hotelId, id: hotel.id });
  }

  const flightPrefs = [...(u.flightPreferences || [])];
  const from = resolveAirport(prefs.departureLocation || "");
  const to = resolveAirport(prefs.destination || "");
  if (from && to && prefs.startDate) {
    const result = searchFlights({
      from: from.skyId,
      to: to.skyId,
      departDate: String(prefs.startDate).slice(0, 10),
      returnDate: prefs.endDate ? String(prefs.endDate).slice(0, 10) : null,
    });
    for (const it of result.data.itineraries.slice(0, 3)) {
      if (!flightPrefs.some((f) => f.itineraryId === it.id))
        flightPrefs.push({ token: result.data.token, itineraryId: it.id, price: it.price.raw });
    }
  }

  const packages = [...(u.packages || [])];
  const combos = [];
  for (const { hotel } of ranked) {
    for (const f of flightPrefs) {
      const totalCost = hotel.lowestPrice * nights + f.price;
      if (!budget || totalCost <= budget)
        combos.push({ hotelId: hotel.hotelId, id: hotel.id, itineraryId: f.itineraryId, token: f.token, totalCost });
    }
  }
  combos.sort((a, b) => a.totalCost - b.totalCost);
  for (const c of combos) {
    if (packages.length >= 5) break;
    if (!packages.some((p) => p.hotelId === c.hotelId && p.itineraryId === c.itineraryId))
      packages.push({ ...c, createdAt: new Date() });
  }

  return { hotelPreferences: hotelPrefs, flightPreferences: flightPrefs, packages };
};

dotenv.config();

const MONGO = process.env.MONGO || "mongodb://127.0.0.1:27017/wanderlust";
const SEED_PASSWORD = process.env.SEED_PASSWORD || "Wanderlust@123";

const run = async () => {
  await mongoose.connect(MONGO);
  console.log(`Connected to ${MONGO}`);

  const password = await bcrypt.hash(SEED_PASSWORD, 10);
  const all = [...users, ...agents];

  // Remove previous copies of the seeded accounts (same id, username or email)
  const removed = await User.deleteMany({
    $or: [
      { _id: { $in: all.map((d) => d._id) } },
      { username: { $in: all.map((d) => d.username) } },
      { email: { $in: all.map((d) => d.email) } },
    ],
  });

  // Pending hire requests are only "fresh" for 2 days in the app, so date them now
  const now = new Date();
  const freshen = (list = []) => list.map((r) => ({ ...r, createdAt: now }));

  for (const u of users) {
    const doc = { ...u, ...buildRecommendations(u), password };
    if (doc.userReservation) {
      doc.userReservation = {
        ...doc.userReservation,
        userHireRequests: freshen(doc.userReservation.userHireRequests),
      };
    }
    await new UserModel(doc).save();
  }

  for (const a of agents) {
    const doc = { ...a, password };
    if (doc.agentReservation) {
      doc.agentReservation = {
        ...doc.agentReservation,
        agentHireRequests: freshen(doc.agentReservation.agentHireRequests),
      };
    }
    await new AgentModel(doc).save();
  }

  console.log(
    `Seed complete: ${users.length} users, ${agents.length} agents (replaced ${removed.deletedCount} existing).`
  );
  console.log(`Login with any seeded username, e.g. "aria_bennett" or "claire_voyage".`);
  console.log(`Password for all seeded accounts: ${SEED_PASSWORD}`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error("Seeding failed:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
