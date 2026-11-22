import { useState, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot } from "@fortawesome/free-solid-svg-icons";
import Navbar from "../../components/common/Navbar";
import Header from "../../components/common/Header";
import MailList from "../../components/home/MailList";
import Footer from "../../components/common/Footer";
import useFetch from "../../hooks/useFetch";
import { AuthContext } from "../../context/AuthContext";
import { motion } from "framer-motion";
import { AnimatedButton } from "../../components/ui/animated-button";
import { AnimatedContainer } from "../../components/ui/animated-container";
import { useAnimationPreset } from "../../hooks/use-animation-preset";

const Hotel = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2];
  const dateCount = location.state?.dateCount || 1;
  const nightPrice = location.state?.nightPrice || 1;
  const [item, setItem] = useState(location?.state?.item ?? undefined);
  const [slideNumber, setSlideNumber] = useState(0);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const { data, loading, error, loadingComponent } = useFetch(`/api/hotels/find/${id}`);
  console.log("this is specific hotel dAta: ", data);
  const photos = data?.data?.gallery?.images
    ? [
        { src: data?.data?.gallery?.images[0]?.gallery || "" },
        { src: data?.data?.gallery?.images[1]?.gallery || "" },
        { src: data?.data?.gallery?.images[2]?.gallery || "" },
        { src: data?.data?.gallery?.images[4]?.gallery || "" },
        { src: data?.data?.gallery?.images[5]?.gallery || "" },
        { src: data?.data?.gallery?.images[6]?.gallery || "" },
      ]
    : Array(6).fill({ src: "" });

  const handleOpen = (i) => {
    setSlideNumber(i);
    setOpen(true);
  };

  const handleMove = (direction) => {
    let newSlideNumber;

    if (direction === "l") {
      newSlideNumber = slideNumber === 0 ? 5 : slideNumber - 1;
    } else {
      newSlideNumber = slideNumber === 5 ? 0 : slideNumber + 1;
    }

    setSlideNumber(newSlideNumber);
  };

  const handleClickBook = async (e) => {
    if (user) {
      //   e.preventDefault();
      //   try {
      //     const response = await axios.post(
      //       "http://localhost:8800/api/user/addReservation",
      //       {
      //         username,
      //         email,
      //         password,
      //         role: "user", // Default role is now hardcoded
      //       }
      //     );
      //     setMessage("Signup Successful! Redirecting...");
      //     setTimeout(() => {
      //       navigate("/login"); // Redirect after 2 sec
      //     }, 2000);
      //   } catch (err) {
      //     setMessage("Signup failed. Please try again.");
      //   }
      //
    } else {
      navigate("/login");
    }
  };

  const handleClickProfile = () => {
    if (user) {
    } else {
      navigate("/login");
    }
  };

  // Using the container animation preset directly
  const pageAnimation = useAnimationPreset("container", "fadeIn");

  return (
    <motion.div className="bg-gray-50" {...pageAnimation}>
      <Navbar />
      <Header type="list" />
      {loading || !data ? (
        loadingComponent
      ) : error ? (
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="text-red-500 text-xl">
            Error loading hotel data. Please try again.
          </div>
        </div>
      ) : (
        // Wrap the entire content section in this conditional
        <div className="flex flex-col items-center py-6">
          <AnimatedContainer className="w-full max-w-[1024px] px-4" variant="slideUp">
            {/* Hotel Header */}
            <div className="relative mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                  {data?.data?.general?.name || "Hotel Details"}
                </h1>

                <AnimatedButton
                  onClick={handleClickProfile}
                  className="md:absolute md:top-0 md:right-0 bg-teal-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded transition-colors"
                  variant="default"
                >
                  Discover the perfect hotel
                </AnimatedButton>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <FontAwesomeIcon icon={faLocationDot} className="text-teal-600" />
                <span>
                  {data?.data?.location?.address || "Location information unavailable"}
                </span>
              </div>

              <div className="text-teal-600 font-medium text-sm mb-2">
                Excellent location – {data?.data?.distance || ""}
              </div>
            </div>

            {/* Image Gallery */}
            <AnimatedContainer className="mb-8" variant="fadeIn" delay={0.2}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {photos.map((photo, i) =>
                  photo?.src ? (
                    <div
                      key={i}
                      className={`relative overflow-hidden rounded-md ${
                        i === 0 ? "col-span-2 row-span-2 md:col-span-2 md:row-span-2" : ""
                      }`}
                    >
                      <img
                        onClick={() => handleOpen(i)}
                        src={photo.src || "/placeholder.svg"}
                        alt={`Hotel Image ${i + 1}`}
                        className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                        style={{ height: i === 0 ? "300px" : "150px" }}
                      />
                    </div>
                  ) : null
                )}
              </div>

              <button className="mt-2 text-teal-600 hover:text-emerald  -800 font-medium text-sm">
                See all photos
              </button>
            </AnimatedContainer>

            {/* Hotel Details */}
            <div className="flex flex-col md:flex-row gap-6 mb-8">
              {/* Description */}
              <AnimatedContainer className="md:w-2/3" variant="slideLeft" delay={0.3}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  Stay in the heart of City
                </h2>

                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                  <p className="text-gray-700 leading-relaxed">
                    {data.data?.goodToKnow?.description?.content ||
                      "This property has an excellent location score and provides comfortable accommodations for your stay."}
                  </p>
                </div>

                {/* Amenities */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    Most popular facilities
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {data?.data?.amenities?.content?.[0]?.description
                      ? data.data.amenities.content[0].description
                          .split(",")
                          .slice(0, 8)
                          .map((item, index) => (
                            <span
                              key={index}
                              className="px-3 py-1.5 rounded-md bg-blue-50 text-teal-700 text-sm"
                            >
                              {item.trim()}
                            </span>
                          ))
                      : Array(4)
                          .fill(0)
                          .map((_, index) => (
                            <span
                              key={index}
                              className="px-3 py-1.5 rounded-md bg-gray-100 text-gray-400 text-sm"
                            >
                              Loading...
                            </span>
                          ))}
                  </div>

                  <button className="text-teal-600 hover:text-emerald-800 font-medium text-sm">
                    Show all facilities
                  </button>
                </div>
              </AnimatedContainer>

              {/* Booking Box */}
              <AnimatedContainer className="md:w-1/3" variant="slideRight" delay={0.3}>
                <div className="bg-blue-50 border border-blue-100 rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    Perfect for a {dateCount}-night stay!
                  </h3>

                  <p className="text-sm text-gray-600 mb-4">
                    Located in the heart of the city, this property has an excellent
                    location score of {data.data?.reviews?.rating || "8.5"}
                  </p>

                  <div className="flex items-baseline mb-4">
                    <span className="text-2xl font-bold text-gray-800">
                      ${nightPrice * dateCount}
                    </span>
                    <span className="text-sm text-gray-500 ml-2">
                      ({dateCount} nights)
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mb-4">Includes taxes and fees</p>

                  <AnimatedButton
                    onClick={handleClickBook}
                    className="w-full bg-teal-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded transition-colors"
                    variant="subtle"
                  >
                    Book Now!
                  </AnimatedButton>

                  <p className="text-xs text-center text-gray-500 mt-2">
                    You'll be charged after your stay
                  </p>
                </div>
              </AnimatedContainer>
            </div>

            {/* Facilities Table */}
            <AnimatedContainer
              className="bg-white rounded-lg shadow-sm p-6 mb-8"
              variant="slideUp"
              delay={0.4}
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Property facilities
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                  <thead className="text-xs text-white uppercase bg-teal-600">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Facilities
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.data?.amenities?.contentV2 ? (
                      data.data.amenities.contentV2.map((contentItem, index) => (
                        <tr
                          key={index}
                          className="bg-white border-b border-gray-100 hover:bg-blue-50 transition-colors"
                        >
                          <th
                            scope="row"
                            className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap"
                          >
                            {contentItem.id || "N/A"}
                          </th>
                          <td className="px-4 py-3">
                            {contentItem?.items?.length > 0 ? (
                              contentItem.items
                                .map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-block px-2 py-1 mx-1 mb-1 text-teal-600"
                                  >
                                    {item.id}
                                  </span>
                                ))
                                .reduce((prev, curr) => [prev, ", ", curr])
                            ) : (
                              <span className="text-gray-500 italic">
                                No details available
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr className="bg-white border-b border-gray-100">
                        <td colSpan={2} className="px-4 py-3 text-center text-gray-500">
                          Loading facilities...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </AnimatedContainer>
          </AnimatedContainer>
        </div>
      )}
      <MailList />
      <Footer />
    </motion.div>
  );
};

export default Hotel;
