"use client";

import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import { FaCheckCircle, FaTimesCircle, FaHourglassHalf, FaCheck } from "react-icons/fa";

const AgentRequests = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const { data, loading, error, reFetch } = useFetch("/api/agents/my-requests");

  if (!user) {
    navigate("/login");
    return null;
  }

  const requestsArray = Array.isArray(data?.data) ? data.data : [];
  console.log("this s api request for request specific element: ", requestsArray);
  const handleRequestAction = async (requestId, status) => {
    try {
      console.log("Updating request:", requestId, "to status:", status);

      const response = await fetch(
        `http://localhost:8800/api/agents/request/${requestId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
          credentials: "include", // Ensure cookies are sent with the request
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update the request");
      }

      console.log("Request updated successfully");
      await reFetch();
    } catch (err) {
      console.error("Failed to update request status:", err.message);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <FaCheckCircle className="text-green-500 text-xl" />;
      case "rejected":
        return <FaTimesCircle className="text-red-500 text-xl" />;
      case "selected":
        return <FaCheck className="text-blue-500 text-xl" />;
      default:
        return <FaHourglassHalf className="text-yellow-500 text-xl" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center text-2xl font-bold text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-500 to-emerald-500 text-white p-10">
      <div className="max-w-4xl mx-auto bg-white bg-opacity-90 p-8 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Booking Requests</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {requestsArray.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-700 text-xl">
              You don't have any booking requests yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {requestsArray.map((request) => (
              <div
                key={request._id}
                className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      {request.user?.username || "Unknown Client"}
                    </h2>
                    <p className="text-gray-600">{request.user?.email}</p>
                  </div>
                  <div className="flex items-center">
                    {getStatusIcon(request.status)}
                    <span
                      className={`ml-2 px-4 py-1 rounded-full text-sm font-medium ${
                        request.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : request.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : request.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Start Date</p>
                    <p className="font-medium text-gray-800">
                      {new Date(request.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">End Date</p>
                    <p className="font-medium text-gray-800">
                      {new Date(request.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-sm text-gray-500">Request Date</p>
                  <p className="font-medium text-gray-800">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {request.status === "pending" && (
                  <div className="mt-6 flex gap-4">
                    <button
                      onClick={() => handleRequestAction(request.userId, "approved")}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleRequestAction(request.userId, "rejected")}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {request.status === "selected" && (
                  <div className="mt-6 bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
                    This client has selected you for their trip!
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentRequests;
