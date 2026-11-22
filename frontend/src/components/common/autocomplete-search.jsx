// // export default AutocompleteSearch;
import { useState, useEffect, useRef } from "react";
import { MapPin, Loader2 } from "lucide-react";
import useFetch from "../../hooks/useFetch";
import debounce from "lodash/debounce";

const AutocompleteSearch = ({ onSelect, onResultsUpdate, city }) => {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [initialFetched, setInitialFetched] = useState(false);
  const suggestionsRef = useRef(null);
  const inputRef = useRef(null);

  // Create a debounced function to update the query
  const debouncedSetQuery = useRef(
    debounce((value) => {
      setDebouncedQuery(value);
    }, 500)
  ).current;

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.entityName);
    onSelect({
      name: suggestion.entityName,
      entityId: suggestion.entityId,
      hierarchy: suggestion.hierarchy,
    });
    setShowSuggestions(false);
  };

  // API call using debounced query
  const {
    data: suggestionsData,
    loading,
    error,
    reFetch,
  } = useFetch(
    debouncedQuery.length > 2
      ? `/api/hotels/autocomplete?query=${encodeURIComponent(debouncedQuery)}`
      : null
  );

  const suggestions = suggestionsData?.data || [];

  // Update suggestions in parent component
  useEffect(() => {
    if (suggestions.length > 0 && typeof onResultsUpdate === "function") {
      onResultsUpdate(suggestions);
    }
  }, [suggestions, onResultsUpdate]);

  // Only auto-fetch once based on city without changing the input
  useEffect(() => {
    if (city && !initialFetched) {
      debouncedSetQuery(city);
      setInitialFetched(true); // ensure it happens only once
    }
  }, [city, initialFetched, debouncedSetQuery]);

  // Handle input changes with debouncing
  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSetQuery(value);

    if (value.length > 2) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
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
    if (query.length > 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const getLocationType = (suggestion) => {
    if (suggestion.class) {
      return suggestion.class;
    }
    return suggestion.entityType && typeof suggestion.entityType === "string"
      ? suggestion.entityType.charAt(0).toUpperCase() + suggestion.entityType.slice(1)
      : "Location";
  };

  const getRegion = (hierarchy) => {
    if (!hierarchy || typeof hierarchy !== "string") return "";
    const parts = hierarchy.split("|");
    return parts.length > 1 ? parts[parts.length - 1] : "";
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 w-full border-b-2 md:border-b-0 md:border-r-2 border-gray-100 pb-2 md:pb-0 md:pr-4">
        <MapPin className="text-teal-600 w-5 h-5 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder="Where are you going?" // Always static
          className="border-none outline-none p-1 text-gray-700 rounded w-full md:w-40 lg:w-64 text-sm"
        />
        {loading && <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 top-full left-0 mt-1 w-full max-h-60 overflow-y-auto bg-white rounded-lg shadow-lg"
        >
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion.entityId || index}
              className="px-3 py-2 hover:bg-gray-50 cursor-pointer flex flex-col border-b border-gray-100 last:border-0"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium text-gray-800">{suggestion.entityName}</div>
                  <div className="text-xs text-gray-500">
                    {getRegion(suggestion.hierarchy)}
                  </div>
                </div>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {getLocationType(suggestion)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AutocompleteSearch;
