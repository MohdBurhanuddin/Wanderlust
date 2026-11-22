import { useEffect, useState } from "react";
import SearchBar from "./Flights";
import FlightCard from "../../components/flight/FlightCard";
import { useLocation } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import TopSummary from "../../components/flight/FlightTopSummary";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Header from "../../components/common/Header";

const FlightList = () => {
  const location = useLocation();

  const [toFlight, setToFlight] = useState(location.state?.toFlight || "");
  const [fromFlight, setFromFlight] = useState(location.state?.fromFlight || "");
  const [tripType, setTripType] = useState(location.state?.tripType || "one-way");
  console.log("This is the trip type:", tripType);
  const [departure, setDeparture] = useState(location.state?.departure || "");
  const [returned, setReturned] = useState(location.state?.returned || "");
  const [traveller, setTraveller] = useState(location.state?.traveller || 1);
  const [cabinClass, setCabinClass] = useState(location.state?.cabinClass || "");

  useEffect(() => {
    if (location.state?.toFlight) {
      setToFlight(location.state.toFlight);
    }
    if (location.state?.fromFlight) {
      setFromFlight(location.state.fromFlight);
    }
  }, [location.state?.toFlight, location.state?.fromFlight]);

  const { data, loading, error } = useFetch(
    `/api/flights/getFlights?fromEntityId=${fromFlight}&toEntityId=${toFlight}&departDate=${departure}&returnedDate=${returned}&traveller=${traveller}&cabinClass=${cabinClass}&tripType=${tripType}`
  );

  const itineraries = data?.data?.itineraries || [];
  const token = data?.data?.token || null;
  console.log("This is the flight list data:", data);
  // const token = data?.data?.token || null;
  return (
    <div>
      <Navbar />
      <Header type="list" />
      <div className="min-h-screen bg-gray-100 p-6">
        {loading ? (
          <p className="text-center text-gray-500">Loading flights...</p>
        ) : error ? (
          <p className="text-center text-red-500">Error loading flights</p>
        ) : itineraries.length > 0 ? (
          <>
            <TopSummary itineraries={itineraries} />
            <div className="max-w-4xl mx-auto">
              <p className="text-gray-600 mb-6 text-center">
                Total Flights Found: {itineraries.length}
              </p>
              {itineraries.map((flight, index) => (
                <FlightCard key={flight.id || index} token={token} flight={flight} />
              ))}
            </div>
          </>
        ) : (
          <p className="text-center text-gray-500">No flights available</p>
        )}
        <Footer />
      </div>
    </div>
  );
};

export default FlightList;
