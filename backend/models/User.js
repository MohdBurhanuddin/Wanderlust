import mongoose from "mongoose";
// ----------------------------------------------------
// General User Schema
// -----------------------------------------------------
const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "agent", "admin"], required: true },
  },
  { timestamps: true, discriminatorKey: "role" }
);

// -----------------------------------------------------
// Agent-specific Schema with additional fields for experience, languages, specialties, etc.
// -----------------------------------------------------
const UserSpecificSchema = new mongoose.Schema(
  {
    userPreferences: {
      destination: { type: String, required: false },
      departureLocation: { type: String, required: false },
      startDate: { type: Date, required: false },
      endDate: { type: Date, required: false },
      budget: { type: Number, required: false },
      interests: [{ type: String }],
      foodPreferences: [{ type: String }],
      travelStyle: {
        type: String,
        enum: ["standard", "luxury", "budget"],
        default: "standard",
      },
      pace: { type: Number, default: 3 }, // 1-5 scale
      adults: { type: Number, default: 1 },
      kids: { type: Number, default: 0 },
    },
    hotelPreferences: [
      {
        hotelId: { type: String, required: true },
        id: { type: String, required: true },
      },
    ],
    flightPreferences: [
      {
        token: { type: String, required: true },
        itineraryId: { type: String, required: true },
        price: { type: Number, required: true },
      },
    ],
    packages: [
      {
        hotelId: { type: String, required: true },
        id: { type: String, required: true }, // hotel's encoded id
        itineraryId: { type: String, required: true },
        token: { type: String, required: true },
        totalCost: { type: Number, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    // Separate flight and hotel details as separate objects with arrays
    reservations: [
      {
        type: { type: String, enum: ["flight", "hotel"], required: true },
        itemId: { type: String, required: true },
        date: { type: Date },
        isBookmarked: { type: Boolean, default: false },
        isBooked: { type: Boolean, default: false },
      },
    ],
    // Agent Reservation (user's interaction with agents)
    userReservation: {
      userHiredAgents: [
        {
          agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          startDate: { type: Date, required: true },
          endDate: { type: Date, required: true },
          status: {
            type: String,
            enum: ["active", "cancelled"],
            default: "active",
          },
          hiredAt: { type: Date, default: Date.now },
        },
      ],
      userHireRequests: [
        {
          agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          startDate: { type: Date, required: true },
          endDate: { type: Date, required: true },
          status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
          },
          createdAt: { type: Date, default: Date.now, expires: "2d" },
        },
      ],
      userCancelledRequest: [
        {
          agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          startDate: { type: Date, required: true },
          endDate: { type: Date, required: true },
          cancelledAt: { type: Date, default: Date.now },
          status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "rejected", // Default set to "rejected"
          },
        },
      ],
    },
  },
  { timestamps: true }
);

// -----------------------------------------------------
// Agent-specific Schema
// -----------------------------------------------------
const AgentSpecificSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  experienceYears: { type: Number, required: true },
  languagesSpoken: [
    {
      type: String,
      enum: [
        "English",
        "Spanish",
        "French",
        "German",
        "Italian",
        "Chinese",
        "Japanese",
        "Arabic",
        "Russian",
        "Portuguese",
      ],
      required: true,
    },
  ],
  specialties: [
    {
      type: String,
      enum: [
        "Adventure Travel",
        "Luxury Travel",
        "Budget Travel",
        "Family Vacations",
        "Honeymoons",
        "Cultural Tours",
        "Eco Tourism",
        "Cruises",
        "Beach Vacations",
        "City Breaks",
      ],
      required: true,
    },
  ],
  bio: { type: String, minlength: 50, maxlength: 300, required: true },

  // Price and Location
  price: {
    amount: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    description: { type: String, required: true },
  },
  location: {
    country: { type: String, required: true },
    state: { type: String },
    city: { type: String, required: true },
  },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  availability: { type: Boolean, default: true },

  // Agent's interactions with users
  agentReservation: {
    agentHireRequests: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
        createdAt: { type: Date, default: Date.now, expires: "2d" },
      },
    ],
    agentHiredUsers: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        status: {
          type: String,
          enum: ["active", "cancelled"],
          default: "active",
        },
        hiredAt: { type: Date, default: Date.now },
      },
    ],
    agentCancelledRequest: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        cancelledAt: { type: Date, default: Date.now },
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "rejected", // Default set to "rejected"
        },
      },
    ],
  },
});

// ------------------------------------------------------
// Export the models
// ------------------------------------------------------
export const User = mongoose.model("User", UserSchema);
export const UserModel = User.discriminator("user", UserSpecificSchema);
export const AgentModel = User.discriminator("agent", AgentSpecificSchema);
