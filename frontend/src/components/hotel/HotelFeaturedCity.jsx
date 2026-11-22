import { useNavigate } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { motion } from "framer-motion";
import { useState } from "react";

const Featured = () => {
  const navigate = useNavigate();
  const { data, loading } = useFetch(
    "/api/hotels/countByCity?cities=New York,London,Berlin"
  );

  const [hoveredIndex, setHoveredIndex] = useState(null);

  const handleClick = (city) => {
    navigate("/hotel/list", {
      state: {
        destination: city,
        date: [],
        options: { adult: 1, children: 0, room: 1 },
      },
    });
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const cities = [
    {
      city: "New York",
      img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&h=400&q=80",
      count: data?.[0] || 0,
      description: "Experience the vibrant culture and iconic skyline",
    },
    {
      city: "London",
      img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&h=400&q=80",
      count: data?.[1] || 0,
      description: "Discover history, art, and royal heritage",
    },
    {
      city: "Berlin",
      img: "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=600&h=400&q=80",
      count: data?.[2] || 0,
      description: "Explore vibrant neighborhoods and rich history",
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mt-10">
      <div className="bg-white flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-lg shadow-md mb-8">
        <div className="text-lg font-semibold text-gray-800">
          Discover top destinations and find your perfect stay
        </div>
        <button
          className="bg-teal-500 text-white font-medium py-2 px-4 rounded-lg hover:bg-emerald-500 transition-all duration-300 w-full md:w-auto flex items-center justify-center gap-2 shadow-lg"
          onClick={() => navigate("/hotelPreferences")}
        >
          Explore Hotel Packages
        </button>
      </div>

      {/* Heading */}
      <motion.h2
        className="text-2xl font-bold mb-6 text-gray-600"
        initial={{ opacity: 0, y: -20, rotateX: -20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.5 }}
      >
        Featured Cities
      </motion.h2>

      {/* Cities Grid */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {cities.map((item, index) => (
          <motion.div
            key={index}
            className="relative cursor-pointer overflow-hidden rounded-lg shadow-md group"
            onClick={() => handleClick(item.city)}
            variants={item}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            whileHover={{ y: -5, rotateY: 10 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent z-10"
              initial={{ opacity: 0.5 }}
              animate={{ opacity: hoveredIndex === index ? 0.7 : 0.5 }}
              transition={{ duration: 0.3 }}
            />

            <motion.img
              src={item.img}
              alt={item.city}
              className="w-full h-64 object-cover transition-transform duration-700"
              animate={{
                scale: hoveredIndex === index ? 1.05 : 1,
              }}
              transition={{ duration: 0.7 }}
            />

            <motion.div
              className="absolute bottom-0 left-0 text-white p-4 w-full z-20"
              initial={{ y: 0 }}
              animate={{ y: hoveredIndex === index ? -5 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.h3
                className="text-xl font-bold mb-1"
                whileHover={{ scale: 1.05, x: 5 }}
              >
                {item.city}
              </motion.h3>
              <motion.p
                className="text-sm mb-1 opacity-90"
                whileHover={{ scale: 1.02, x: 5 }}
              >
                {item.description}
              </motion.p>
              <motion.p
                className="text-sm font-medium"
                whileHover={{ scale: 1.05, x: 5 }}
              >
                {loading ? (
                  <motion.span
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      repeat: Infinity,
                      duration: 1,
                      repeatType: "reverse",
                    }}
                  >
                    Loading...
                  </motion.span>
                ) : (
                  `${item.count} properties`
                )}
              </motion.p>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Featured;
