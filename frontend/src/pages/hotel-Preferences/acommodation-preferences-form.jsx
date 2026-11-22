"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import {
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Search,
  Plus,
  Minus,
  DollarSign,
  Plane,
  Building,
} from "lucide-react";

const AccommodationPreferencesForm = () => {
  // State for all form steps
  const [currentStep, setCurrentStep] = useState(1);
  const [destination, setDestination] = useState("");
  const [origin, setOrigin] = useState("");
  const [tripType, setTripType] = useState("");
  const [flightDates, setFlightDates] = useState({ departure: "", return: "" });
  const [hotelDates, setHotelDates] = useState({ checkIn: "", checkOut: "" });
  const [withChildren, setWithChildren] = useState(null);
  const [numberOfPeople, setNumberOfPeople] = useState(2);
  const [numberOfChildren, setNumberOfChildren] = useState(0);
  const [budget, setBudget] = useState(3000);
  const [cabinClass, setCabinClass] = useState("");
  const [hotelStars, setHotelStars] = useState(3);
  const [numberOfRooms, setNumberOfRooms] = useState(1);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [customAmenities, setCustomAmenities] = useState([]);
  const [showPreferences, setShowPreferences] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // State for calendar
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [activeCalendar, setActiveCalendar] = useState("flight"); // 'flight' or 'hotel'

  // State for add amenity modal
  const [showAddAmenityModal, setShowAddAmenityModal] = useState(false);
  const [newAmenities, setNewAmenities] = useState("");
  const amenityInputRef = useRef(null);

  // Total number of steps
  const totalSteps = 5;

  // Handle next step
  const handleNextStep = () => {
    if (currentStep === totalSteps) {
      // Submit the form
      handleFindAccommodations();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  // Handle finding accommodations (API call)
  const handleFindAccommodations = async () => {
    // Collect all form data
    const formData = {
      origin,
      destination,
      flightDeparture: flightDates.departure,
      flightReturn: flightDates.return,
      hotelCheckIn: hotelDates.checkIn,
      hotelCheckOut: hotelDates.checkOut,
      budget,
      cabinClass,
      hotelStars,
      numberOfRooms,
      amenities: selectedAmenities,
      travelStyle: tripType,
      adults:
        tripType === "Solo Trip" ? 1 : tripType === "Partner trip" ? 2 : numberOfPeople,
      kids: withChildren ? numberOfChildren : 0,
    };

    // Set loading state
    setIsLoading(true);

    // Simulate API call
    console.log("Calling backend API with form data:", formData);

    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Here you would make your actual API call
      // const response = await fetch('/api/accommodations', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData)
      // });
      // const data = await response.json();

      console.log("API call successful! Ready to display results.");

      // Here you would handle the response data and update UI
    } catch (error) {
      console.error("Error calling API:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle previous step
  const handlePrevStep = () => {
    if (currentStep === 5) {
      // Going back from amenities to budget
      // Don't reset amenities as they should persist
    } else if (currentStep === 4) {
      // Going back from budget to trip type
      // Don't reset budget as it should persist
    } else if (currentStep === 3) {
      // Going back from trip type to dates
      setTripType("");
      setWithChildren(null);
      setNumberOfPeople(2);
      setNumberOfChildren(0);
    } else if (currentStep === 2) {
      // Going back from dates to destination
      setFlightDates({ departure: "", return: "" });
      setHotelDates({ checkIn: "", checkOut: "" });
    }

    setCurrentStep(currentStep - 1);
  };

  // Handle trip type selection
  const handleTripTypeSelect = (type) => {
    setTripType(type);
    // Automatically set number of people based on trip type
    if (type === "Solo Trip") {
      setNumberOfPeople(1);
    } else if (type === "Partner trip") {
      setNumberOfPeople(2);
    }
  };

  // Handle destination selection
  const handleDestinationSelect = (dest) => {
    setDestination(dest);
  };

  // Handle origin selection
  const handleOriginSelect = (orig) => {
    setOrigin(orig);
  };

  // Toggle amenity selection
  const toggleAmenity = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((i) => i !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  // Handle adding custom amenities
  const handleAddAmenities = () => {
    if (newAmenities.trim()) {
      const amenitiesArray = newAmenities
        .split(",")
        .map((i) => i.trim())
        .filter((i) => i.length > 0);

      // Add to custom amenities list (for display)
      const newCustomAmenities = [...customAmenities];

      // Add to selected amenities (for preferences)
      const newSelectedAmenities = [...selectedAmenities];

      amenitiesArray.forEach((amenity) => {
        // Only add to custom list if not already there
        if (
          !customAmenities.includes(amenity) &&
          !predefinedAmenities.includes(amenity)
        ) {
          newCustomAmenities.push(amenity);
        }

        // Always select the newly added amenities
        if (!selectedAmenities.includes(amenity)) {
          newSelectedAmenities.push(amenity);
        }
      });

      setCustomAmenities(newCustomAmenities);
      setSelectedAmenities(newSelectedAmenities);
      setNewAmenities("");
      setShowAddAmenityModal(false);
    }
  };

  // Format budget as currency
  const formatBudget = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Predefined amenities
  const predefinedAmenities = [
    "Breakfast Included",
    "Parking",
    "24-hour Front Desk Service",
    "Bar",
    "Elevator",
    "Room service",
    "Safe deposit box",
    "Non-smoking",
    "Pets allowed",
    "Fitness Center",
    "Luggage storage",
    "Smoking areas",
    "Photocopier",
    "WiFi",
    "Air conditioning",
    "Restaurant",
    "Fax",
    "Concierge",
    "Meeting facilities",
    "Banquet service",
    "Internet access",
    "Accessible",
    "ATM",
    "Laundry",
    "Express check-out",
    "Lounge",
    "Express check-in",
    "Business center",
  ];

  // Combine predefined and custom amenities for display
  const allAmenities = useMemo(() => {
    return [...predefinedAmenities, ...customAmenities];
  }, [customAmenities]);

  // Navigate to previous month
  const goToPrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  // Navigate to next month
  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Focus the amenity input when modal opens
  useEffect(() => {
    if (showAddAmenityModal && amenityInputRef.current) {
      amenityInputRef.current.focus();
    }
  }, [showAddAmenityModal]);

  // Get month name
  const getMonthName = (monthIndex) => {
    return new Date(0, monthIndex).toLocaleString("default", { month: "long" });
  };

  // Get days in month
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get day of week for first day of month
  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  // Check if a date is in the past
  const isDateInPast = (year, month, day) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(year, month, day);
    return checkDate < today;
  };

  // Render progress bar
  const renderProgressBar = () => {
    return (
      <div className="w-full h-2 bg-gray-200 rounded-full mt-2 mb-8">
        <div
          className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 rounded-full"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
    );
  };

  // Render preferences card
  const renderPreferencesCard = () => {
    if (!showPreferences) {
      return null;
    }

    // Only show preferences that have been set in the current or previous steps
    const hasPreferences =
      (currentStep >= 1 && (destination || origin)) ||
      (currentStep >= 2 && (flightDates.departure || hotelDates.checkIn)) ||
      (currentStep >= 3 && tripType) ||
      (currentStep >= 3 && withChildren !== null) ||
      (currentStep >= 4 && budget) ||
      (currentStep >= 5 &&
        (selectedAmenities.length > 0 || hotelStars > 0 || cabinClass));

    if (!hasPreferences) {
      return null;
    }

    return (
      <div className="fixed top-24 left-4 z-50 bg-white rounded-xl shadow-lg p-4 w-64 border">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-sm">Your Preferences</h3>
          <button
            onClick={() => setShowPreferences(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={16} />
          </button>
        </div>
        <div className="space-y-2 text-sm">
          {origin && (
            <div>
              <span className="font-medium">From:</span> {origin}
            </div>
          )}
          {destination && (
            <div>
              <span className="font-medium">To:</span> {destination}
            </div>
          )}
          {currentStep >= 2 && (
            <>
              {flightDates.departure && (
                <div>
                  <span className="font-medium">Flight:</span> {flightDates.departure}{" "}
                  {flightDates.return && `- ${flightDates.return}`}
                </div>
              )}
              {hotelDates.checkIn && (
                <div>
                  <span className="font-medium">Hotel:</span> {hotelDates.checkIn}{" "}
                  {hotelDates.checkOut && `- ${hotelDates.checkOut}`}
                </div>
              )}
            </>
          )}
          {currentStep >= 3 && (
            <>
              {tripType && (
                <div>
                  <span className="font-medium">Trip Type:</span> {tripType}
                </div>
              )}
              {tripType && (
                <div>
                  <span className="font-medium">Adults:</span>{" "}
                  {tripType === "Solo Trip"
                    ? 1
                    : tripType === "Partner trip"
                      ? 2
                      : numberOfPeople}
                </div>
              )}
              {withChildren && (
                <div>
                  <span className="font-medium">Children:</span> {numberOfChildren}
                </div>
              )}
            </>
          )}
          {currentStep >= 4 && (
            <div>
              <span className="font-medium">Budget:</span> {formatBudget(budget)}
            </div>
          )}
          {currentStep >= 5 && (
            <>
              {cabinClass && (
                <div>
                  <span className="font-medium">Cabin Class:</span> {cabinClass}
                </div>
              )}
              {hotelStars > 0 && (
                <div>
                  <span className="font-medium">Hotel Rating:</span> {hotelStars}{" "}
                  {hotelStars === 1 ? "star" : "stars"}
                </div>
              )}
              {numberOfRooms > 0 && (
                <div>
                  <span className="font-medium">Rooms:</span> {numberOfRooms}
                </div>
              )}
              {selectedAmenities.length > 0 && (
                <div>
                  <span className="font-medium">Amenities:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedAmenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="bg-gray-100 text-xs px-2 py-1 rounded-full"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  // Render add amenity modal
  const renderAddAmenityModal = () => {
    if (!showAddAmenityModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Add other amenities</h3>
            <button
              onClick={() => setShowAddAmenityModal(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          </div>

          <textarea
            ref={amenityInputRef}
            value={newAmenities}
            onChange={(e) => setNewAmenities(e.target.value)}
            placeholder="Enter additional amenities"
            className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-200 mb-2"
            rows={3}
            maxLength={50}
          />

          <div className="flex justify-between text-sm text-gray-500 mb-4">
            <span>Separate each entry with a comma</span>
            <span>{newAmenities.length}/50 max characters</span>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleAddAmenities}
              className="bg-gradient-to-r from-teal-600 to-emerald-500 text-white px-6 py-2 rounded-full hover:opacity-90 transition-opacity"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-white">
      {!showPreferences && (
        <button
          onClick={() => setShowPreferences(true)}
          className="fixed top-24 left-4 z-50 bg-white rounded-full shadow-lg p-2 border"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 5V19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
      {renderPreferencesCard()}
      {renderAddAmenityModal()}

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-purple-100 p-1 rounded-full">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                  stroke="#9333EA"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 16V12"
                  stroke="#9333EA"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 8H12.01"
                  stroke="#9333EA"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-xs text-gray-500">Powered by AI</span>
          </div>

          <div className="text-center">
            {destination && <h2 className="text-sm font-medium">{destination} trip</h2>}
            <p className="text-xs text-gray-500">
              {currentStep} of {totalSteps}
            </p>
          </div>

          <button className="text-gray-700">
            <X size={20} />
          </button>
        </div>

        {renderProgressBar()}

        {currentStep === 1 && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">Where are you traveling?</h1>
              <p className="text-gray-500">You'll get personalized trip packages.</p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Where are you traveling from?"
                  className="w-full py-3 pl-10 pr-4 border rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
                  onChange={(e) => setOrigin(e.target.value)}
                  value={origin}
                />
              </div>

              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Where do you want to go?"
                  className="w-full py-3 pl-10 pr-4 border rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
                  onChange={(e) => setDestination(e.target.value)}
                  value={destination}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-center font-medium">
                Or get started with a popular destination
              </h3>

              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {[
                  {
                    name: "Dubai",
                    country: "United Arab Emirates",
                    img: "/placeholder.svg?height=100&width=100",
                  },
                  {
                    name: "New York City",
                    country: "United States",
                    img: "/placeholder.svg?height=100&width=100",
                  },
                  {
                    name: "Cancun",
                    country: "Mexico",
                    img: "/placeholder.svg?height=100&width=100",
                  },
                  {
                    name: "Bali",
                    country: "Indonesia",
                    img: "/placeholder.svg?height=100&width=100",
                  },
                  {
                    name: "Rome",
                    country: "Italy",
                    img: "/placeholder.svg?height=100&width=100",
                  },
                  {
                    name: "Istanbul",
                    country: "Türkiye",
                    img: "/placeholder.svg?height=100&width=100",
                  },
                ].map((city) => (
                  <button
                    key={city.name}
                    className={`flex flex-col items-center text-center transition-transform hover:scale-105 ${
                      destination === city.name ? "ring-2 ring-teal-600 rounded-lg" : ""
                    }`}
                    onClick={() => handleDestinationSelect(city.name)}
                  >
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-2">
                      <img
                        src={city.img || "/placeholder.svg"}
                        alt={city.name}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <span className="font-medium text-sm">{city.name}</span>
                    <span className="text-xs text-gray-500">{city.country}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNextStep}
                className={`px-6 py-3 rounded-full transition-colors ${
                  destination && origin
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={!destination || !origin}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">When are you going?</h1>
            </div>

            <div className="space-y-6">
              <div className="flex justify-center gap-4 mb-4">
                <button
                  className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                    activeCalendar === "flight"
                      ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                      : "bg-gray-100"
                  }`}
                  onClick={() => setActiveCalendar("flight")}
                >
                  <Plane size={16} />
                  <span>Flight Dates</span>
                </button>
                <button
                  className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                    activeCalendar === "hotel"
                      ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                      : "bg-gray-100"
                  }`}
                  onClick={() => setActiveCalendar("hotel")}
                >
                  <Building size={16} />
                  <span>Hotel Dates</span>
                </button>
              </div>

              <div className="flex justify-between items-center">
                <button
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"
                  onClick={goToPrevMonth}
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="grid grid-cols-2 gap-4 flex-1 max-w-md mx-auto">
                  <div>
                    <h3 className="text-center font-medium mb-2">
                      {getMonthName(currentMonth)} {currentYear}
                    </h3>
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                        <div key={`header-current-${i}`} className="text-xs py-1">
                          {day}
                        </div>
                      ))}

                      {/* Empty cells for days before the 1st of the month */}
                      {Array.from(
                        {
                          length: getFirstDayOfMonth(currentYear, currentMonth),
                        },
                        (_, i) => (
                          <div key={`empty-start-${i}`} className="text-xs p-2"></div>
                        )
                      )}

                      {/* Days of the month */}
                      {Array.from(
                        { length: getDaysInMonth(currentYear, currentMonth) },
                        (_, i) => {
                          const date = i + 1;
                          const dateStr = `${getMonthName(
                            currentMonth
                          )} ${date}, ${currentYear}`;
                          const isPast = isDateInPast(currentYear, currentMonth, date);

                          // Flight calendar logic
                          const isFlightDeparture =
                            activeCalendar === "flight" &&
                            flightDates.departure === dateStr;
                          const isFlightReturn =
                            activeCalendar === "flight" && flightDates.return === dateStr;
                          const isFlightInRange =
                            activeCalendar === "flight" &&
                            flightDates.departure &&
                            flightDates.return &&
                            new Date(dateStr) > new Date(flightDates.departure) &&
                            new Date(dateStr) < new Date(flightDates.return);

                          // Hotel calendar logic
                          const isHotelCheckIn =
                            activeCalendar === "hotel" && hotelDates.checkIn === dateStr;
                          const isHotelCheckOut =
                            activeCalendar === "hotel" && hotelDates.checkOut === dateStr;
                          const isHotelInRange =
                            activeCalendar === "hotel" &&
                            hotelDates.checkIn &&
                            hotelDates.checkOut &&
                            new Date(dateStr) > new Date(hotelDates.checkIn) &&
                            new Date(dateStr) < new Date(hotelDates.checkOut);

                          const isSelected =
                            (activeCalendar === "flight" &&
                              (isFlightDeparture || isFlightReturn)) ||
                            (activeCalendar === "hotel" &&
                              (isHotelCheckIn || isHotelCheckOut));

                          const isInRange =
                            (activeCalendar === "flight" && isFlightInRange) ||
                            (activeCalendar === "hotel" && isHotelInRange);

                          return (
                            <button
                              key={`current-${date}`}
                              className={`text-xs p-2 rounded-full ${
                                isPast
                                  ? "text-gray-300 cursor-not-allowed"
                                  : isSelected
                                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white hover:from-teal-600 hover:to-emerald-500"
                                    : isInRange
                                      ? "bg-gray-200"
                                      : "hover:bg-gray-100"
                              }`}
                              onClick={() => {
                                if (isPast) return; // Prevent selecting past dates

                                if (activeCalendar === "flight") {
                                  if (
                                    !flightDates.departure ||
                                    (flightDates.departure && flightDates.return)
                                  ) {
                                    // Start new selection
                                    setFlightDates({
                                      departure: dateStr,
                                      return: "",
                                    });
                                  } else if (
                                    new Date(dateStr) >= new Date(flightDates.departure)
                                  ) {
                                    // Complete the range
                                    setFlightDates({
                                      ...flightDates,
                                      return: dateStr,
                                    });
                                  } else {
                                    // Selected date is before departure, so make it the new departure
                                    setFlightDates({
                                      departure: dateStr,
                                      return: "",
                                    });
                                  }
                                } else {
                                  // hotel calendar
                                  if (
                                    !hotelDates.checkIn ||
                                    (hotelDates.checkIn && hotelDates.checkOut)
                                  ) {
                                    // Start new selection
                                    setHotelDates({
                                      checkIn: dateStr,
                                      checkOut: "",
                                    });
                                  } else if (
                                    new Date(dateStr) >= new Date(hotelDates.checkIn)
                                  ) {
                                    // Complete the range
                                    setHotelDates({
                                      ...hotelDates,
                                      checkOut: dateStr,
                                    });
                                  } else {
                                    // Selected date is before check-in, so make it the new check-in
                                    setHotelDates({
                                      checkIn: dateStr,
                                      checkOut: "",
                                    });
                                  }
                                }
                              }}
                              disabled={isPast}
                            >
                              {date}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-center font-medium mb-2">
                      {getMonthName((currentMonth + 1) % 12)}{" "}
                      {currentMonth === 11 ? currentYear + 1 : currentYear}
                    </h3>
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                        <div key={`header-next-${i}`} className="text-xs py-1">
                          {day}
                        </div>
                      ))}

                      {/* Empty cells for days before the 1st of the next month */}
                      {Array.from(
                        {
                          length: getFirstDayOfMonth(
                            currentMonth === 11 ? currentYear + 1 : currentYear,
                            (currentMonth + 1) % 12
                          ),
                        },
                        (_, i) => (
                          <div key={`empty-next-${i}`} className="text-xs p-2"></div>
                        )
                      )}

                      {/* Days of the next month */}
                      {Array.from(
                        {
                          length: getDaysInMonth(
                            currentMonth === 11 ? currentYear + 1 : currentYear,
                            (currentMonth + 1) % 12
                          ),
                        },
                        (_, i) => {
                          const date = i + 1;
                          const nextMonth = (currentMonth + 1) % 12;
                          const nextYear =
                            currentMonth === 11 ? currentYear + 1 : currentYear;
                          const dateStr = `${getMonthName(
                            nextMonth
                          )} ${date}, ${nextYear}`;
                          const isPast = isDateInPast(nextYear, nextMonth, date);

                          // Flight calendar logic
                          const isFlightDeparture =
                            activeCalendar === "flight" &&
                            flightDates.departure === dateStr;
                          const isFlightReturn =
                            activeCalendar === "flight" && flightDates.return === dateStr;
                          const isFlightInRange =
                            activeCalendar === "flight" &&
                            flightDates.departure &&
                            flightDates.return &&
                            new Date(dateStr) > new Date(flightDates.departure) &&
                            new Date(dateStr) < new Date(flightDates.return);

                          // Hotel calendar logic
                          const isHotelCheckIn =
                            activeCalendar === "hotel" && hotelDates.checkIn === dateStr;
                          const isHotelCheckOut =
                            activeCalendar === "hotel" && hotelDates.checkOut === dateStr;
                          const isHotelInRange =
                            activeCalendar === "hotel" &&
                            hotelDates.checkIn &&
                            hotelDates.checkOut &&
                            new Date(dateStr) > new Date(hotelDates.checkIn) &&
                            new Date(dateStr) < new Date(hotelDates.checkOut);

                          const isSelected =
                            (activeCalendar === "flight" &&
                              (isFlightDeparture || isFlightReturn)) ||
                            (activeCalendar === "hotel" &&
                              (isHotelCheckIn || isHotelCheckOut));

                          const isInRange =
                            (activeCalendar === "flight" && isFlightInRange) ||
                            (activeCalendar === "hotel" && isHotelInRange);

                          return (
                            <button
                              key={`next-${date}`}
                              className={`text-xs p-2 rounded-full ${
                                isPast
                                  ? "text-gray-300 cursor-not-allowed"
                                  : isSelected
                                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white hover:from-teal-600 hover:to-emerald-500"
                                    : isInRange
                                      ? "bg-gray-200"
                                      : "hover:bg-gray-100"
                              }`}
                              onClick={() => {
                                if (isPast) return; // Prevent selecting past dates

                                if (activeCalendar === "flight") {
                                  if (
                                    !flightDates.departure ||
                                    (flightDates.departure && flightDates.return)
                                  ) {
                                    // Start new selection
                                    setFlightDates({
                                      departure: dateStr,
                                      return: "",
                                    });
                                  } else if (
                                    new Date(dateStr) >= new Date(flightDates.departure)
                                  ) {
                                    // Complete the range
                                    setFlightDates({
                                      ...flightDates,
                                      return: dateStr,
                                    });
                                  } else {
                                    // Selected date is before departure, so make it the new departure
                                    setFlightDates({
                                      departure: dateStr,
                                      return: "",
                                    });
                                  }
                                } else {
                                  // hotel calendar
                                  if (
                                    !hotelDates.checkIn ||
                                    (hotelDates.checkIn && hotelDates.checkOut)
                                  ) {
                                    // Start new selection
                                    setHotelDates({
                                      checkIn: dateStr,
                                      checkOut: "",
                                    });
                                  } else if (
                                    new Date(dateStr) >= new Date(hotelDates.checkIn)
                                  ) {
                                    // Complete the range
                                    setHotelDates({
                                      ...hotelDates,
                                      checkOut: dateStr,
                                    });
                                  } else {
                                    // Selected date is before check-in, so make it the new check-in
                                    setHotelDates({
                                      checkIn: dateStr,
                                      checkOut: "",
                                    });
                                  }
                                }
                              }}
                              disabled={isPast}
                            >
                              {date}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>

                <button
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200"
                  onClick={goToNextMonth}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevStep}
                className="text-gray-700 underline hover:text-gray-900"
              >
                Back
              </button>

              <button
                onClick={handleNextStep}
                className={`px-6 py-3 rounded-full transition-colors ${
                  flightDates.departure &&
                  flightDates.return &&
                  hotelDates.checkIn &&
                  hotelDates.checkOut
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={
                  !(
                    flightDates.departure &&
                    flightDates.return &&
                    hotelDates.checkIn &&
                    hotelDates.checkOut
                  )
                }
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">What kind of trip are you planning?</h1>
              <p className="text-gray-500">Select one.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { type: "Solo Trip", icon: "user" },
                { type: "Partner trip", icon: "users" },
                { type: "Friends Trip", icon: "users" },
                { type: "Family trip", icon: "users" },
              ].map((option) => (
                <button
                  key={option.type}
                  className={`relative flex flex-col items-center justify-center p-6 border rounded-lg hover:border-gray-400 transition-colors ${
                    tripType === option.type
                      ? "border-2 border-green-500 bg-green-50"
                      : ""
                  }`}
                  onClick={() => handleTripTypeSelect(option.type)}
                >
                  <div className="mb-2">
                    {option.icon === "user" ? (
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm">{option.type}</span>
                  {tripType === option.type && (
                    <div className="absolute top-2 right-2 text-green-500">
                      <Check size={20} />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-gray-700">Are you traveling with children?</span>
                <div className="relative group">
                  <button className="text-gray-500">
                    <Info size={16} />
                  </button>
                  <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-gray-800 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity">
                    Children are considered under 17 years of age
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  className={`flex-1 py-3 px-6 border rounded-full ${
                    withChildren === false ? "border-green-500 bg-green-50" : ""
                  }`}
                  onClick={() => {
                    setWithChildren(false);
                    setNumberOfChildren(0);
                  }}
                >
                  <div className="flex justify-center items-center gap-2">
                    {withChildren === false && (
                      <Check size={16} className="text-green-500" />
                    )}
                    <span>No</span>
                  </div>
                </button>

                <button
                  className={`flex-1 py-3 px-6 border rounded-full ${
                    withChildren === true ? "border-green-500 bg-green-50" : ""
                  }`}
                  onClick={() => {
                    setWithChildren(true);
                    setNumberOfChildren(1);
                  }}
                >
                  <div className="flex justify-center items-center gap-2">
                    {withChildren === true && (
                      <Check size={16} className="text-green-500" />
                    )}
                    <span>Yes</span>
                  </div>
                </button>
              </div>
            </div>

            {withChildren && (
              <div className="flex items-center justify-between">
                <span className="text-gray-700">How many children are traveling?</span>
                <div className="flex items-center gap-4">
                  <button
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                    onClick={() => setNumberOfChildren(Math.max(0, numberOfChildren - 1))}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="text-xl font-medium">{numberOfChildren}</span>
                  <button
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                    onClick={() => setNumberOfChildren(numberOfChildren + 1)}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            )}

            {(tripType === "Friends Trip" || tripType === "Family trip") && (
              <div className="flex items-center justify-between">
                <span className="text-gray-700">How many adults are traveling?</span>
                <div className="flex items-center gap-4">
                  <button
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                    onClick={() => setNumberOfPeople(Math.max(1, numberOfPeople - 1))}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="text-xl font-medium">{numberOfPeople}</span>
                  <button
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                    onClick={() => setNumberOfPeople(numberOfPeople + 1)}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <button
                onClick={handlePrevStep}
                className="text-gray-700 underline hover:text-gray-900"
              >
                Back
              </button>

              <button
                onClick={handleNextStep}
                className={`px-6 py-3 rounded-full transition-colors ${
                  tripType
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={!tripType}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">What's your budget for this trip?</h1>
              <p className="text-gray-500">Drag the slider to set your budget.</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-center">
                <div className="bg-gray-100 p-8 rounded-xl w-full max-w-md">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center">
                      <DollarSign className="text-green-500" size={24} />
                      <span className="text-3xl font-bold">{formatBudget(budget)}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {budget < 2000 ? "Budget" : budget < 5000 ? "Mid-range" : "Luxury"}
                    </div>
                  </div>

                  <div className="mb-4">
                    <input
                      type="range"
                      min="500"
                      max="10000"
                      step="100"
                      value={budget}
                      onChange={(e) => setBudget(Number.parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex justify-between text-sm text-gray-500">
                    <span>$500</span>
                    <span>$10,000+</span>
                  </div>
                </div>
              </div>

              <div className="text-center text-sm text-gray-500">
                <p>
                  This helps us recommend accommodations and flights that fit your budget.
                </p>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevStep}
                className="text-gray-700 underline hover:text-gray-900"
              >
                Back
              </button>

              <button
                onClick={handleNextStep}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">Accommodation & Flight Preferences</h1>
              <p className="text-gray-500">
                Select your preferences for the perfect stay.
              </p>
            </div>

            {/* Flight Cabin Class */}
            <div className="space-y-4">
              <h3 className="font-medium">Flight Cabin Class</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { display: "Economy", value: "economy" },
                  { display: "Premium Economy", value: "premium-economy" },
                  { display: "Business", value: "business" },
                  { display: "First", value: "first" },
                ].map((option) => (
                  <button
                    key={option.value}
                    className={`py-3 px-4 border rounded-full text-center transition-colors hover:border-gray-400 ${
                      cabinClass === option.value
                        ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white border-transparent"
                        : ""
                    }`}
                    onClick={() => setCabinClass(option.value)}
                  >
                    {option.display}
                  </button>
                ))}
              </div>
            </div>

            {/* Hotel Star Rating */}
            <div className="space-y-4">
              <h3 className="font-medium">Hotel Star Rating</h3>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((stars) => (
                  <button
                    key={stars}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      hotelStars === stars
                        ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                        : "bg-gray-100 hover:bg-gray-200"
                    }`}
                    onClick={() => setHotelStars(stars)}
                  >
                    {stars}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Rooms */}
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Number of Rooms</h3>
              <div className="flex items-center gap-4">
                <button
                  className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                  onClick={() => setNumberOfRooms(Math.max(1, numberOfRooms - 1))}
                >
                  <Minus size={20} />
                </button>
                <span className="text-xl font-medium">{numberOfRooms}</span>
                <button
                  className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                  onClick={() => setNumberOfRooms(numberOfRooms + 1)}
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-4">
              <h3 className="font-medium">Hotel Amenities</h3>
              <div className="flex flex-wrap gap-3">
                {allAmenities.map((amenity) => (
                  <button
                    key={amenity}
                    className={`py-2 px-4 border rounded-full text-sm transition-colors ${
                      selectedAmenities.includes(amenity)
                        ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white border-transparent"
                        : "hover:border-gray-400"
                    }`}
                    onClick={() => toggleAmenity(amenity)}
                  >
                    {selectedAmenities.includes(amenity) && (
                      <Check size={14} className="inline-block mr-1" />
                    )}
                    {amenity}
                  </button>
                ))}

                <button
                  className="py-2 px-4 border rounded-full text-sm flex items-center gap-1 hover:border-gray-400"
                  onClick={() => setShowAddAmenityModal(true)}
                >
                  <Plus size={16} />
                  <span>Add Amenity</span>
                </button>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevStep}
                className="text-gray-700 underline hover:text-gray-900"
              >
                Back
              </button>

              <button
                onClick={handleFindAccommodations}
                className={`px-6 py-3 rounded-full transition-colors ${
                  cabinClass && (selectedAmenities.length > 0 || hotelStars > 0)
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={
                  !cabinClass ||
                  (selectedAmenities.length === 0 && hotelStars === 0) ||
                  isLoading
                }
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Finding...</span>
                  </div>
                ) : (
                  "Find Accommodations"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default AccommodationPreferencesForm;
