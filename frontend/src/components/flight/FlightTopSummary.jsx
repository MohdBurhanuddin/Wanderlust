import React, { useState } from "react";

const TopSummary = ({ itineraries }) => {
  // Track the selected button
  const [selected, setSelected] = useState("best"); // Default to 'best'

  console.log("heelo there", itineraries);

  // Ensure itineraries is valid (non-null and non-empty array)
  if (!Array.isArray(itineraries) || itineraries.length === 0) {
    console.log(itineraries);
    return <p>No itinedrarsies available</p>; // Display a fallback message if no itineraries are available
  }

  // Calculate the cheapest, fastest, and best flights
  const cheapest = itineraries.reduce((prev, curr) =>
    prev.price.raw < curr.price.raw ? prev : curr
  );
  const fastest = itineraries.reduce((prev, curr) =>
    prev.legs[0].durationInMinutes < curr.legs[0].durationInMinutes ? prev : curr
  );
  const best = itineraries.reduce((prev, curr) => {
    const prevScore = prev.price.raw / prev.legs[0].durationInMinutes;
    const currScore = curr.price.raw / curr.legs[0].durationInMinutes;
    return prevScore < currScore ? prev : curr;
  });

  // Format duration
  const formatDuration = (durationInMinutes) => {
    const hours = Math.floor(durationInMinutes / 60);
    const minutes = durationInMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="flex justify-around bg-gray-100 mt-4 p-4 rounded-lg mb-6 text-center shadow">
      {/* Best Flight */}
      <button
        className={`flex-1 px-4 py-6 border-r text-gray-800 focus:outline-none rounded-l-lg ${
          selected === "best" ? "bg-gray-200" : "hover:bg-gray-200"
        }`}
        onClick={() => setSelected("best")}
      >
        <p className="text-sm font-semibold">Best</p>
        <p className="text-lg font-bold text-indigo-600">{best.price.formatted}</p>
        <p className="text-xs text-gray-500">
          {formatDuration(best.legs[0].durationInMinutes)}
        </p>
      </button>

      {/* Cheapest Flight */}
      <button
        className={`flex-1 px-4 py-6 border-r text-gray-800 focus:outline-none ${
          selected === "cheapest" ? "bg-gray-200" : "hover:bg-gray-200"
        }`}
        onClick={() => setSelected("cheapest")}
      >
        <p className="text-sm font-semibold">Cheapest</p>
        <p className="text-lg font-bold text-indigo-600">{cheapest.price.formatted}</p>
        <p className="text-xs text-gray-500">
          {formatDuration(cheapest.legs[0].durationInMinutes)}
        </p>
      </button>

      {/* Fastest Flight */}
      <button
        className={`flex-1 px-4 py-6 text-gray-800 focus:outline-none rounded-r-lg ${
          selected === "fastest" ? "bg-gray-200" : "hover:bg-gray-200"
        }`}
        onClick={() => setSelected("fastest")}
      >
        <p className="text-sm font-semibold">Fastest</p>
        <p className="text-lg font-bold text-indigo-600">{fastest.price.formatted}</p>
        <p className="text-xs text-gray-500">
          {formatDuration(fastest.legs[0].durationInMinutes)}
        </p>
      </button>
    </div>
  );
};

export default TopSummary;
