import { FaChevronDown } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import useFetch from "../../hooks/useFetch";
import Navbar from "../../components/common/Navbar";

const FlightDetail = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [traveller, setTraveller] = useState(location.state?.traveller || 1);
  const [cabinClass, setCabinClass] = useState(location.state?.cabinClass || "Economy");
  const [tripType, setTripType] = useState(location.state?.tripType || "one-way");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const [isFilteredByPrice, setIsFilteredByPrice] = useState(false);
  const [isFilteredByStars, setIsFilteredByStars] = useState(false);

  const id = location.pathname.split("/")[3];
  const { data, loading, error } = useFetch(
    `/api/flights/get/flightDetail/${id}?token=${location?.state?.token}`
  );

  const flight = data?.data?.itinerary || {};
  const leg = flight?.legs?.[0] || {};
  const departure = leg?.departure;
  const arrival = leg?.arrival;

  const formatTime = ({ hour, minute }) =>
    `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;

  const durationText = leg?.durationMinutes
    ? `${Math.floor(leg.durationMinutes / 60)}h ${leg.durationMinutes % 60}m`
    : "N/A";

  const outboundDate =
    departure && departure.year && departure.month && departure.day
      ? new Date(departure.year, departure.month - 1, departure.day).toDateString()
      : "Unknown Date";

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  const handleClick = (item) => {
    if (user) {
      window.open(item?.pricingItems?.[0]?.uri);
    } else {
      navigate("/login", { state: { from: location } });
    }
  };

  const toggleFilterByPrice = () => {
    if (isFilteredByPrice) {
      setFilteredOptions([]);
      setIsFilteredByPrice(false);
    } else {
      if (flight?.pricingOptions?.length) {
        const sortedOptions = [...flight.pricingOptions]
          .sort((a, b) => a.price.amount - b.price.amount)
          .slice(0, 5);
        setFilteredOptions(sortedOptions);
        setIsFilteredByPrice(true);
        setIsFilteredByStars(false);
      }
    }
  };

  const toggleFilterByStars = () => {
    if (isFilteredByStars) {
      setFilteredOptions([]);
      setIsFilteredByStars(false);
    } else {
      if (flight?.pricingOptions?.length) {
        const sortedOptions = [...flight.pricingOptions]
          .sort(
            (a, b) =>
              (b.pricingItems?.[0]?.agent?.rating?.value || 0) -
              (a.pricingItems?.[0]?.agent?.rating?.value || 0)
          )
          .slice(0, 5);
        setFilteredOptions(sortedOptions);
        setIsFilteredByStars(true);
        setIsFilteredByPrice(false);
      }
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <header className="bg-blue-900 text-white p-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">
            {leg?.destination?.airport?.name || "Unknown Destination"}
          </h1>
          <p className="text-sm mt-1">
            {traveller} traveller • {tripType} • {cabinClass} class
          </p>
        </div>
        <button
          className="rounded-lg h-14 px-8 font-light text-sm bg-gray-200 text-blue-900 hover:bg-gray-300"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </header>

      <main className="flex flex-grow">
        <section className="w-3/5 p-6">
          <h2 className="text-lg font-semibold mb-4">Book your ticket</h2>

          <div className="mb-6">
            <button
              className="bg-gray-200 text-sm font-light px-4 py-2 rounded-lg hover:bg-gray-300 flex items-center justify-between w-full"
              onClick={toggleDropdown}
            >
              <span>Read before booking</span>
              <FaChevronDown
                className={`transform transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {dropdownOpen && (
              <div className="mt-2 bg-white p-4 shadow-xl rounded-lg border-t-4 border-blue-500 w-full">
                <span className="text-base">
                  Prices shown always include an estimate of all mandatory taxes and
                  charges, but remember to
                  <em className="font-bold mx-1">
                    check ALL ticket details, final prices and terms and conditions
                  </em>
                  on the booking website before you book.
                </span>
                <ul className="mt-4 list-inside list-disc space-y-2">
                  <li>
                    <p className="font-bold inline">Check for extra fees</p>
                    <span className="block ml-4">
                      Some airlines / travel agencies charge extra for baggage, insurance
                      or use of credit cards and include a service fee.
                    </span>
                  </li>
                  <li>
                    <p className="font-bold inline">
                      Check T&Cs for travellers aged 12-16
                    </p>
                    <span className="block ml-4">
                      Restrictions may apply to young passengers travelling alone.
                    </span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="mb-4 flex gap-4">
            <button
              onClick={toggleFilterByPrice}
              className={`px-4 py-2 rounded-lg hover:bg-blue-700 ${
                isFilteredByPrice ? "bg-blue-800 text-white" : "bg-blue-600 text-white"
              }`}
            >
              Filter by Price
            </button>
            <button
              onClick={toggleFilterByStars}
              className={`px-4 py-2 rounded-lg hover:bg-green-700 ${
                isFilteredByStars ? "bg-green-800 text-white" : "bg-green-600 text-white"
              }`}
            >
              Filter by Stars
            </button>
          </div>

          <ul>
            {(filteredOptions.length > 0
              ? filteredOptions
              : flight?.pricingOptions || []
            ).map((item, index) => {
              const agent = item.pricingItems?.[0]?.agent;
              return (
                <li
                  key={index}
                  className="flex justify-between items-center p-4 bg-white shadow-md rounded-lg mb-4"
                >
                  <div>
                    <p className="text-lg font-medium">
                      {agent?.name || "Unknown Agent"}
                      {agent?.rating?.count && (
                        <span className="ml-2 inline-block bg-green-500 text-white text-xs rounded-full px-2 py-1">
                          {agent.rating.count}
                        </span>
                      )}
                    </p>
                    {agent?.rating?.value && (
                      <p className="text-sm text-gray-600">⭐ {agent.rating.value}</p>
                    )}
                  </div>
                  <p className="font-semibold">
                    ${(+item?.price?.amount / 100).toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleClick(item)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Select
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="w-2/5 p-6 bg-gray-100">
          <h2 className="text-lg font-semibold mb-4">Flight details</h2>
          <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-sm text-gray-500">Outbound {outboundDate}</h3>
            <div className="mt-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="text-xs font-medium text-pink-600">
                  {departure ? formatTime(departure) : "--:--"}
                </div>
                <div className="flex-grow border-t border-gray-300"></div>
                <div className="text-xs font-medium text-pink-600">
                  {arrival ? formatTime(arrival) : "--:--"}
                </div>
              </div>
              <p className="text-sm text-gray-600">Journey duration: {durationText}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default FlightDetail;
