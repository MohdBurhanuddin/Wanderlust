import pkg from "jsonwebtoken"; // Import the whole module as `pkg`
const { verify } = pkg; // Destructure the `verify` function from `pkg`
import { createError } from "./error.js"; // Import the custom error creation function

// --------------------------------------
// Token Verification Middleware
// --------------------------------------
export const verifyToken = (req, res, next) => {
  // Retrieve the token from the request cookies
  // (fall back to an "Authorization: Bearer <token>" header, which some pages send)
  const authHeader = req.headers.authorization || "";
  const bearer = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const token =
    req.cookies.access_token ||
    (bearer && bearer !== "undefined" ? bearer : null);

  // If the token is missing, respond with a 401 Unauthorized error
  if (!token) {
    return next(createError(401, "You are not authenticated"));
  }

  // Verify the token using the secret stored in the environment variables
  verify(token, process.env.JWT, (err, user) => {
    if (err) {
      // If there's an error with the token, respond with a 403 Forbidden error
      return next(createError(403, "Token is not valid"));
    }
    // Attach the user object (decoded from the token) to the request
    req.user = user;
    console.log(req.user); // Log the user for debugging purposes (can be removed later)
    next(); // Continue to the next middleware or route handler
  });
};

// ---------------------------------------
// Middleware to verify that the user is authorized to access a specific resource
// ---------------------------------------
export const verifyUser = (req, res, next) => {
  // First, verify the token
  verifyToken(req, res, next, () => {
    // Check if the user ID in the token matches the requested ID or if the user is an admin
    if (req.user._id === req.params.id || req.user.admin) {
      next(); // If authorized, proceed to the next middleware or route handler
    } else {
      // If not authorized, respond with a 401 Unauthorized error
      return next(createError(401, "You are not authorized"));
    }
  });
};

// ---------------------------------------
// Middleware to verify that the user is an admin
// ---------------------------------------
export const verifyAdmin = (req, res, next) => {
  // First, verify the token
  verifyToken(req, res, next, () => {
    // Check if the user has an admin role
    if (req.user.admin) {
      next(); // If user is an admin, proceed to the next middleware or route handler
    } else {
      // If not an admin, respond with a 401 Unauthorized error
      return next(createError(401, "You are not authorized"));
    }
  });
};

// ---------------------------------------
// Middleware to verify that the user is an agent
// ---------------------------------------
export const verifyAgent = (req, res, next) => {
  // First, verify the token
  verifyToken(req, res, (err) => {
    if (err) return next(err); // If there was an error verifying the token, handle it
    // Check if the user role is 'agent' or 'admin'
    if (req.user.role === "agent" || req.user.role === "admin") {
      next(); // If the user is an agent or admin, proceed to the next middleware or route handler
    } else {
      // If the user is not an agent or admin, respond with a 403 Forbidden error
      return next(createError(403, "You are not authorized as an agent"));
    }
  });
};
