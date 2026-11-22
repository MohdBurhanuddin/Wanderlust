import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router";

const FlightCard = ({ flight, token }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [toFlight, setToFlight] = useState(location.state?.toFlight || "");
  const [fromFlight, setFromFlight] = useState(location.state?.fromFlight || "");
  console.log("This is the flight card:", token);
  const HandleSearch = () => {
    navigate(`/flight/find/${flight.id}`, {
      state: {
        token,
      },
    });
  };

  // Extracting the first leg and the carriers
  const departure = flight?.legs?.[0]?.carriers?.marketing || [];
  const departDetail = flight?.legs?.[0];
  console.log("Hello departure", departure.length);

  // Fallback price
  const price = flight?.price?.formatted || "N/A";

  const formatStops = (stops, stopCities) => {
    if (stops === 0) return "Direct";
    return `${stops} stop${stops > 1 ? "s" : ""}${
      stopCities.length > 0 ? ` via ${stopCities.join(", ")}` : ""
    }`;
  };

  // Get stop cities for departure
  const departureStopCities = departDetail.segments
    .slice(0, -1) // Exclude final destination
    .map((segment) => segment.destination.displayCode);

  // Get stop cities for return (if roundtrip)
  // const returnStopCities = returnLeg
  //   ? returnLeg.segments
  //       .slice(0, -1)
  //       .map((segment) => segment.destination.displayCode)
  //   : [];

  return (
    <div
      className="bg-white rounded-lg border shadow-md p-4 mb-4 flex"
      onClick={HandleSearch}
      style={{ cursor: "pointer" }}
    >
      {/* Left Section for Flight Details */}
      <div className="flex-grow pr-6 border-r">
        {/* Departure Leg */}
        <div className="flex items-center mb-4">
          {/* Airline Details */}
          {departure.length === 1 ? (
            <img
              src={departure[0]?.logoUrl}
              alt={`${departure[0]?.name} logo`}
              className="w-15 h-10 mr-4"
            />
          ) : (
            <div className="mr-4 text-sm font-semibold text-gray-700">
              {departure.length > 0
                ? departure.map((carrier, index) => (
                    <span key={index} className="block mb-2">
                      {carrier.logoUrl && (
                        <img
                          src={carrier.logoUrl} // Using the carrier's logoUrl as the src
                          alt={`${carrier.name} logo`}
                          className="w-10 h-10 block mx-auto mb-2" // 'block' makes the image stack below the text
                        />
                      )}
                    </span>
                  ))
                : "No carriers available"}
            </div>
          )}

          <div className="flex-grow px-6">
            <div className="flex justify-between">
              {/* Departure Details */}
              <div>
                <span className="text-lg font-bold block">
                  {new Date(departDetail?.departure).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="text-sm text-gray-500 block">
                  {departDetail?.origin?.displayCode}
                </span>
              </div>
              {/* Duration */}
              <div className="text-center">
                <span className="text-xs text-green-600">
                  {Math.floor(departDetail?.durationInMinutes / 60)}h{" "}
                  {departDetail?.durationInMinutes % 60}m
                </span>
                <div className="flex-grow border-t border-gray-300"></div>
                <span
                  className={`text-xs ${
                    departDetail.stopCount === 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {formatStops(departDetail.stopCount, departureStopCities)}
                  {/* {departDetail?.stopCount} via {departDetail?.segments[0]?.destination?.name} */}
                </span>
              </div>
              {/* Arrival Details */}
              <div>
                <span className="text-lg font-bold block">
                  {new Date(departDetail?.arrival).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {}
                </span>
                <span className="text-sm text-gray-500 block">
                  {departDetail?.destination?.displayCode}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section for Price and Select Button */}
      <div className="flex flex-col justify-center items-center w-48 pl-6">
        <span className="text-lg font-bold text-blue-600 mb-1">{price}</span>
        <button
          aria-label={`Select flight for ${price}`}
          className="bg-blue-600 text-white px-4 py-1 rounded-lg shadow hover:bg-blue-700"
        >
          Select ➔
        </button>
      </div>
    </div>
  );
};

export default FlightCard;
