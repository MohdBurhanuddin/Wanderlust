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
} from "lucide-react";

const PreferencesForm = ({ onSubmit }) => {
  // State for all form steps
  const [currentStep, setCurrentStep] = useState(1);
  const [destination, setDestination] = useState("");
  const [tripType, setTripType] = useState("");
  const [travelDates, setTravelDates] = useState({ start: "", end: "" });
  const [withChildren, setWithChildren] = useState(null);
  const [withPets, setWithPets] = useState(null);
  const [numberOfPeople, setNumberOfPeople] = useState(2);
  const [budget, setBudget] = useState(3000);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [customInterests, setCustomInterests] = useState([]);
  const [showPreferences, setShowPreferences] = useState(true);

  // State for calendar
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [showMonthSelection, setShowMonthSelection] = useState(false);
  const [tripDuration, setTripDuration] = useState(3);
  const [selectedMonth, setSelectedMonth] = useState("");

  // State for add interest modal
  const [showAddInterestModal, setShowAddInterestModal] = useState(false);
  const [newInterests, setNewInterests] = useState("");
  const interestInputRef = useRef(null);

  // Total number of steps
  const totalSteps = 5;

  // Handle next step
  const handleNextStep = () => {
    if (currentStep === totalSteps) {
      // Submit the form
      const formData = {
        destination,
        startDate: travelDates.start || `${selectedMonth} 1, ${currentYear}`,
        endDate:
          travelDates.end ||
          (selectedMonth
            ? new Date(
                new Date(`${selectedMonth} 1, ${currentYear}`).getTime() +
                  tripDuration * 24 * 60 * 60 * 1000
              ).toDateString()
            : ""),
        budget,
        interests: selectedInterests,
        travelStyle: tripType,
        pace: 3, // Default pace
        adults:
          tripType === "Solo Trip" ? 1 : tripType === "Partner trip" ? 2 : numberOfPeople,
        kids: withChildren ? 1 : 0,
      };

      onSubmit(formData);
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  // Handle previous step
  const handlePrevStep = () => {
    if (currentStep === 5) {
      // Going back from interests to budget
      // Don't reset interests as they should persist
    } else if (currentStep === 4) {
      // Going back from budget to trip type
      // Don't reset budget as it should persist
    } else if (currentStep === 3) {
      // Going back from trip type to dates
      setTripType("");
      setWithChildren(null);
      setWithPets(null);
      setNumberOfPeople(2);
    } else if (currentStep === 2) {
      // Going back from dates to destination
      setTravelDates({ start: "", end: "" });
      setShowMonthSelection(false);
    }

    setCurrentStep(currentStep - 1);
  };

  // Handle trip type selection
  const handleTripTypeSelect = (type) => {
    setTripType(type);
    // Automatically set number of people to 2 for Partner trip
    if (type === "Partner trip") {
      setNumberOfPeople(2);
    }
  };

  // Handle destination selection
  const handleDestinationSelect = (dest) => {
    setDestination(dest);
  };

  // Toggle interest selection
  const toggleInterest = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  // Handle adding custom interests
  const handleAddInterests = () => {
    if (newInterests.trim()) {
      const interestsArray = newInterests
        .split(",")
        .map((i) => i.trim())
        .filter((i) => i.length > 0);

      // Add to custom interests list (for display)
      const newCustomInterests = [...customInterests];

      // Add to selected interests (for preferences)
      const newSelectedInterests = [...selectedInterests];

      interestsArray.forEach((interest) => {
        // Only add to custom list if not already there
        if (
          !customInterests.includes(interest) &&
          !predefinedInterests.includes(interest)
        ) {
          newCustomInterests.push(interest);
        }

        // Always select the newly added interests
        if (!selectedInterests.includes(interest)) {
          newSelectedInterests.push(interest);
        }
      });

      setCustomInterests(newCustomInterests);
      setSelectedInterests(newSelectedInterests);
      setNewInterests("");
      setShowAddInterestModal(false);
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

  // Predefined interests
  const predefinedInterests = [
    "Must-see Attractions",
    "Great Food",
    "Hidden Gems",
    "Tours & Experiences",
    "Art Museums",
    "Broadway Theater",
    "Pizza",
    "Iconic Landmarks",
    "Luxury Shopping",
    "Beaches",
    "Theme Parks",
  ];

  // Combine predefined and custom interests for display
  const allInterests = useMemo(() => {
    return [...predefinedInterests, ...customInterests];
  }, [customInterests]);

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

  // Toggle month selection UI
  const toggleMonthSelection = () => {
    setShowMonthSelection(!showMonthSelection);
  };

  // Handle month selection
  const handleMonthSelect = (month) => {
    setSelectedMonth(month);
  };

  // Increase trip duration
  const increaseDuration = () => {
    if (tripDuration < 30) {
      setTripDuration(tripDuration + 1);
    }
  };

  // Decrease trip duration
  const decreaseDuration = () => {
    if (tripDuration > 1) {
      setTripDuration(tripDuration - 1);
    }
  };

  // Focus the interest input when modal opens
  useEffect(() => {
    if (showAddInterestModal && interestInputRef.current) {
      interestInputRef.current.focus();
    }
  }, [showAddInterestModal]);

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
      (currentStep >= 1 && destination) ||
      (currentStep >= 2 && (travelDates.start || selectedMonth)) ||
      (currentStep >= 3 && tripType) ||
      (currentStep >= 3 && (withChildren !== null || withPets !== null)) ||
      (currentStep >= 4 && budget) ||
      (currentStep >= 5 && selectedInterests.length > 0);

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
          {destination && (
            <div>
              <span className="font-medium">Destination:</span> {destination}
            </div>
          )}
          {currentStep >= 2 && (
            <>
              {travelDates.start && (
                <div>
                  <span className="font-medium">Dates:</span> {travelDates.start}{" "}
                  {travelDates.end && `- ${travelDates.end}`}
                </div>
              )}
              {selectedMonth && !travelDates.start && (
                <div>
                  <span className="font-medium">Travel:</span> {selectedMonth},{" "}
                  {tripDuration} days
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
              {withChildren !== null && (
                <div>
                  <span className="font-medium">With Children:</span>{" "}
                  {withChildren ? "Yes" : "No"}
                </div>
              )}
              {withPets !== null && (
                <div>
                  <span className="font-medium">With Pets:</span>{" "}
                  {withPets ? "Yes" : "No"}
                </div>
              )}
              {(tripType === "Friends Trip" || tripType === "Family trip") && (
                <div>
                  <span className="font-medium">Number of People:</span> {numberOfPeople}
                </div>
              )}
            </>
          )}
          {currentStep >= 4 && (
            <div>
              <span className="font-medium">Budget:</span> {formatBudget(budget)}
            </div>
          )}
          {currentStep >= 5 && selectedInterests.length > 0 && (
            <div>
              <span className="font-medium">Interests:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedInterests.map((interest) => (
                  <span
                    key={interest}
                    className="bg-gray-100 text-xs px-2 py-1 rounded-full"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render add interest modal
  const renderAddInterestModal = () => {
    if (!showAddInterestModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Add other interests</h3>
            <button
              onClick={() => setShowAddInterestModal(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          </div>

          <textarea
            ref={interestInputRef}
            value={newInterests}
            onChange={(e) => setNewInterests(e.target.value)}
            placeholder="Enter additional interests"
            className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-200 mb-2"
            rows={3}
            maxLength={50}
          />

          <div className="flex justify-between text-sm text-gray-500 mb-4">
            <span>Separate each entry with a comma</span>
            <span>{newInterests.length}/50 max characters</span>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleAddInterests}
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
      {renderAddInterestModal()}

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
              <h1 className="text-3xl font-bold">First, where do you want to go?</h1>
              <p className="text-gray-500">
                You'll get custom recs you can save and turn into an itinerary.
              </p>
            </div>

            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Choose a city"
                className="w-full py-3 pl-10 pr-4 border rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200"
                onChange={(e) => setDestination(e.target.value)}
                value={destination}
              />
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
                    img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=300&h=300&q=80",
                  },
                  {
                    name: "New York City",
                    country: "United States",
                    img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=300&h=300&q=80",
                  },
                  {
                    name: "Cancun",
                    country: "Mexico",
                    img: "https://images.unsplash.com/photo-1510097467424-192d713fd8b2?auto=format&fit=crop&w=300&h=300&q=80",
                  },
                  {
                    name: "Bali",
                    country: "Indonesia",
                    img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=300&h=300&q=80",
                  },
                  {
                    name: "Rome",
                    country: "Italy",
                    img: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=300&h=300&q=80",
                  },
                  {
                    name: "Istanbul",
                    country: "Türkiye",
                    img: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=300&h=300&q=80",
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
                  destination
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={!destination}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && !showMonthSelection && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">When are you going?</h1>
              <p className="text-gray-500">Choose a date range, up to 7 days.</p>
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
                      { length: getFirstDayOfMonth(currentYear, currentMonth) },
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
                        const isStartDate = travelDates.start === dateStr;
                        const isEndDate = travelDates.end === dateStr;
                        const isInRange =
                          travelDates.start &&
                          travelDates.end &&
                          new Date(dateStr) > new Date(travelDates.start) &&
                          new Date(dateStr) < new Date(travelDates.end);

                        return (
                          <button
                            key={`current-${date}`}
                            className={`text-xs p-2 rounded-full hover:bg-gray-100 ${
                              isStartDate || isEndDate
                                ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white hover:from-teal-600 hover:to-emerald-500"
                                : isInRange
                                  ? "bg-gray-200"
                                  : ""
                            }`}
                            onClick={() => {
                              if (
                                !travelDates.start ||
                                (travelDates.start && travelDates.end)
                              ) {
                                // Start new selection
                                setTravelDates({ start: dateStr, end: "" });
                              } else if (
                                new Date(dateStr) >= new Date(travelDates.start)
                              ) {
                                // Complete the range
                                setTravelDates({
                                  ...travelDates,
                                  end: dateStr,
                                });
                              } else {
                                // Selected date is before start, so make it the new start
                                setTravelDates({ start: dateStr, end: "" });
                              }
                            }}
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
                        const dateStr = `${getMonthName(nextMonth)} ${date}, ${nextYear}`;
                        const isStartDate = travelDates.start === dateStr;
                        const isEndDate = travelDates.end === dateStr;
                        const isInRange =
                          travelDates.start &&
                          travelDates.end &&
                          new Date(dateStr) > new Date(travelDates.start) &&
                          new Date(dateStr) < new Date(travelDates.end);

                        return (
                          <button
                            key={`next-${date}`}
                            className={`text-xs p-2 rounded-full hover:bg-gray-100 ${
                              isStartDate || isEndDate
                                ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white hover:from-teal-600 hover:to-emerald-500"
                                : isInRange
                                  ? "bg-gray-200"
                                  : ""
                            }`}
                            onClick={() => {
                              if (
                                !travelDates.start ||
                                (travelDates.start && travelDates.end)
                              ) {
                                // Start new selection
                                setTravelDates({ start: dateStr, end: "" });
                              } else if (
                                new Date(dateStr) >= new Date(travelDates.start)
                              ) {
                                // Complete the range
                                setTravelDates({
                                  ...travelDates,
                                  end: dateStr,
                                });
                              } else {
                                // Selected date is before start, so make it the new start
                                setTravelDates({ start: dateStr, end: "" });
                              }
                            }}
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

            <div className="text-center">
              <button
                className="text-gray-500 underline hover:text-gray-700"
                onClick={toggleMonthSelection}
              >
                I don't know my dates yet
              </button>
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
                  travelDates.start
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={!travelDates.start}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && showMonthSelection && (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold">When are you going?</h1>
              <p className="text-gray-500">Choose month and trip length.</p>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  "January",
                  "February",
                  "March",
                  "April",
                  "May",
                  "June",
                  "July",
                  "August",
                  "September",
                  "October",
                  "November",
                  "December",
                ].map((month) => (
                  <button
                    key={month}
                    className={`py-3 px-4 border rounded-full text-center transition-colors hover:border-gray-400 ${
                      selectedMonth === month
                        ? "border-2 border-teal-600 bg-gray-100"
                        : ""
                    }`}
                    onClick={() => handleMonthSelect(month)}
                  >
                    {month}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <h3 className="font-medium mb-2">How many days?</h3>
                <div className="flex items-center gap-4">
                  <button
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                    onClick={decreaseDuration}
                    disabled={tripDuration <= 1}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="text-xl font-medium">{tripDuration}</span>
                  <button
                    className="w-10 h-10 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex items-center justify-center"
                    onClick={increaseDuration}
                    disabled={tripDuration >= 30}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                className="text-gray-500 underline hover:text-gray-700"
                onClick={toggleMonthSelection}
              >
                Enter exact dates
              </button>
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
                  selectedMonth
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={!selectedMonth}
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
                <button className="text-gray-500">
                  <Info size={16} />
                </button>
              </div>

              <div className="flex gap-4">
                <button
                  className={`flex-1 py-3 px-6 border rounded-full ${
                    withChildren === false ? "border-green-500 bg-green-50" : ""
                  }`}
                  onClick={() => setWithChildren(false)}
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
                  onClick={() => setWithChildren(true)}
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

            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-gray-700">Are you traveling with pets?</span>
                  <button className="text-gray-500">
                    <Info size={16} />
                  </button>
                </div>

                <div className="flex gap-4 mt-2">
                  <button
                    className={`flex-1 py-3 px-6 border rounded-full ${
                      withPets === false ? "border-green-500 bg-green-50" : ""
                    }`}
                    onClick={() => setWithPets(false)}
                  >
                    <div className="flex justify-center items-center gap-2">
                      {withPets === false && (
                        <Check size={16} className="text-green-500" />
                      )}
                      <span>No</span>
                    </div>
                  </button>

                  <button
                    className={`flex-1 py-3 px-6 border rounded-full ${
                      withPets === true ? "border-green-500 bg-green-50" : ""
                    }`}
                    onClick={() => setWithPets(true)}
                  >
                    <div className="flex justify-center items-center gap-2">
                      {withPets === true && (
                        <Check size={16} className="text-green-500" />
                      )}
                      <span>Yes</span>
                    </div>
                  </button>
                </div>
              </div>

              {(tripType === "Friends Trip" || tripType === "Family trip") && (
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-700">How many people are traveling?</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <button
                      className="w-10 h-10 rounded-full bg-gray-200 text-black flex items-center justify-center"
                      onClick={() => setNumberOfPeople(Math.max(2, numberOfPeople - 1))}
                    >
                      <Minus size={20} />
                    </button>
                    <span className="text-xl font-medium">{numberOfPeople}</span>
                    <button
                      className="w-10 h-10 rounded-full bg-gray-200 text-black flex items-center justify-center"
                      onClick={() => setNumberOfPeople(numberOfPeople + 1)}
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>
              )}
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
                  This helps us recommend activities and accommodations that fit your
                  budget.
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
              <h1 className="text-3xl font-bold">Tell us what you're interested in</h1>
              <p className="text-gray-500">Select all that apply.</p>
            </div>

            <div className="flex flex-wrap gap-3">
              {allInterests.map((interest) => (
                <button
                  key={interest}
                  className={`py-2 px-4 border rounded-full text-sm transition-colors ${
                    selectedInterests.includes(interest)
                      ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white border-transparent"
                      : "hover:border-gray-400"
                  }`}
                  onClick={() => toggleInterest(interest)}
                >
                  {selectedInterests.includes(interest) && (
                    <Check size={14} className="inline-block mr-1" />
                  )}
                  {interest}
                </button>
              ))}

              <button
                className="py-2 px-4 border rounded-full text-sm flex items-center gap-1 hover:border-gray-400"
                onClick={() => setShowAddInterestModal(true)}
              >
                <Plus size={16} />
                <span>Add Interest</span>
              </button>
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
                  selectedInterests.length > 0
                    ? "bg-gradient-to-r from-teal-600 to-emerald-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
                disabled={selectedInterests.length === 0}
              >
                Start Planning
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default PreferencesForm;
