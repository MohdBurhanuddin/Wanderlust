import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { color, motion } from "framer-motion";
import {
  PlaneTakeoff,
  ArrowRight,
  Calendar,
  Users,
  Search,
  Check,
  Star,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import Header from "../../components/common/Header";
import Footer from "../../components/common/Footer";
import FlightAutocompleteSearch from "../../components/flight/FlightAutoComplete";
import "./flights.css";
const SearchBar = () => {
  const navigate = useNavigate();
  const [fromFlight, setFromFlight] = useState("");
  const [toFlight, setToFlight] = useState("");
  const [departure, setDeparture] = useState("");
  const [returned, setReturned] = useState("");
  const [traveller, setTraveller] = useState(1);
  const [cabinClass, setCabinClass] = useState("economy");
  const [tripType, setTripType] = useState("one-way");
  const [isHovered, setIsHovered] = useState(false);

  // Store selected location data
  const [fromLocation, setFromLocation] = useState(null);
  const [toLocation, setToLocation] = useState(null);

  // Store suggestions for potential use
  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);

  // Handle from location selection
  const handleFromSelect = (location) => {
    console.log("Selected from location:", location);
    setFromLocation(location);
    setFromFlight(location.skyId);
  };
  console.log("Selected from and To location:", fromFlight, toFlight);
  // Handle to location selection
  const handleToSelect = (location) => {
    setToLocation(location);
    setToFlight(location.skyId);
  };

  // Handle search submission
  const handleSearch = (e) => {
    e.preventDefault();
    if (!fromFlight || !toFlight || !departure) {
      // Use toast if you have it imported, otherwise use alert
      alert("Please fill in all required fields");
      return;
    } else {
      navigate("/flight/list", {
        state: {
          fromFlight,
          toFlight,
          departure,
          returned,
          tripType,
        },
      });
    }

    // Add your navigation or form submission logic here
    console.log("Search submitted:", {
      fromLocation,
      toLocation,
      departure,
      returned,
      traveller,
      cabinClass,
      tripType,
    });

    // Example navigation with query params
    const queryParams = new URLSearchParams({
      from: fromLocation?.skyId || fromFlight,
      to: toLocation?.skyId || toFlight,
      departureDate: departure,
      returnDate: tripType === "round-trip" ? returned : "",
      adults: traveller,
      cabinClass: cabinClass,
    }).toString();

    // Navigate to flight results page
    // navigate(`/flight/results?${queryParams}`);
  };

  // Handle popular destination selection
  const handlePopularDestinationClick = (city) => {
    setToFlight(city.name);
    setToLocation({
      name: city.name,
      // You might want to add actual entityId and skyId if available
    });
  };

  return (
    <div>
      <Navbar />
      <Header type="list" />

      {/* Background image */}
      <div className="relative bg-gradient-to-b from-teal-900 to-emerald-800 py-8">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&h=600&q=80"
            alt="Travel destinations"
            className="w-full h-full object-cover opacity-20"
          />
        </div>

        {/* Search container */}
        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          whileHover={{ y: -4 }}
        >
          <div className="border border-gray-200 rounded-md overflow-hidden mb-4 bg-white shadow-sm hover:shadow-md transition-all">
            {/* Trip Type Buttons */}
            <div className="bg-teal-700 text-white p-4">
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setTripType("one-way")}
                  className={`px-5 py-2 rounded-md flex items-center gap-2 transition-colors ${
                    tripType === "one-way"
                      ? "bg-teal-600"
                      : "bg-teal-800 hover:bg-emerald-600"
                  }`}
                >
                  <PlaneTakeoff size={18} />
                  <span className="font-medium">One Way</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setTripType("round-trip")}
                  className={`px-5 py-2 rounded-md flex items-center gap-2 transition-colors ${
                    tripType === "round-trip"
                      ? "bg-teal-600"
                      : "bg-teal-800 hover:bg-emerald-600"
                  }`}
                >
                  <PlaneTakeoff size={18} className="rotate-180" />
                  <span className="font-medium">Round Trip</span>
                </motion.button>
              </div>
            </div>

            {/* Search Fields */}
            <div className="p-4">
              <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 mb-6">
                {/* From */}
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    From
                  </label>
                  <div className="relative text-teal-700">
                    <FlightAutocompleteSearch
                      onSelect={handleFromSelect}
                      onResultsUpdate={setFromSuggestions}
                      placeholder="From City or Airport"
                      initialValue={fromFlight}
                    />
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden lg:flex items-center justify-center pt-0">
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 180 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gray-100 p-2 rounded-full border border-gray-200"
                  >
                    <ArrowRight size={16} className="text-teal-700" />
                  </motion.div>
                </div>

                {/* To */}
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    To
                  </label>
                  <div className="relative">
                    <FlightAutocompleteSearch
                      onSelect={handleToSelect}
                      onResultsUpdate={setToSuggestions}
                      placeholder="To City or Airport"
                      initialValue={toFlight}
                      style={{ color: "black" }}
                    />
                  </div>
                </div>

                {/* Departure */}
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    Departure
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={departure}
                      onChange={(e) => setDeparture(e.target.value)}
                      className="w-full h-12 pl-10 pr-4 rounded-md border border-gray-200 text-gray-800 focus:ring-2 focus:ring-teal-500 focus:border-emerald-500 focus:outline-none transition-all appearance-none"
                    />
                    <Calendar
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700"
                      size={18}
                    />
                  </div>
                </div>

                {/* Return */}
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    Return
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={returned}
                      onChange={(e) => setReturned(e.target.value)}
                      disabled={tripType === "one-way"}
                      className={`w-full h-12 pl-10 pr-4 rounded-md border border-gray-200 text-gray-800 focus:ring-2 focus:ring-teal-500 focus:border-emerald-500 focus:outline-none transition-all appearance-none ${
                        tripType === "one-way"
                          ? "cursor-not-allowed opacity-50 bg-gray-100"
                          : ""
                      }`}
                    />
                    <Calendar
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700"
                      size={18}
                    />
                  </div>
                </div>

                {/* Travellers */}
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    Travellers
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={traveller}
                      onChange={(e) => setTraveller(e.target.value)}
                      min="1"
                      className="w-full h-12 pl-10 pr-4 rounded-md border border-gray-200 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                      placeholder="Travellers"
                    />
                    <Users
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-700"
                      size={18}
                    />
                  </div>
                </div>

                {/* Cabin Class */}
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-gray-600 mb-1 block">
                    Cabin Class
                  </label>
                  <select
                    value={cabinClass}
                    onChange={(e) => setCabinClass(e.target.value)}
                    className="w-full h-12 px-4 rounded-md border border-gray-200 text-gray-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none transition-all"
                  >
                    <option value="economy">Economy</option>
                    <option value="premium-economy">Premium Economy</option>
                    <option value="business">Business</option>
                    <option value="first-class">First Class</option>
                  </select>
                </div>
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-4">
                <motion.span
                  className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center gap-1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Check size={12} /> Price Match Guarantee
                </motion.span>
                <motion.span
                  className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center gap-1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Check size={12} className="text-green-600" /> Free Cancellation
                </motion.span>
                <motion.span
                  className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full flex items-center gap-1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Check size={12} /> Flexible Dates
                </motion.span>
              </div>

              {/* Perks */}
              <div className="mb-4">
                <motion.div
                  className="flex items-center gap-1 text-xs font-medium text-green-600"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Check size={14} className="text-green-600" />
                  <span>Free cancellation on most flights</span>
                </motion.div>

                <motion.div
                  className="flex items-center gap-1 text-xs font-medium text-green-600"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Check size={14} className="text-green-600" />
                  <span>No booking fees</span>
                </motion.div>
              </div>

              {/* Popular destinations */}
              <motion.div
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {[
                  {
                    name: "New York",
                    img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bmV3JTIweW9ya3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=600&h=300&q=80",
                    rating: 4.5,
                    price: 299,
                  },
                  {
                    name: "London",
                    img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bG9uZG9ufGVufDB8fDB8fHww&auto=format&fit=crop&w=600&h=300&q=80",
                    rating: 4.7,
                    price: 449,
                  },
                  {
                    name: "Tokyo",
                    img: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dG9reW98ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=600&h=300&q=80",
                    rating: 4.8,
                    price: 799,
                  },
                  {
                    name: "Paris",
                    img: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cGFyaXN8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=600&h=300&q=80",
                    rating: 4.6,
                    price: 399,
                  },
                ].map((city) => (
                  <motion.div
                    key={city.name}
                    whileHover={{ y: -4 }}
                    className="border border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer"
                    onClick={() => handlePopularDestinationClick(city)}
                  >
                    <div className="h-32 md:h-40 relative overflow-hidden">
                      <motion.img
                        src={city.img}
                        alt={city.name}
                        className="w-full h-full object-cover"
                        animate={{ scale: isHovered ? 1.05 : 1 }}
                        transition={{ duration: 0.5 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                      <div className="absolute bottom-3 left-3 text-white">
                        <div className="font-bold text-lg">{city.name}</div>
                        <div className="flex items-center gap-1 text-sm">
                          <span className="flex">
                            {[...Array(Math.floor(city.rating))].map((_, i) => (
                              <Star
                                key={i}
                                className="w-3 h-3 fill-yellow-400 text-yellow-400"
                              />
                            ))}
                            {[...Array(5 - Math.floor(city.rating))].map((_, i) => (
                              <Star key={i} className="w-3 h-3 text-gray-300" />
                            ))}
                          </span>
                          <span className="text-xs">From ${city.price}</span>
                        </div>
                      </div>
                      {city.price < 400 && (
                        <motion.div
                          className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          Deal
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              {/* Search Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSearch}
                className="w-full bg-teal-700 hover:bg-emerald-700 text-white text-sm font-medium py-3 px-4 rounded"
              >
                <div className="flex items-center justify-center gap-2">
                  <Search size={18} />
                  <span>Search Flights</span>
                </div>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
};

export default SearchBar;
// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { format } from "date-fns";
// import { CalendarIcon, MapPinIcon, PlaneIcon } from "lucide-react";
// import { Calendar } from "@/components/ui/calendar";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { cn } from "@/lib/utils";
// import useFetch from "@/hooks/useFetch";
// import { useNavigate } from "react-router-dom";
// import { toast } from "sonner";

// const FlightSearchForm = () => {
//   const navigate = useNavigate();
//   const [fromFlight, setFromFlight] = useState("");
//   const [toFlight, setToFlight] = useState("");
//   const [departureDate, setDepartureDate] = useState(new Date());
//   const [returnDate, setReturnDate] = useState(null);

//   const [fromSuggestions, setFromSuggestions] = useState([]);
//   const [toSuggestions, setToSuggestions] = useState([]);

//   const { fetchData, loading } = useFetch();

//   const fetchSuggestions = async (query) => {
//     if (!query) return [];
//     try {
//       const response = await fetch(`/api/airports?q=${query}`);
//       const data = await response.json();
//       return data.slice(0, 5);
//     } catch (error) {
//       console.error("Autocomplete fetch error:", error);
//       return [];
//     }
//   };

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       fetchSuggestions(fromFlight).then(setFromSuggestions);
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [fromFlight]);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       fetchSuggestions(toFlight).then(setToSuggestions);
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [toFlight]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!fromFlight || !toFlight || !departureDate || !returnDate) {
//       toast.error("Please fill in all fields");
//       return;
//     }

//     const formattedDeparture = format(departureDate, "yyyy-MM-dd");
//     const formattedReturn = format(returnDate, "yyyy-MM-dd");

//     const query = `from=${fromFlight}&to=${toFlight}&departureDate=${formattedDeparture}&returnDate=${formattedReturn}`;

//     try {
//       const data = await fetchData(`/api/flights/search?${query}`);
//       navigate(`/flights?${query}`, { state: data });
//     } catch (error) {
//       console.error("Error fetching flights:", error);
//       toast.error("Error fetching flights");
//     }
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full"
//     >
//       {/* From */}
//       <div className="relative">
//         <label htmlFor="from" className="sr-only">
//           From
//         </label>
//         <div className="flex items-center gap-2 border rounded-lg px-4 py-2 bg-white">
//           <MapPinIcon className="h-5 w-5 text-gray-400" />
//           <input
//             id="from"
//             type="text"
//             value={fromFlight}
//             onChange={(e) => setFromFlight(e.target.value)}
//             placeholder="From"
//             className="w-full outline-none"
//             autoComplete="off"
//           />
//         </div>
//         {fromSuggestions.length > 0 && (
//           <ul className="absolute z-50 bg-white border border-gray-200 rounded mt-1 w-full max-h-40 overflow-y-auto">
//             {fromSuggestions.map((item, index) => (
//               <li
//                 key={index}
//                 className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
//                 onClick={() => {
//                   setFromFlight(item.name);
//                   setFromSuggestions([]);
//                 }}
//               >
//                 {item.name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* To */}
//       <div className="relative">
//         <label htmlFor="to" className="sr-only">
//           To
//         </label>
//         <div className="flex items-center gap-2 border rounded-lg px-4 py-2 bg-white">
//           <MapPinIcon className="h-5 w-5 text-gray-400" />
//           <input
//             id="to"
//             type="text"
//             value={toFlight}
//             onChange={(e) => setToFlight(e.target.value)}
//             placeholder="To"
//             className="w-full outline-none"
//             autoComplete="off"
//           />
//         </div>
//         {toSuggestions.length > 0 && (
//           <ul className="absolute z-50 bg-white border border-gray-200 rounded mt-1 w-full max-h-40 overflow-y-auto">
//             {toSuggestions.map((item, index) => (
//               <li
//                 key={index}
//                 className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
//                 onClick={() => {
//                   setToFlight(item.name);
//                   setToSuggestions([]);
//                 }}
//               >
//                 {item.name}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Departure Date */}
//       <Popover>
//         <PopoverTrigger asChild>
//           <div className="flex items-center gap-2 border rounded-lg px-4 py-2 bg-white cursor-pointer">
//             <CalendarIcon className="h-5 w-5 text-gray-400" />
//             <span>
//               {departureDate ? format(departureDate, "PPP") : "Departure Date"}
//             </span>
//           </div>
//         </PopoverTrigger>
//         <PopoverContent className="w-auto p-0" align="start">
//           <Calendar
//             mode="single"
//             selected={departureDate}
//             onSelect={setDepartureDate}
//             disabled={(date) => date < new Date()}
//             initialFocus
//           />
//         </PopoverContent>
//       </Popover>

//       {/* Return Date */}
//       <Popover>
//         <PopoverTrigger asChild>
//           <div className="flex items-center gap-2 border rounded-lg px-4 py-2 bg-white cursor-pointer">
//             <CalendarIcon className="h-5 w-5 text-gray-400" />
//             <span>
//               {returnDate ? format(returnDate, "PPP") : "Return Date"}
//             </span>
//           </div>
//         </PopoverTrigger>
//         <PopoverContent className="w-auto p-0" align="start">
//           <Calendar
//             mode="single"
//             selected={returnDate}
//             onSelect={setReturnDate}
//             disabled={(date) => date < departureDate}
//             initialFocus
//           />
//         </PopoverContent>
//       </Popover>

//       {/* Search Button */}
//       <Button
//         type="submit"
//         className="flex items-center gap-2 justify-center h-full"
//         disabled={loading}
//       >
//         <PlaneIcon className="h-4 w-4" />
//         {loading ? "Searching..." : "Search Flights"}
//       </Button>
//     </form>
//   );
// };

// export default FlightSearchForm;
