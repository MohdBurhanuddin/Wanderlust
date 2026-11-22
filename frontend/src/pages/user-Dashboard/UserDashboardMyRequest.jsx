"use client";

import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf,
  FaCheck,
  FaExclamationCircle,
} from "react-icons/fa";
import useFetch from "../../hooks/useFetch";
import "./myRequests.css";

const UserRequests = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
  }, [user, navigate]);

  // Use the useFetch hook to get user requests
  const {
    data,
    loading,
    error: fetchError,
    reFetch,
  } = useFetch("/api/users/get/my-requests");

  // Extract requests from the response data
  const requests = data?.data || data || [];

  // Update error state if fetch fails
  useEffect(() => {
    if (fetchError) {
      setError("Failed to load your requests");
      console.error("Fetch error details:", fetchError);
    }
  }, [fetchError]);

  const handleSelectAgent = async (requestId) => {
    try {
      // Create a custom axios instance for this request
      const api = axios.create({
        baseURL: "http://localhost:8800",
        withCredentials: true,
      });

      await api.post(
        `/api/users/select-agent/${requestId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      // Use reFetch to refresh the data after selection
      reFetch();
    } catch (err) {
      console.error("Select agent error:", err);
      if (err.response) {
        console.error("Error response data:", err.response.data);
      }
      setError(err.response?.data?.message || "Failed to select agent");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <FaCheckCircle className="text-teal-500 text-xl" />;
      case "rejected":
        return <FaTimesCircle className="text-red-500 text-xl" />;
      case "selected":
        return <FaCheck className="text-teal-500 text-xl" />;
      default:
        return <FaHourglassHalf className="text-yellow-500 text-xl" />;
    }
  };

  if (loading) {
    return (
      <div className="my-requests-container">
        <div className="my-requests-header">
          <h1 className="my-requests-title">Loading your requests...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="my-requests-container">
      <div className="my-requests-header">
        <h1 className="my-requests-title">My Travel Agent Requests</h1>
      </div>

      {error && (
        <div className="error-message">
          <FaExclamationCircle />
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-text">
            You haven't sent any requests to travel agents yet.
          </p>
          <button
            onClick={() => navigate("/user/dashboard/findAgent")}
            className="find-agents-button"
          >
            Find Travel Agents
          </button>
        </div>
      ) : (
        <div className="requests-grid">
          {requests.map((request) => (
            <div key={request._id} className="request-card">
              <div className="request-header">
                <div className="agent-info">
                  <h2>{request.agent?.username}</h2>
                  <p className="agent-location">
                    {request.agent?.city || request.agent?.location?.city},{" "}
                    {request.agent?.location?.country}
                  </p>
                </div>
                <div className="status-container">
                  {getStatusIcon(request.status)}
                  <span className={`status-badge ${request.status.toLowerCase()}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="request-details">
                <div className="detail-item">
                  <p className="detail-label">Start Date</p>
                  <p className="detail-value">
                    {new Date(request.startDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="detail-item">
                  <p className="detail-label">End Date</p>
                  <p className="detail-value">
                    {new Date(request.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {request.agent?.price && (
                <div className="price-info">
                  <p className="price-label">Price</p>
                  <p className="price-value">
                    {request.agent.price.amount} {request.agent.price.currency}{" "}
                    {request.agent.price.description}
                  </p>
                </div>
              )}

              <div className="request-actions">
                <button
                  onClick={() => navigate(`/user/dashboard/findAgent/${request.agentId}`)}
                  className="view-profile-link"
                >
                  View Agent Profile
                </button>

                {request.status === "approved" && (
                  <button
                    onClick={() => handleSelectAgent(request._id)}
                    className="select-agent-button"
                  >
                    Select This Agent
                  </button>
                )}

                {request.status === "selected" && (
                  <div className="selected-message">
                    You have selected this agent for your trip!
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserRequests;
