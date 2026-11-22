import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User, UserModel, AgentModel } from "../models/User.js"; // Import the User models
import { createError } from "../utils/error.js"; // Utility function to create error messages

// ============================
// Regular User Registration
// Handles user registration by validating inputs and creating a new user in the database
// ============================
export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    // Check if username or email already exists in the database
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Username or Email already in use!",
      });
    }

    // Hash the password for secure storage
    const salt = await bcrypt.genSalt(10); // Generate a salt for hashing
    const hashedPassword = await bcrypt.hash(password, salt); // Hash the password

    // Create a new user with the UserModel (for regular users)
    const newUser = new UserModel({
      username,
      email,
      password: hashedPassword,
      role: "user", // Set role as "user"
    });

    // Save the new user in the database
    await newUser.save();

    res.status(201).json({
      message: "User has been created successfully.",
      userId: newUser._id,
    });
  } catch (err) {
    next(err); // Pass the error to the next middleware (error handler)
  }
};

// ============================
// Login for All User Types
// Handles login for all types of users (based on the discriminator)
// ============================
export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Validate required fields
    if (!username || !password) {
      return next(createError(400, "Username and password are required"));
    }

    // Find the user by username (works for all user types due to the discriminator)
    const user = await User.findOne({ username });

    if (!user) {
      return next(createError(404, "User not found"));
    }

    // Compare the entered password with the stored hashed password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return next(createError(400, "Invalid credentials"));
    }

    // Generate a JWT token for the user session
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT,
      { expiresIn: "1h" } // Set token expiration to 1 hour
    );

    // Remove the password field from the user object before sending it to the client
    const { password: _, ...userDetails } = user._doc;

    // Send the response with the JWT token in a cookie
    res
      .cookie("access_token", token, { httpOnly: true })
      .status(200)
      .json({
        ...userDetails,
        token,
        message: "Login successful",
      });
  } catch (err) {
    next(err); // Pass the error to the next middleware (error handler)
  }
};

// ============================
// Agent Registration
// Handles the registration of agents with additional fields like experience, languages, specialties, etc.
// ============================
export const registerAgent = async (req, res, next) => {
  try {
    const {
      username,
      email,
      password,
      phone,
      experienceYears,
      languagesSpoken,
      specialties,
      bio,
      price,
      location,
    } = req.body;

    // Parse the languages and specialties if they are sent as strings
    const parsedLanguages =
      typeof languagesSpoken === "string"
        ? JSON.parse(languagesSpoken)
        : languagesSpoken;
    const parsedSpecialties =
      typeof specialties === "string" ? JSON.parse(specialties) : specialties;

    const expYears = parseInt(experienceYears); // Parse experience years

    // Validate required fields for agent registration
    if (
      !username ||
      !email ||
      !password ||
      !phone ||
      isNaN(expYears) ||
      !parsedLanguages?.length ||
      !parsedSpecialties?.length ||
      !bio ||
      !price?.amount ||
      !price?.description ||
      !location?.country ||
      !location?.city
    ) {
      return res
        .status(400)
        .json({ message: "All required fields must be filled properly." });
    }

    // Validate the bio length
    if (bio.length < 50 || bio.length > 300) {
      return res
        .status(400)
        .json({ message: "Bio must be between 50 and 300 characters." });
    }

    // Check if the username or email already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Username or Email already exists." });
    }

    // Hash the password for secure storage
    const salt = await bcrypt.genSalt(10); // Generate a salt for hashing
    const hashedPassword = await bcrypt.hash(password, salt); // Hash the password

    // Create the new agent with AgentModel
    const newAgent = new AgentModel({
      username,
      email,
      password: hashedPassword,
      role: "agent", // Set role as "agent"
      phone,
      experienceYears: expYears,
      languagesSpoken: parsedLanguages,
      specialties: parsedSpecialties,
      bio,
      price: {
        amount: parseFloat(price.amount), // Ensure the price is a float
        currency: price.currency || "USD", // Default currency is USD
        description: price.description,
      },
      location: {
        country: location.country,
        state: location.state || "", // Optional state
        city: location.city,
      },
      rating: 0, // Initial rating
      reviewCount: 0, // Initial review count
      availability: true, // Set the agent as available by default
    });

    // Save the new agent in the database
    await newAgent.save();

    res.status(201).json({
      message: "Agent registered successfully!",
      agentId: newAgent._id,
    });
  } catch (error) {
    console.error("Agent Registration Error:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(", ") });
    }

    // Handle unique constraint violations (e.g., duplicate username/email)
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Username or Email already exists." });
    }

    next(error); // Pass the error to the next middleware (error handler)
  }
};
