import { useState } from "react";
import WanderlustChatbot from "../../pages/chatbot/wanderlust-chatbot";

import { Plane, X } from "lucide-react";

const ChatbotIcon = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="relative">
      {/* Button Icon */}
      <button
        onClick={() => setIsChatOpen(true)}
        className={`fixed right-12 bottom-12 h-16 w-16 animate-bounce cursor-pointer rounded-full bg-white transition-all duration-1000 hover:animate-none hover:bg-blue-200 ${
          isChatOpen ? "scale-0" : "scale-100"
        }`}
        aria-label="Pop up Chat"
      >
        <Plane size={32} />
      </button>

      {/* Chat Window */}
      {isChatOpen && (
        <div className="fixed right-12 bottom-28 w-96 h-[600px] bg-white rounded-lg shadow-xl overflow-hidden flex flex-col z-10">
          <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
            <h2 className="text-xl font-bold">Wanderlust Travel Assistant</h2>
            <p className="text-sm opacity-75">Your personal travel planner</p>
            <button
              onClick={() => setIsChatOpen(false)}
              className="text-white hover:text-gray-200"
              aria-label="Close chat"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex-grow overflow-hidden">
            <WanderlustChatbot />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotIcon;
