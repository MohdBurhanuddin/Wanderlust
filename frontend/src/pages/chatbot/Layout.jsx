import React from "react";
import { useLocation } from "react-router-dom";
import ChatbotIcon from "../../components/chatbot/chatbot-icon-redirect";

const Layout = ({ children }) => {
  const location = useLocation();
  // Conditionally render the ChatbotIcon only if the current route is not "/wanderlust-chatbot"
  const showChatbotIcon = location.pathname !== "/wanderlust-chatbot";
  return (
    <div className="min-h-screen bg-gray-100">
      {children}
      {showChatbotIcon && <ChatbotIcon />}
    </div>
  );
};

export default Layout;
