"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import {
  Plane,
  User,
  Send,
  MessageSquare,
  Users,
  Calendar,
  DollarSign,
} from "lucide-react";

const ChatInterface = ({ preferences }) => {
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);
  const hasInitialized = useRef(false);

  // Memoize sendMessageToBackend using useCallback to prevent stale closures
  const sendMessageToBackend = useCallback(
    async (chatMessages) => {
      try {
        setIsTyping(true);

        // Call your backend API instead of Gemini directly
        const response = await fetch("http://localhost:8800/api/users/chatbot", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: chatMessages.map((msg) => ({ message: msg.message })),
            preferences: preferences,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to get response from server");
        }

        const data = await response.json();
        console.log("Response from server:", data);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            message: data.reply,
            role: "assistant",
          },
        ]);
      } catch (error) {
        console.error("Error fetching response:", error);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            message: "Sorry, I encountered an error. Please try again.",
            role: "assistant",
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [preferences] // Memoize the function with dependencies
  );

  // Generate initial itinerary based on preferences
  useEffect(() => {
    const generateInitialItinerary = async () => {
      // Create a preferences message to send to the AI
      const preferencesMessage = `I'm planning a trip to ${
        preferences.destination
      } from ${preferences.startDate} to
      ${preferences.endDate}. My budget is $${
        preferences.budget
      }. I'm interested in: ${preferences.interests.join(", ")}.
      Travel style: ${preferences.travelStyle}. Preferred pace: ${
        preferences.pace
      }/5 (where 1 is relaxed and 5 is intense). We are traveling with ${
        preferences.adults
      } adults and ${
        preferences.kids
      } kids (under 12 years old). Please create a personalized travel itinerary for me based on these preferences. Include accommodations, and daily activities that are suitable for our group.`;

      const initialMessage = {
        id: Date.now(),
        message: preferencesMessage,
        role: "user",
      };

      setMessages([initialMessage]);
      await sendMessageToBackend([initialMessage]);
    };

    if (Object.keys(preferences).length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;
      generateInitialItinerary();
    }
  }, [preferences, sendMessageToBackend]);

  useEffect(() => {
    // Scroll to bottom whenever messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();

    if (!inputMessage.trim()) return;

    const newMessage = {
      id: Date.now(),
      message: inputMessage,
      role: "user",
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setInputMessage("");
    await sendMessageToBackend(updatedMessages);
  };

  const TypingIndicator = () => (
    <div className="flex space-x-2 p-3 bg-white rounded-lg w-16 shadow-sm">
      <div
        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
        style={{ animationDelay: "0ms" }}
      ></div>
      <div
        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
        style={{ animationDelay: "150ms" }}
      ></div>
      <div
        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
        style={{ animationDelay: "300ms" }}
      ></div>
    </div>
  );

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="bg-white p-4 border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-teal-600 to-emerald-500 p-2 rounded-full">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-medium text-gray-800">Your Travel Conversation</h2>
              <p className="text-xs text-gray-500">
                Discussing your trip to {preferences.destination}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
              <Calendar className="h-4 w-4 text-gray-600 mr-1" />
              <span className="text-xs font-medium text-gray-700">
                {formatDate(preferences.startDate)} - {formatDate(preferences.endDate)}
              </span>
            </div>
            <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
              <DollarSign className="h-4 w-4 text-gray-600 mr-1" />
              <span className="text-xs font-medium text-gray-700">
                ${preferences.budget}
              </span>
            </div>
            <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
              <Users className="h-4 w-4 text-gray-600 mr-1" />
              <span className="text-xs font-medium text-gray-700">
                {preferences.adults} {preferences.adults === 1 ? "adult" : "adults"}
                {preferences.kids > 0 &&
                  `, ${preferences.kids} ${
                    preferences.kids === 1 ? "child" : "children"
                  }`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div key="welcome" className="flex justify-start">
          <div className="flex items-end space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 flex items-center justify-center">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div className="p-3 rounded-lg max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl bg-gradient-to-r from-teal-600 to-emerald-500 text-white">
              <p className="text-sm">
                Hello! I'm creating a personalized travel itinerary for your trip to{" "}
                {preferences.destination} for {preferences.adults}{" "}
                {preferences.adults === 1 ? "adult" : "adults"}
                {preferences.kids > 0 &&
                  ` and ${preferences.kids} ${
                    preferences.kids === 1 ? "child" : "children"
                  }`}
                . I'll help you make the most of your vacation based on your preferences.
              </p>
            </div>
          </div>
        </div>

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div className="flex items-end space-x-2">
              {message.role !== "user" && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 flex items-center justify-center">
                  <Plane className="w-5 h-5 text-white" />
                </div>
              )}
              <div
                className={`p-3 rounded-lg max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl ${
                  message.role === "user"
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-white text-gray-800 shadow-sm border border-gray-100"
                }`}
              >
                <div className="text-sm whitespace-pre-line">
                  <ReactMarkdown>{message.message}</ReactMarkdown>
                </div>
              </div>
              {message.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <TypingIndicator />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="border-t p-4 bg-white shadow-md">
        <div className="flex items-center space-x-4 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask about your travel plans..."
            className="flex-1 border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            autoComplete="off"
          />
          <button
            type="submit"
            className="p-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 hover:opacity-90 text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-50 transition-opacity"
            disabled={!inputMessage.trim() || isTyping}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
