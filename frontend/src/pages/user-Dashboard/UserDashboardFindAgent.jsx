"use client";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { MapPin, Clock, DollarSign, Tag } from "lucide-react";
import "./findAgent.css";

const AgentList = () => {
  const { data, loading, error } = useFetch("/api/agents/getAgents");
  const agents = data?.data || data || [];

  if (loading) return <div className="loading-state">Loading agents...</div>;
  if (error) return <div className="error-state">Failed to load agents</div>;

  return (
    <div className="find-agent-container">
      <div className="find-agent-header">
        <h1 className="find-agent-title">Travel Agents</h1>
      </div>

      {agents.length === 0 ? (
        <div className="no-agents">No agents found</div>
      ) : (
        <div className="agent-grid">
          {agents.map((agent) => (
            <div key={agent._id} className="agent-card">
              <h2 className="agent-name">{agent.username}</h2>
              <div className="agent-location">
                <MapPin size={16} />
                <span>
                  {agent.city || agent.location?.city}, {agent.location?.country}
                </span>
              </div>

              <div className="agent-info">
                <div className="info-row">
                  <Clock size={16} className="info-label" />
                  <span className="info-value">
                    {agent.experienceYears} years of experience
                  </span>
                </div>

                <div className="info-row">
                  <DollarSign size={16} className="info-label" />
                  <span className="info-value">
                    {agent.price?.amount} {agent.price?.currency}{" "}
                    {agent.price?.description}
                  </span>
                </div>

                <div className="info-row">
                  <Tag size={16} className="info-label" />
                  <div className="specialties-list">
                    {agent.specialties?.map((specialty, index) => (
                      <span key={index} className="specialty-tag">
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Link
                to={`/user/dashboard/findAgent/${agent._id}`}
                className="view-profile-button"
              >
                View Profile
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AgentList;
