import { DateRange } from "react-date-range";
import { useState, useContext, useRef, useEffect } from "react";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { format, addDays } from "date-fns";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { motion } from "framer-motion";
import {
  Bed,
  CalendarDays,
  Plane,
  Car,
  Landmark,
  Search,
  User,
  ChevronDown,
  Feather,
} from "lucide-react";
import AutocompleteSearch from "./autocomplete-search";

const Header = ({ city, type }) => {
  console.log(city);
  const [destination, setDestination] = useState({
    name: "",
    entityId: null,
    hierarchy: "",
  });
  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [openDate, setOpenDate] = useState(false);
  const [date, setDate] = useState([
    {
      startDate: new Date(),
      endDate: addDays(new Date(), 1), // Set default end date to tomorrow
      key: "selection",
    },
  ]);
  const [openOptions, setOpenOptions] = useState(false);
  const [options, setOptions] = useState({ adult: 1, children: 0, room: 1 });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("stays");

  const dateRef = useRef(null);
  const optionsRef = useRef(null);
  const dropdownRef = useRef(null);

  const { user, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dateRef.current && !dateRef.current.contains(event.target)) {
        setOpenDate(false);
      }
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setOpenOptions(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleOption = (name, operation) => {
    setOptions((prev) => ({
      ...prev,
      [name]: operation === "i" ? options[name] + 1 : options[name] - 1,
    }));
  };

  const handleSearch = () => {
    let searchEntityId;

    if (autocompleteResults.length > 0 && !destination.entityId) {
      const firstSuggestion = autocompleteResults[0];
      searchEntityId = firstSuggestion.entityId;

      setDestination({
        name: firstSuggestion.entityName,
        entityId: firstSuggestion.entityId,
        hierarchy: firstSuggestion.hierarchy,
      });
    } else {
      searchEntityId = destination.entityId;
    }
    console.log(
      "this is the data: ",
      searchEntityId,
      destination.name,
      date[0].startDate,
      date[0].endDate,
      options
    );
    const formatDateForApi = (dateObj) => {
      return format(dateObj, "yyyy-MM-dd");
    };
    const start = formatDateForApi(date[0].startDate);
    const end = formatDateForApi(date[0].endDate);
    navigate(
      `/hotel/list?entityid==${searchEntityId}checkin=${start}checkout=${end}adults=${options.adult}children=${options.children}rooms=${options.room}`,
      {
        state: {
          entityId: searchEntityId,
          destination: destination.name,
          date: [
            {
              startDate: date[0].startDate,
              endDate: date[0].endDate,
              key: "selection",
            },
          ],
          options,
        },
      }
    );
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    dispatch({ type: "LOGOUT" });
    localStorage.removeItem("user");
    navigate("/");
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user.role === "user") navigate("/user/dashboard");
      else if (user.role === "agent") navigate("/agent/dashboard");
      else navigate("/");
    } catch (err) {}
  };

  const handleDestinationSelect = (location) => {
    console.log("Selected location:", location);
    setDestination({
      name: location.name,
      entityId: location.entityId,
      hierarchy: location.hierarchy,
    });
  };

  const handleDateChange = (item) => {
    const newSelection = item.selection;

    // If the end date is before or equal to the start date, set it to the next day
    if (newSelection.endDate <= newSelection.startDate) {
      newSelection.endDate = addDays(newSelection.startDate, 1);
    }

    setDate([newSelection]);
  };

  // Background animation variants
  const backgroundVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 1,
        staggerChildren: 0.2,
      },
    },
  };

  const shapeVariants = {
    hidden: { opacity: 0, scale: 0 },
    visible: {
      opacity: [0.2, 0.4, 0.2],
      scale: [1, 1.3, 1],
      rotate: [0, 360],
      transition: {
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  const floatingShapeVariants = {
    hidden: { opacity: 0, y: 0 },
    visible: {
      opacity: [0.1, 0.3, 0.1],
      y: [0, -20, 0],
      rotate: [0, 180, 360],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  return (
    <div className="relative">
      {/* Animated Background Shapes */}
      <motion.div
        className="absolute inset-0 overflow-hidden"
        variants={backgroundVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Main floating circles */}
        <motion.div
          className="absolute w-64 h-64 bg-teal-300/20 rounded-full blur-3xl"
          style={{ top: "10%", left: "10%" }}
          variants={shapeVariants}
        />
        <motion.div
          className="absolute w-96 h-96 bg-teal-400/20 rounded-full blur-3xl"
          style={{ top: "30%", right: "10%" }}
          variants={shapeVariants}
        />
        <motion.div
          className="absolute w-72 h-72 bg-teal-500/20 rounded-full blur-3xl"
          style={{ bottom: "20%", left: "30%" }}
          variants={shapeVariants}
        />

        {/* Additional floating shapes */}
        <motion.div
          className="absolute w-32 h-32 bg-teal-200/20 rounded-full blur-2xl"
          style={{ top: "40%", left: "20%" }}
          variants={floatingShapeVariants}
        />
        <motion.div
          className="absolute w-40 h-40 bg-teal-300/20 rounded-full blur-2xl"
          style={{ top: "60%", right: "30%" }}
          variants={floatingShapeVariants}
        />
        <motion.div
          className="absolute w-24 h-24 bg-teal-400/20 rounded-full blur-2xl"
          style={{ top: "20%", right: "40%" }}
          variants={floatingShapeVariants}
        />

        {/* Animated gradient overlay */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-emerald-600/10"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>

      <div
        className={`relative z-10 bg-gradient-to-r from-teal-600 to-emerald-500 text-white flex justify-center w-full ${
          type === "list" ? "h-auto" : "h-auto md:h-[400px]"
        }`}
      >
        <div
          className={`w-full max-w-6xl px-4 py-5 ${
            type === "list" ? "" : "mb-16 md:mb-24"
          }`}
        >
          <div className="flex gap-4 md:gap-10 mb-6 md:mb-12 overflow-x-auto pb-2 scrollbar-hide">
            <motion.div
              className={`flex items-center gap-1 md:gap-2 cursor-pointer ${
                activeTab === "stays"
                  ? "border-b-2 border-white text-white"
                  : "text-white/80 hover:text-white"
              } transition-all duration-300`}
              onClick={() => {
                setActiveTab("stays");
                navigate("/");
              }}
              whileHover={{ scale: 1.05, rotateY: 10 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                <Bed className="w-5 h-5" />
              </motion.div>
              <button className="text-sm md:text-base whitespace-nowrap font-medium">
                Stays
              </button>
            </motion.div>

            <motion.div
              className={`flex items-center gap-1 md:gap-2 cursor-pointer ${
                activeTab === "flights"
                  ? "border-b-2 border-white text-white"
                  : "text-white/80 hover:text-white"
              } transition-all duration-300`}
              onClick={() => {
                setActiveTab("flights");
                navigate("/flight");
              }}
              whileHover={{ scale: 1.05, rotateY: 10 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                <Plane className="w-5 h-5" />
              </motion.div>
              <button className="text-sm md:text-base whitespace-nowrap font-medium">
                Flights
              </button>
            </motion.div>

            <motion.div
              className={`flex items-center gap-1 md:gap-2 cursor-pointer ${
                activeTab === "Ask AI"
                  ? "border-b-2 border-white text-white"
                  : "text-white/80 hover:text-white"
              } transition-all duration-300`}
              onClick={() => {
                setActiveTab("Ask AI");
                navigate("/wanderlust-chatbot");
              }}
              whileHover={{ scale: 1.05, rotateY: 10 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                <Feather className="w-5 h-5" />
              </motion.div>
              <button className="text-sm md:text-base whitespace-nowrap font-medium">
                Ask AI
              </button>
            </motion.div>
          </div>

          {type !== "list" && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20, rotateX: -20 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
                className="text-left mb-8"
              >
                <motion.h1
                  className="text-3xl md:text-5xl font-bold mb-4 font-serif text-white"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Discover Your Perfect Getaway
                </motion.h1>
                <motion.p
                  className="text-lg md:text-xl text-white/90 max-w-2xl"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Find exclusive deals on hotels, flights, and experiences worldwide. Your
                  journey begins with WanderLust.
                </motion.p>
              </motion.div>

              {!user ? (
                <motion.button
                  className="bg-white text-teal-600 font-medium py-2 px-6 rounded-lg hover:bg-emerald-200 transition-all duration-300 shadow-lg"
                  onClick={() => navigate("/login")}
                  whileHover={{ scale: 1.05, rotateY: 10 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  Sign in / Register
                </motion.button>
              ) : (
                <div className="relative" ref={dropdownRef}>
                  <motion.button
                    className="bg-white text-teal-600 font-medium py-2 px-6 rounded-lg hover:bg-emerald-200 transition-all duration-300 shadow-lg flex items-center gap-2"
                    onClick={toggleDropdown}
                    whileHover={{ scale: 1.05, rotateY: 10 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <User className="w-5 h-5" />
                    </motion.div>
                    <span className="truncate max-w-32">{user.username}</span>
                  </motion.button>
                  {isDropdownOpen && (
                    <motion.div
                      className="absolute top-full left-0 mt-2 w-40 bg-white text-gray-700 rounded-lg shadow-lg z-50 overflow-hidden"
                      initial={{ opacity: 0, y: -10, rotateX: -20 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <motion.button
                        className="w-full px-4 py-2 text-left hover:bg-emerald-50 text-sm"
                        onClick={handleLogin}
                        whileHover={{ x: 5, backgroundColor: "#fff7ed" }}
                      >
                        Dashboard
                      </motion.button>
                      <motion.button
                        className="w-full px-4 py-2 text-left hover:bg-emerald-50 text-sm"
                        onClick={handleLogout}
                        whileHover={{ x: 5, backgroundColor: "#fff7ed" }}
                      >
                        Logout
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              )}

              <motion.div
                className="bg-white flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-2 md:justify-between p-4 rounded-lg shadow-lg absolute left-4 right-4 md:left-auto md:right-auto bottom-[-120px] md:bottom-[-40px] w-auto md:w-full max-w-6xl z-10"
                initial={{ y: 20, opacity: 0, rotateX: -20 }}
                animate={{ y: 0, opacity: 1, rotateX: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="w-full md:w-auto">
                  <AutocompleteSearch
                    city={city}
                    onSelect={handleDestinationSelect}
                    onResultsUpdate={(results) => setAutocompleteResults(results)}
                  />
                </div>

                <div
                  className="relative w-full md:w-auto border-b-2 md:border-b-0 md:border-r-2 border-gray-100 pb-2 md:pb-0 md:pr-4"
                  ref={dateRef}
                >
                  <motion.div
                    onClick={() => setOpenDate(!openDate)}
                    className="flex items-center gap-2 cursor-pointer"
                    whileHover={{ scale: 1.02, rotateY: 5 }}
                  >
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <CalendarDays className="text-teal-600 w-5 h-5" />
                    </motion.div>
                    <span className="text-gray-600 text-sm truncate max-w-40 md:max-w-full">
                      {`${format(date[0].startDate, "MMM dd, yyyy")} — ${format(
                        date[0].endDate,
                        "MMM dd, yyyy"
                      )}`}
                    </span>
                  </motion.div>
                  {openDate && (
                    <motion.div
                      className="absolute top-full left-0 md:left-auto right-0 md:right-auto mt-2 z-50"
                      initial={{ opacity: 0, y: -10, rotateX: -20 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <DateRange
                        editableDateInputs={true}
                        onChange={handleDateChange}
                        moveRangeOnFirstSelection={false}
                        ranges={date}
                        minDate={new Date()}
                        className="shadow-lg"
                        rangeColors={["#f97316"]}
                      />
                    </motion.div>
                  )}
                </div>

                <div
                  className="relative w-full md:w-auto border-b-2 md:border-b-0 border-gray-100 pb-2 md:pb-0"
                  ref={optionsRef}
                >
                  <motion.div
                    onClick={() => setOpenOptions(!openOptions)}
                    className="flex items-center gap-2 cursor-pointer"
                    whileHover={{ scale: 1.02, rotateY: 5 }}
                  >
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                    >
                      <User className="text-teal-600 w-5 h-5" />
                    </motion.div>
                    <span className="text-gray-600 text-sm truncate max-w-40 md:max-w-full">
                      {`${options.adult} adult · ${options.children} children · ${options.room} room`}
                    </span>
                    <motion.div
                      whileHover={{ rotate: 180 }}
                      transition={{ duration: 0.5 }}
                    >
                      <ChevronDown className="text-teal-600 w-4 h-4" />
                    </motion.div>
                  </motion.div>
                  {openOptions && (
                    <motion.div
                      className="absolute top-full right-0 mt-2 w-52 bg-white text-gray-700 rounded-lg shadow-lg z-50 overflow-hidden"
                      initial={{ opacity: 0, y: -10, rotateX: -20 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {Object.keys(options).map((option) => (
                        <div
                          key={option}
                          className="flex justify-between p-3 hover:bg-orange-50 border-b border-gray-100 last:border-0"
                        >
                          <span className="capitalize text-sm">{option}</span>
                          <div className="flex items-center gap-2">
                            <motion.button
                              disabled={
                                options[option] <=
                                (option === "adult" || option === "room" ? 1 : 0)
                              }
                              className="border border-teal-600 text-emerald-500 w-6 h-6 rounded-full flex items-center justify-center disabled:cursor-not-allowed disabled:opacity-50 text-sm"
                              onClick={() => handleOption(option, "d")}
                              whileHover={{ scale: 1.1, rotate: -180 }}
                              whileTap={{ scale: 0.9 }}
                              type="button"
                            >
                              -
                            </motion.button>
                            <span className="text-sm font-medium w-4 text-center">
                              {options[option]}
                            </span>
                            <motion.button
                              className="border border-teal-600 text-emerald-500 w-6 h-6 rounded-full flex items-center justify-center text-sm"
                              onClick={() => handleOption(option, "i")}
                              whileHover={{ scale: 1.1, rotate: 180 }}
                              whileTap={{ scale: 0.9 }}
                              type="button"
                            >
                              +
                            </motion.button>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>

                <motion.button
                  className="bg-teal-500 text-white font-medium py-2 px-4 rounded-lg hover:bg-emerald-500 transition-all duration-300 w-full md:w-auto flex items-center justify-center gap-2 shadow-lg"
                  onClick={handleSearch}
                  whileHover={{ scale: 1.05, rotateY: 10 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                >
                  <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                    <Search className="w-5 h-5" />
                  </motion.div>
                  Search
                </motion.button>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
