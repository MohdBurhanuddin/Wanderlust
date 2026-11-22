"use client";

import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

const AgentProfile = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    city: "",
    phone: "",
    experienceYears: "",
    languagesSpoken: [],
    specialties: [],
    bio: "",
    price: {
      amount: "",
      currency: "USD",
      description: "per day",
    },
    location: {
      country: "",
      state: "",
      city: "",
    },
    availability: true,
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    // Fetch agent profile data
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8800/api/agents/getAgent/${user._id || user.id}`,
          {
            headers: { Authorization: `Bearer ${user.token}` },
            withCredentials: true,
          }
        );

        const agentData = response.data.data;

        setFormData({
          city: agentData.city || "",
          phone: agentData.phone || "",
          experienceYears: agentData.experienceYears || "",
          languagesSpoken: agentData.languagesSpoken || [],
          specialties: agentData.specialties || [],
          bio: agentData.bio || "",
          price: {
            amount: agentData.price?.amount || "",
            currency: agentData.price?.currency || "USD",
            description: agentData.price?.description || "per day",
          },
          location: {
            country: agentData.location?.country || "",
            state: agentData.location?.state || "",
            city: agentData.location?.city || "",
          },
          availability:
            agentData.availability !== undefined ? agentData.availability : true,
        });
      } catch (err) {
        setError("Failed to load profile data");
      }
    };

    fetchProfile();
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value,
        },
      });
    } else if (name === "availability") {
      setFormData({
        ...formData,
        [name]: e.target.checked,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleMultiSelect = (e, field) => {
    const options = [...e.target.selectedOptions].map((option) => option.value);
    setFormData({
      ...formData,
      [field]: options,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await axios.put("http://localhost:8800/api/agents/profile", formData, {
        headers: { Authorization: `Bearer ${user.token}` },
        withCredentials: true,
      });

      setSuccess(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-500 to-emerald-500 text-white p-10">
      <div className="max-w-4xl mx-auto bg-white bg-opacity-90 p-8 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Agent Profile</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Years of Experience
              </label>
              <input
                type="number"
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Languages Spoken
              </label>
              <select
                multiple
                onChange={(e) => handleMultiSelect(e, "languagesSpoken")}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                required
              >
                {[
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
                ].map((lang) => (
                  <option
                    key={lang}
                    value={lang}
                    selected={formData.languagesSpoken.includes(lang)}
                  >
                    {lang}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Hold Ctrl/Cmd to select multiple
              </p>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Specialties</label>
              <select
                multiple
                onChange={(e) => handleMultiSelect(e, "specialties")}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                required
              >
                {[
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
                ].map((specialty) => (
                  <option
                    key={specialty}
                    value={specialty}
                    selected={formData.specialties.includes(specialty)}
                  >
                    {specialty}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Hold Ctrl/Cmd to select multiple
              </p>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Bio (50-300 characters)
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
              minLength="50"
              maxLength="300"
              required
            ></textarea>
            <p className="text-sm text-gray-500 mt-1">
              {formData.bio.length}/300 characters
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Price Amount</label>
              <input
                type="number"
                name="price.amount"
                value={formData.price.amount}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Currency</label>
              <select
                name="price.currency"
                value={formData.price.currency}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Price Description
              </label>
              <select
                name="price.description"
                value={formData.price.description}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="per day">per day</option>
                <option value="per trip">per trip</option>
                <option value="per person">per person</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Country</label>
              <input
                type="text"
                name="location.country"
                value={formData.location.country}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                State/Province
              </label>
              <input
                type="text"
                name="location.state"
                value={formData.location.state}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">City</label>
              <input
                type="text"
                name="location.city"
                value={formData.location.city}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="availability"
              checked={formData.availability}
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 focus:ring-blue-500"
            />
            <label className="ml-2 text-gray-700">
              I am currently available for new clients
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-lg shadow-lg transition-all duration-300"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgentProfile;
