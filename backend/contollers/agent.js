import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { createError } from "../utils/error.js";
import { AgentModel, UserModel } from "../models/User.js";

// ------------------------------------------
// Get all travel agents
// This function retrieves all agents from the database
// ------------------------------------------
export const getTravelAgents = async (req, res, next) => {
  try {
    // Fetch all agents, excluding their passwords for security
    const agents = await AgentModel.find().select("-password");

    // Send response with agent data and count
    res.status(200).json({
      success: true,
      count: agents.length,
      data: agents,
    });
  } catch (err) {
    console.error("Error fetching agents:", err);
    next(err); // Pass error to next middleware
  }
};

// ------------------------------------------
// Get a single travel agent by ID
// This function retrieves a specific agent's details using their ID
// ------------------------------------------
export const getTravelAgent = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid agent ID" });
    }

    // Fetch agent by ID
    const agent = await AgentModel.findById(id).select("-password");

    if (!agent) {
      return res
        .status(404)
        .json({ success: false, message: "Agent not found" });
    }

    // Return the found agent's data
    res.status(200).json({
      success: true,
      data: agent,
    });
  } catch (err) {
    console.error("Error fetching agent:", err);
    next(err);
  }
};

// ------------------------------------------
// Get all hire requests for a specific agent
// This function retrieves all hire requests made to the agent
// ------------------------------------------
export const getAgentRequests = async (req, res, next) => {
  try {
    const agentId = req.user.id; // Agent ID from authenticated user

    // Fetch agent details to access hire requests
    const agent = await AgentModel.findById(agentId).lean();
    if (!agent) return next(createError(404, "Agent not found"));

    // Fetch the hireRequests related to this agent
    const hireRequests = agent.agentReservation.agentHireRequests || [];

    if (hireRequests.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // Add user details to each hire request
    const requestsWithUserDetails = await Promise.all(
      hireRequests.map(async (request) => {
        if (!request.userId) return { ...request, user: null };

        const user = await UserModel.findById(request.userId).lean();
        return {
          ...request,
          user: user ? { username: user.username, email: user.email } : null, // If no user found, set user to null
        };
      })
    );

    // Send response with hire request details
    res.status(200).json({
      success: true,
      count: requestsWithUserDetails.length,
      data: requestsWithUserDetails,
    });
  } catch (err) {
    next(err);
  }
};

// ------------------------------------------
// Process hire request (approve or reject)
// This function allows an agent to approve or reject a hire request
// ------------------------------------------
export const processRequest = async (req, res, next) => {
  try {
    const { status } = req.body; // "approved" or "rejected"
    const agentId = req.user.id; // Agent making the decision
    const userId = req.params.requestId; // User who sent the hire request

    // Validate the status input
    if (!status || !["approved", "rejected"].includes(status)) {
      return next(
        createError(400, "Valid status (approved/rejected) is required")
      );
    }

    // Fetch the agent and validate
    const agent = await AgentModel.findById(agentId);
    if (!agent) return next(createError(404, "Agent not found"));

    // Find the hire request in the agent's list of hire requests
    const requestIndex = agent.agentReservation.agentHireRequests.findIndex(
      (req) => req.userId.toString() === userId && req.status === "pending"
    );
    if (requestIndex === -1) return next(createError(404, "Request not found"));

    const request = agent.agentReservation.agentHireRequests[requestIndex];

    // Remove the hire request from the agent's list
    agent.agentReservation.agentHireRequests.splice(requestIndex, 1);

    // Fetch the user and validate
    const user = await UserModel.findById(userId);
    if (!user) return next(createError(404, "User not found"));

    // Remove the hire request from the user's list
    const userRequestIndex = user.userReservation.userHireRequests.findIndex(
      (req) => req.agentId.toString() === agentId && req.status === "pending"
    );
    if (userRequestIndex !== -1) {
      user.userReservation.userHireRequests.splice(userRequestIndex, 1);
    }

    // Process the request based on the status (approved or rejected)
    if (status === "approved") {
      // Add to the agent's hired users list
      agent.agentReservation.agentHiredUsers.push({
        userId,
        startDate: request.startDate,
        endDate: request.endDate,
        status: "active",
        hiredAt: new Date(),
      });

      // Add to the user's hired agents list
      user.userReservation.userHiredAgents.push({
        agentId,
        startDate: request.startDate,
        endDate: request.endDate,
        status: "active",
        hiredAt: new Date(),
      });
    }

    if (status === "rejected") {
      // Add to the agent's cancelled requests list
      agent.agentReservation.agentCancelledRequest.push({
        userId,
        startDate: request.startDate,
        endDate: request.endDate,
        cancelledAt: new Date(),
        status: "rejected",
      });

      // Add to the user's cancelled requests list
      user.userReservation.userCancelledRequest.push({
        agentId,
        startDate: request.startDate,
        endDate: request.endDate,
        cancelledAt: new Date(),
        status: "rejected",
      });
    }

    // Save the updated agent and user data to the database
    await agent.save();
    await user.save();

    // Send response confirming the request status change
    res.status(200).json({
      success: true,
      message: `Request ${status} successfully`,
      data: {
        userId,
        status,
        ...(status === "approved" && {
          startDate: request.startDate,
          endDate: request.endDate,
        }),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ------------------------------------------
// Get all hired users for a specific agent
// This function retrieves all clients hired by the agent
// ------------------------------------------
export const getAgentClients = async (req, res, next) => {
  try {
    const agentId = req.user.id; // Agent's ID from authenticated user

    const agent = await AgentModel.findById(agentId);
    if (!agent) return next(createError(404, "Agent not found"));

    const hiredUsers = agent.agentReservation.agentHiredUsers || [];

    // Retrieve client details for all hired users
    const clientDetails = await Promise.all(
      hiredUsers.map(async (hiredUser) => {
        if (hiredUser.status !== "active") return null;

        const user = await UserModel.findById(hiredUser.userId);
        return user
          ? {
              _id: user._id,
              username: user.username,
              email: user.email,
              relationship: {
                startDate: hiredUser.startDate,
                endDate: hiredUser.endDate,
                hiredAt: hiredUser.hiredAt,
                status: hiredUser.status,
                _id: hiredUser._id,
              },
            }
          : null;
      })
    );

    const validClients = clientDetails.filter((client) => client !== null);

    res.status(200).json({
      success: true,
      count: validClients.length,
      data: validClients,
    });
  } catch (err) {
    next(err);
  }
};

// ------------------------------------------
// Update agent profile information
// This function allows an agent to update their profile details
// ------------------------------------------
export const updateAgentProfile = async (req, res, next) => {
  try {
    const userId = req.user.id; // Get user ID from authenticated user
    const { role } = req.user; // User role ("user" or "agent")

    // Prepare data for updating profile
    const updateData = {};

    // Update common user fields
    if (req.body.username) updateData.username = req.body.username;
    if (req.body.email) updateData.email = req.body.email;
    if (req.body.password)
      updateData.password = await bcrypt.hash(req.body.password, 10); // store hashed, like registration

    if (role === "user") {
      const user = await UserModel.findByIdAndUpdate(userId, updateData, {
        new: true,
        runValidators: true,
      });

      if (!user) return next(createError(404, "User not found"));

      return res.status(200).json({
        success: true,
        data: user,
      });
    }

    if (role === "agent") {
      const agentUpdateData = { ...updateData };

      // Update agent-specific fields if provided
      if (req.body.phone) agentUpdateData.phone = req.body.phone;
      if (req.body.experienceYears)
        agentUpdateData.experienceYears = req.body.experienceYears;
      if (req.body.languagesSpoken)
        agentUpdateData.languagesSpoken = req.body.languagesSpoken;
      if (req.body.specialties)
        agentUpdateData.specialties = req.body.specialties;
      if (req.body.bio) agentUpdateData.bio = req.body.bio;
      // Use dotted paths so partial updates don't wipe the other sub-fields
      if (req.body.price) {
        if (req.body.price.amount)
          agentUpdateData["price.amount"] = req.body.price.amount;
        if (req.body.price.currency)
          agentUpdateData["price.currency"] = req.body.price.currency;
        if (req.body.price.description)
          agentUpdateData["price.description"] = req.body.price.description;
      }
      if (req.body.location) {
        if (req.body.location.country)
          agentUpdateData["location.country"] = req.body.location.country;
        if (req.body.location.state)
          agentUpdateData["location.state"] = req.body.location.state;
        if (req.body.location.city)
          agentUpdateData["location.city"] = req.body.location.city;
      }

      // Update agent-specific profile
      const agent = await AgentModel.findByIdAndUpdate(
        userId,
        agentUpdateData,
        {
          new: true,
          runValidators: true,
        }
      );

      if (!agent) return next(createError(404, "Agent not found"));

      return res.status(200).json({
        success: true,
        data: agent,
      });
    }

    return next(createError(400, "Invalid role"));
  } catch (err) {
    next(err);
  }
};

// ------------------------------------------
// Get all cancelled requests for a specific agent
// This function retrieves all cancelled requests made by users to the agent
// ------------------------------------------
export const getAgentCancelledRequests = async (req, res, next) => {
  try {
    const agentId = req.user.id; // Get the agent's ID from the logged-in user

    // Find the agent by their ID and role as "agent"
    const agent = await AgentModel.findById(agentId);
    if (!agent) {
      return next(createError(404, "Agent not found"));
    }

    // Retrieve the agent's cancelled requests (either rejected or cancelled)
    const cancelledRequests =
      agent.agentReservation.agentCancelledRequest || [];

    // Get user details for each cancelled request
    const requestDetails = await Promise.all(
      cancelledRequests.map(async (cancelledRequest) => {
        // Only include cancelled requests (status is "rejected" or "cancelled")
        if (
          cancelledRequest.status !== "rejected" &&
          cancelledRequest.status !== "cancelled"
        ) {
          return null;
        }

        // Find the user who made the hire request based on userId in the cancelledRequest
        const user = await UserModel.findById(cancelledRequest.userId);

        return user
          ? {
              _id: user._id,
              username: user.username,
              email: user.email,
              request: {
                startDate: cancelledRequest.startDate,
                endDate: cancelledRequest.endDate,
                cancelledAt: cancelledRequest.cancelledAt,
                status: cancelledRequest.status,
                _id: cancelledRequest._id, // Include the cancelledRequest's ID for reference
              },
            }
          : null; // Return null if the user was not found
      })
    );

    // Filter out null values (deleted users or non-cancelled requests)
    const validCancelledRequests = requestDetails.filter(
      (request) => request !== null
    );

    // Send back the response with the valid cancelled requests
    res.status(200).json({
      success: true,
      count: validCancelledRequests.length, // Return the number of valid cancelled requests
      data: validCancelledRequests, // Return the detailed information of the valid cancelled requests
    });
  } catch (err) {
    next(err); // Pass any errors to the error-handling middleware
  }
};
