import { useState, useEffect, useRef } from "react";
import { MapPin, Loader2 } from "lucide-react";
import debounce from "lodash/debounce"; // Adjust the import path as necessary
import useFetch from "../../hooks/useFetch";
const FlightAutocompleteSearch = ({
  onSelect,
  onResultsUpdate,
  placeholder,
  initialValue = "",
}) => {
  const [query, setQuery] = useState(initialValue);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [initialFetched, setInitialFetched] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const suggestionsRef = useRef(null);
  const inputRef = useRef(null);

  // Use the custom hook for fetching data
  const { data, loading, error, reFetch } = useFetch(
    debouncedQuery.length >= 2
      ? `/api/flights/autocomplete?query=${encodeURIComponent(debouncedQuery)}`
      : null
  );
  console.log("this is autocomplete data: ", data);

  // Create a debounced function to update the query
  const debouncedSetQuery = useRef(
    debounce((value) => {
      setDebouncedQuery(value);
    }, 500)
  ).current;

  // Update suggestions when data changes
  useEffect(() => {
    if (data && data.data) {
      setSuggestions(data.data);
      if (typeof onResultsUpdate === "function") {
        onResultsUpdate(data.data);
      }
      if (data.data.length > 0) {
        setShowSuggestions(true);
      }
    }
  }, [data, onResultsUpdate]);

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.presentation.title);
    onSelect({
      name: suggestion.presentation.title,
      entityId: suggestion.navigation.entityId,
      entityType: suggestion.navigation.entityType,
      skyId: suggestion.presentation.skyId,
    });
    setShowSuggestions(false);
  };

  // Effect for initial value
  useEffect(() => {
    if (initialValue && !initialFetched) {
      setQuery(initialValue);
      debouncedSetQuery(initialValue);
      setInitialFetched(true);
    }
  }, [initialValue, initialFetched, debouncedSetQuery]);

  // Handle input changes with debouncing
  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSetQuery(value);

    if (value.length < 2) {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  // Handle clicks outside the suggestions dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      debouncedSetQuery.cancel();
    };
  }, [debouncedSetQuery]);

  const handleFocus = () => {
    if (query.length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  // Handle errors
  useEffect(() => {
    if (error) {
      console.error("Error fetching flight suggestions:", error);
    }
  }, [error]);

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 w-full border-b-2 md:border-b-0 md:border-r-2 border-gray-100 pb-2 md:pb-0 md:pr-4">
        <MapPin className="text-teal-700 w-5 h-5 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={placeholder || "City or Airport"}
          className="border-none outline-none p-1 text-gray-700 rounded w-full md:w-40 lg:w-64 text-sm"
        />
        {loading && <Loader2 className="w-4 h-4 text-teal-700 animate-spin" />}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 top-full left-0 mt-1 w-full max-h-60 overflow-y-auto bg-white rounded-lg shadow-lg"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion.presentation.id || index}
              className="px-3 py-2 hover:bg-gray-50 cursor-pointer flex flex-col border-b border-gray-100 last:border-0"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium text-gray-800">
                    {suggestion.presentation.title}
                  </div>
                  <div className="text-xs text-gray-500">
                    {suggestion.presentation.subtitle}
                  </div>
                </div>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {suggestion.navigation.entityType}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showSuggestions &&
        suggestions.length === 0 &&
        !loading &&
        debouncedQuery.length >= 2 && (
          <div
            ref={suggestionsRef}
            className="absolute z-50 top-full left-0 mt-1 w-full bg-white rounded-lg shadow-lg"
          >
            <div className="px-3 py-2 text-gray-500">No results found</div>
          </div>
        )}
    </div>
  );
};

export default FlightAutocompleteSearch;
