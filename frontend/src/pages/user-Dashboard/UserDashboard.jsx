"use client";

import { useContext, useEffect } from "react";
import {
  FaTicketAlt,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaSearch,
  FaHistory,
  FaStar,
  FaHome,
} from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./dashboard.css";

function Dashboard() {
  const { user, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    navigate("/");
  };

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-teal-600 to-emerald-500 text-white">
      {/* <aside className="dashboard-sidebar"> */}
      <aside className="w-1/3 max-w-xs bg-white bg-opacity-90 p-8 shadow-2xl flex flex-col items-center rounded-tr-3xl rounded-br-3xl">
        <div className="profile-section">
          <img
            src={
              user.image ||
              "https://th.bing.com/th/id/OIP.fDMH83EWWZtplldpjNt46wAAAA?w=195&h=195&c=7&r=0&o=5&pid=1.7"
            }
            alt="Profile"
            className="profile-image"
          />
          <h2 className="text-2xl font-extrabold text-gray-800">Hi {user.username}</h2>
        </div>

        <div className="space-y-4 w-full mt-6">
          <Link
            to="/user/dashboard/findAgent"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaSearch className="nav-icon" /> Find Travel Agents
          </Link>

          <Link
            to="/user/dashboard/myRequests"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaTicketAlt className="nav-icon" /> My Agent Requests
          </Link>

          <Link
            to="/user/dashboard/myHiredAgent"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaHistory className="nav-icon" /> My Hired Agent
          </Link>

          <Link
            to="/user/dashboard/myCancelledRequest"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaStar className="nav-icon" /> My Cancelled Agent
          </Link>

          <Link
            to="/price-alerts"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaBell className="nav-icon" /> Price Alerts
          </Link>

          <Link
            to="/account"
            className="flex items-center justify-start w-full px-5 py-4 text-left bg-white hover:bg-gradient-to-r hover:from-teal-600 hover:to-emerald-500 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 text-black font-semibold"
          >
            <FaCog className="nav-icon" /> Account Settings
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

      <main className="dashboard-main">
        {/* <div className="dashboard-header"> */}
        <h1 className="text-4xl font-extrabold mb-8">My Travel Dashboard</h1>
        {/* </div> */}

        {/* <section className="dashboard-section"> */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg mb-8 transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Agent Requests</h2>
          <div className="section-content">
            <p className="info-value">
              Your recent travel agent requests will appear here.
            </p>
            <div className="mt-6">
              <Link
                to="/user/dashboard/myRequests"
                className="bg-teal-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300"
              >
                View All Requests
              </Link>
            </div>
          </div>
        </section>

        {/* <section className="dashboard-section"> */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg mb-8 transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">General Info</h2>
          <div className="section-content">
            <div className="info-item">
              <p className="info-label">Email</p>
              <p className="info-value">{user.email}</p>
            </div>
            <div className="info-item">
              <p className="info-label">Name</p>
              <p className="info-value">{user.username}</p>
            </div>
          </div>
        </section>

        {/* <section className="dashboard-section"> */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg mb-8 transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Recommended Travel Agents
          </h2>
          <div className="section-content">
            <p className="info-value">
              Discover top-rated travel agents that match your preferences.
            </p>
            <div className="mt-6">
              <Link
                to="/user/dashboard/findAgent"
                className="bg-teal-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg shadow-lg transition-all duration-300"
              >
                Browse Agents
              </Link>
            </div>
          </div>
        </section>

        {/* <section className="dashboard-section"> */}
        <section className="bg-white bg-opacity-80 p-8 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Subscriptions</h2>
          <div className="section-content">
            <label className="subscription-toggle">
              <input type="checkbox" className="toggle-checkbox" />
              I'd like to get the latest travel deals, news, and inspiration sent straight
              to my inbox.
            </label>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
