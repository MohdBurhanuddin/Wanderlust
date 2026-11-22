"use client";

import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";

const AgentClients = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch data using useFetch
  const { data, loading, error } = useFetch("/api/agents/my-clients");

  if (!user) {
    navigate("/login");
    return null;
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <p>Loading data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
        {error}
      </div>
    );
  }

  // Extract clients from the data object
  const clientsArray = Array.isArray(data?.data) ? data.data : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-500 to-emerald-500 text-white p-10">
      <div className="max-w-4xl mx-auto bg-white bg-opacity-90 p-8 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">My Clients</h1>

        {clientsArray.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-700 text-xl">You don't have any clients yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clientsArray.map((client) => (
              <div
                key={client._id || Math.random().toString()}
                className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl"
              >
                <h2 className="text-2xl font-bold text-gray-800">{client.username}</h2>
                <p className="text-gray-600">{client.email}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentClients;
