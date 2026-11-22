import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ChatbotIcon = () => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const handleNavigate = () => {
    navigate("/wanderlust-chatbot");
  };

  return (
    <div className="fixed right-6 bottom-6 z-50">
      <button
        onClick={handleNavigate}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-gradient-to-r from-sky-400 to-blue-500 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
        aria-label="Go to Chatbot"
      >
        <span
          className={`text-3xl transition-transform duration-300 ${
            isHovered ? "rotate-45" : ""
          }`}
        >
          ✈️
        </span>
        <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold">
          1
        </span>
      </button>
      {isHovered && (
        <div className="absolute bottom-full right-0 mb-2 transition-opacity duration-300">
          <p className="rounded-md bg-gray-800 px-2 py-1 text-sm text-white whitespace-nowrap">
            Chat with Wanderlust
          </p>
        </div>
      )}
    </div>
  );
};

export default ChatbotIcon;
