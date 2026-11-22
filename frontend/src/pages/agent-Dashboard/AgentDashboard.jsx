"use client";

import { useContext, useEffect } from "react";
import {
  FaUsers,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaClipboardList,
  FaUserEdit,
} from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";

function DashboardAgent() {
  const navigate = useNavigate();
  const { user, dispatch } = useContext(AuthContext);

  // Use the custom useFetch hook
  const { data: requests, loading, error, reFetch } = useFetch("/api/agents/my-requests");

  useEffect(() => {
    if (!user) {
      navigate("/"); // Redirect to home if user is null
    }
  }, [user, navigate]);

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" }); // Logout user
    localStorage.removeItem("user"); // Remove user from localStorage
    navigate("/"); // Redirect to home after logout
  };

  // If user is null, show a fallback message
  if (!user) {
    return <p>Loading...</p>;
  }

  // Ensure requests is an array before using array methods
  const requestsArray = Array.isArray(requests) ? requests : [];
  const recentRequests = requestsArray.slice(0, 3);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-teal-600 to-emerald-500 text-white">
      {/* Sidebar */}
      <aside className="w-1/3 max-w-xs bg-white bg-opacity-90 p-8 shadow-2xl flex flex-col items-center rounded-tr-3xl rounded-br-3xl">
        <img
          src={
            user.image ||
            "https://th.bing.com/th/id/OIP.fDMH83EWWZtplldpjNt46wAAAA?w=195&h=195&c=7&r=0&o=5&pid=1.7"
          }
          alt="Profile"
          className="rounded-full w-24 h-24 mb-4 shadow-lg transition-transform transform hover:scale-110 border-4 border-teal-500"
        />
        <h2 className="text-2xl font-extrabold text-gray-800">
          Agent {user.username || user.name}
        </h2>

        <div className="space-y-4 w-full mt-6">
          <Link
            to="/agent/dashboard/MyRequests"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaClipboardList className="mr-3" /> Booking Requests
          </Link>

          <Link
            to="/agent/dashboard/myClients"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaUsers className="mr-3" /> My Clients
          </Link>

          <Link
            to="/agent/dashboard/myProfile"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaUserEdit className="mr-3" /> Edit Profile
          </Link>

          <Link
            to="/agent/dashboard/cancelledRequest"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaBell className="mr-3" /> Cancelled Request
          </Link>

          <Link
            to="/agent/settings"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaCog className="mr-3" /> Account Settings
          </Link>
        </div>

        <div className="flex space-x-4 mt-10">
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-full shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
          >
            <FaSignOutAlt className="mr-2" /> Log out
          </button>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-full shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
          >
            Home
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-10 text-gray-100">
        <h1 className="text-4xl font-extrabold mb-8">Agent Dashboard</h1>

        {/* Recent Booking Requests Section */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg mb-8 transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Recent Booking Requests
          </h2>

          {loading ? (
            <p className="text-gray-700">Loading requests...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : requestsArray.length === 0 ? (
            <p className="text-gray-700">No booking requests yet.</p>
          ) : (
            <div className="space-y-4">
              {recentRequests.map((request, index) => (
                <div
                  key={request._id || index} // Use `index` as a fallback if `request._id` is undefined
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {request.user?.username || "Client"}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(request.startDate).toLocaleDateString()} -{" "}
                        {new Date(request.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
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
              ))}

              <Link
                to="/agent/dashboard/myRequests"
                className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300 mt-4"
              >
                View All Requests
              </Link>
            </div>
          )}
        </section>

        {/* General Info Section */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg mb-8 transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Agent Profile</h2>
          <div className="text-gray-700">
            <p className="font-semibold text-lg">Agent Name</p>
            <p className="text-xl font-bold text-gray-900 mt-2">
              {user.username || user.name}
            </p>
          </div>
          <div className="text-gray-700 mt-4">
            <p className="font-semibold text-lg">Email</p>
            <p className="text-xl font-bold text-gray-900 mt-2">{user.email}</p>
          </div>
          <div className="mt-6">
            <Link
              to="/agent/dashboard/myProfile"
              className="bg-teal-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300"
            >
              Edit Profile
            </Link>
          </div>
        </section>

        {/* Client Management Section */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Client Management</h2>
          <p className="text-gray-700 font-semibold mb-4">
            View and manage your current clients and their travel plans.
          </p>
          <Link
            to="/agent/dashboard/myClients"
            className="bg-teal-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300"
          >
            Manage Clients
          </Link>
        </section>
      </main>
    </div>
  );
}

export default DashboardAgent;
