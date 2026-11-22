import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plane, ArrowLeft } from "lucide-react";
import PreferencesForm from "../../components/chatbot/preferences-form";
import ChatInterface from "../../components/chatbot/chat-interface";

const WanderlustChatbot = () => {
  const navigate = useNavigate();
  const [showChat, setShowChat] = useState(false);
  const [preferences, setPreferences] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    budget: 3000,
    travelStyle: "standard",
    pace: 3,
    adults: 1,
    kids: 0,
    interests: [],
  });

  const handlePreferencesSubmit = (collectedPreferences) => {
    setPreferences(collectedPreferences);
    setShowChat(true);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-white">
      <div className="bg-gradient-to-r from-teal-600 to-emerald-500 text-white p-4 shadow-md relative">
        <button
          onClick={() => navigate(-1)}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 transition-transform hover:-translate-x-1 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 rounded-full p-1"
          aria-label="Go back"
        >
          <ArrowLeft className="h-8 w-8 stroke-2" />
        </button>
        <div className="flex items-center justify-center space-x-2">
          <div className="bg-white/20 p-2 rounded-full">
            <Plane className="w-8 h-8 mr-1" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Wanderlust Travel Assistant</h1>
            <p className="text-xs font-semibold text-center text-gray-100">
              Your personal travel planner
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!showChat ? (
          <PreferencesForm onSubmit={handlePreferencesSubmit} />
        ) : (
          <ChatInterface preferences={preferences} />
        )}
      </div>
    </div>
  );
};

export default WanderlustChatbot;
