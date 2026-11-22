import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { format } from "date-fns";
import { DateRange } from "react-date-range";
import Navbar from "../../components/common/Navbar";
import Header from "../../components/common/Header";
import SearchItem from "../../components/hotel/HotelSearchCard";
import useFetch from "../../hooks/useFetch";
import { ChevronDown } from "lucide-react";
import AutocompleteSearch from "../../components/common/autocomplete-search";

const List = () => {
  const location = useLocation();

  // States
  const [destination, setDestination] = useState(location.state?.destination || "");
  const [entityId, setEntityId] = useState(location.state?.entityId || "");
  const [date, setDate] = useState(
    location.state?.date || [
      { startDate: new Date(), endDate: new Date(), key: "selection" },
    ]
  );
  const [options, setOptions] = useState(
    location.state?.options || {
      adult: 1,
      children: 0,
      room: 1,
    }
  );
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [openDate, setOpenDate] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);

  // Memoized Dates
  const start = useMemo(() => format(date[0].startDate, "yyyy-MM-dd"), [date]);
  const end = useMemo(() => format(date[0].endDate, "yyyy-MM-dd"), [date]);

  // Fetch hotels only when user explicitly searches or changes page
  const { data, loading, error, reFetch, loadingComponent } = useFetch(
    `/api/hotels?entityId=${entityId}&checkin=${start}&checkout=${end}&page=${pageNumber}&min=${min}&max=${max}&adult=${options.adult}&children=${options.children}&room=${options.room}`
  );

  useEffect(() => {
    if (searchTrigger > 0) reFetch();
  }, [searchTrigger, pageNumber]);

  const handleSearch = useCallback(() => {
    setPageNumber(1); // Reset to page 1 on new search
    setSearchTrigger((prev) => prev + 1); // Triggers useEffect
    setShowMobileSearch(false);
  }, []);

  const handlePageChange = useCallback((direction) => {
    setPageNumber((prev) => {
      if (direction === "next") return prev + 1;
      if (direction === "prev" && prev > 1) return prev - 1;
      return prev;
    });
  }, []);

  const handleLocationSelect = useCallback((selectedLocation) => {
    setDestination(selectedLocation.name);
    setEntityId(selectedLocation.entityId);
  }, []);

  const getHotelData = () => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data?.data?.results?.hotelCards) return data.data.results.hotelCards;
    for (const key in data) if (Array.isArray(data[key])) return data[key];
    return [];
  };

  const hotels = getHotelData();

  return (
    <div>
      <Navbar />
      <Header type="list" />

      {/* Mobile Search */}
      <div className="md:hidden bg-teal-500 p-4">
        <div className="relative mb-3">
          <AutocompleteSearch onSelect={handleLocationSelect} />
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          {["startDate", "endDate"].map((field, i) => (
            <div
              key={field}
              className="bg-white rounded-md border border-gray-300 p-2"
              onClick={() => setOpenDate(!openDate)}
            >
              <div className="text-xs text-gray-500">
                {field === "startDate" ? "Check-in date" : "Check-out date"}
              </div>
              <div className="font-medium text-sm">
                {format(date[0][field], "EEE, MMM d, yyyy")}
              </div>
            </div>
          ))}
        </div>
        {openDate && (
          <div className="absolute z-10 bg-white shadow-lg rounded-md p-2">
            <DateRange
              onChange={(item) => setDate([item.selection])}
              minDate={new Date()}
              ranges={date}
            />
            <button
              onClick={() => setOpenDate(false)}
              className="w-full p-2 bg-blue-600 text-white rounded-md mt-2"
            >
              Done
            </button>
          </div>
        )}
        <div className="grid grid-cols-3 gap-3 mb-3">
          {["adult", "children", "room"].map((key) => (
            <div key={key} className="bg-white rounded-md border border-gray-300 p-2">
              <div className="text-xs text-gray-500 capitalize">{key}</div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm">{options[key]}</span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={handleSearch}
          className="w-full p-3 bg-teal-600 text-white font-medium rounded-md text-center"
        >
          Search
        </button>
      </div>

      {/* Main Content */}
      <div className="flex justify-center mt-5">
        <div className="w-full max-w-[1024px] flex flex-col md:flex-row gap-5 px-4">
          {/* Desktop Sidebar Search */}
          <div className="hidden md:block bg-teal-300 p-3 rounded-lg md:flex-1 md:h-max">
            <h1 className="text-xl text-[#555] mb-2.5 font-medium">Search</h1>
            <div className="mb-2.5">
              <label className="text-xs">Destination</label>
              <AutocompleteSearch onSelect={handleLocationSelect} />
            </div>
            <div className="mb-2.5">
              <label className="text-xs">Check-in Date</label>
              <span
                onClick={() => setOpenDate(!openDate)}
                className="block h-[30px] p-1.5 bg-white cursor-pointer text-sm"
              >
                {`${format(date[0].startDate, "MM/dd/yyyy")} to ${format(
                  date[0].endDate,
                  "MM/dd/yyyy"
                )}`}
              </span>
              {openDate && (
                <DateRange
                  onChange={(item) => setDate([item.selection])}
                  minDate={new Date()}
                  ranges={date}
                  className="z-10"
                />
              )}
            </div>

            {/* Options */}
            <div className="p-2.5 bg-white rounded-md">
              {[
                { label: "Min price", value: min, setter: setMin },
                { label: "Max price", value: max, setter: setMax },
              ].map(({ label, value, setter }, i) => (
                <div key={i} className="flex justify-between mb-2.5 text-xs text-[#555]">
                  <span>{label}</span>
                  <input
                    type="number"
                    className="w-[50px] p-1 text-xs"
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                  />
                </div>
              ))}
              {["adult", "children", "room"].map((key) => (
                <div
                  key={key}
                  className="flex justify-between mb-2.5 text-xs text-[#555]"
                >
                  <span className="capitalize">{key}</span>
                  <input
                    type="number"
                    min={key === "children" ? 0 : 1}
                    className="w-[50px] p-1 text-xs"
                    value={options[key]}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        [key]: parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              ))}
            </div>
            <button
              onClick={handleSearch}
              className="p-2.5 bg-teal-700 text-white w-full font-medium cursor-pointer text-sm"
            >
              Search
            </button>
          </div>

          {/* Results */}
          <div className="md:flex-[3]">
            {!entityId ? (
              <p className="text-center py-8 text-gray-600">
                Please select a destination to search for hotels
              </p>
            ) : loading ? (
              loadingComponent || <p className="text-center py-4">Loading hotels...</p>
            ) : error ? (
              <p className="text-red-500 py-4">Error: {error}</p>
            ) : hotels.length === 0 ? (
              <p className="text-sm md:text-base py-4">
                No hotels found for this location
              </p>
            ) : (
              <div>
                {hotels.map((item, index) => (
                  <SearchItem
                    item={item}
                    dateCount={Math.ceil(
                      (date[0].endDate - date[0].startDate) / (1000 * 3600 * 24)
                    )}
                    key={item.id || index}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex justify-center my-5 gap-3">
        <button
          onClick={() => handlePageChange("prev")}
          disabled={pageNumber <= 1}
          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-sm self-center">Page {pageNumber}</span>
        <button
          onClick={() => handlePageChange("next")}
          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default List;
