import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext"; // Import your AuthContext

import Hotels from "./pages/hotel/Hotels";

import "./index.css";
import { Navigate } from "react-router-dom";
import SearchBar from "./pages/flight/Flights";

import UserDashboard from "./pages/user-Dashboard/UserDashboard";
import UserDashboardFindAgent from "./pages/user-Dashboard/UserDashboardFindAgent";
import UserDashboardMyRequest from "./pages/user-Dashboard/UserDashboardMyRequest";
import UserDashboardFindAgentId from "./pages/user-Dashboard/UserDashboardFindAgentId";
import UserDashboardMyCancelledRequest from "./pages/user-Dashboard/UserDashboardMyCancelledRequest";

import AgentDashboard from "./pages/agent-Dashboard/AgentDashboard";
import AgentDashboardMyRequest from "./pages/agent-Dashboard/AgentDashboardMyRequest";
import AgentDashboardMyClients from "./pages/agent-Dashboard/AgentDashboardMyClients";
import AgentDashboardMyProfile from "./pages/agent-Dashboard/AgentDashboardMyProfile";
import AgentDashboardMyCancelledRequest from "./pages/agent-Dashboard/AgentDashboardMyCancelledRequest";

import HotelList from "./pages/hotel/HotelList";
import HotelDetail from "./pages/hotel/HotelDetail";

import FlightDetail from "./pages/flight/FlightDetail";
import FlightList from "./pages/flight/FlightList";

import Login from "./pages/auth/Login";
import UserRegister from "./pages/auth/UserRegister";
import AgentRegister from "./pages/auth/AgentRegister";
import UserDashboardMyHiredAgent from "./pages/user-Dashboard/UserDashboardMyHiredAgent";

import Layout from "./pages/chatbot/Layout"; // Import your Layout component if needed
import WanderlustChatbot from "./pages/chatbot/wanderlust-chatbot"; // Import your WanderlustChatbot component
import HotelPreferences from "./pages/hotel-Preferences/hotelPreferences";

function App() {
  const { user } = useContext(AuthContext); // Accessing user state from AuthContext

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Hotels />} />
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/userRegister" element={<UserRegister />} />
          <Route path="/agentRegister" element={<AgentRegister />} />
          <Route path="/hotel/list" element={<HotelList />} />
          <Route path="/hotel/:id" element={<HotelDetail />} />
          <Route path="/flight" element={<SearchBar />} />
          <Route path="/flight/list" element={<FlightList />} />
          <Route path="/flight/find/:id" element={<FlightDetail />} />
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/dashboard/findAgent" element={<UserDashboardFindAgent />} />
          <Route
            path="/user/dashboard/findAgent/:id"
            element={<UserDashboardFindAgentId />}
          />
          <Route path="/user/dashboard/myRequests" element={<UserDashboardMyRequest />} />
          <Route
            path="/user/dashboard/myCancelledRequest"
            element={<UserDashboardMyCancelledRequest />}
          />
          <Route
            path="/user/dashboard/myHiredAgent"
            element={<UserDashboardMyHiredAgent />}
          />
          <Route path="/agent/dashboard" element={<AgentDashboard />} />
          <Route
            path="/agent/dashboard/myRequests"
            element={<AgentDashboardMyRequest />}
          />
          <Route
            path="/agent/dashboard/myClients"
            element={<AgentDashboardMyClients />}
          />
          <Route
            path="/agent/dashboard/myProfile"
            element={<AgentDashboardMyProfile />}
          />
          \
          <Route
            path="/agent/dashboard/cancelledRequest"
            element={<AgentDashboardMyCancelledRequest />}
          />
          <Route path="/wanderlust-chatbot" element={<WanderlustChatbot />} />
          <Route path="/hotelPreferences" element={<HotelPreferences />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
