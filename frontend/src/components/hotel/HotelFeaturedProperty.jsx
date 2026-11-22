import { useNavigate } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { motion } from "framer-motion";
import { useState } from "react";
import { Star } from "lucide-react";

const FeaturedProperties = ({ city }) => {
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(`/api/hotels/featured?entityId=${city}`);

  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Navigate to hotel details
  const handleClick = (hotel) => {
    navigate(`/hotel/${hotel?.id}`);
  };

  // Animation container and item variants for framer-motion
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  // Handle the loading, error, and hotel display
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((item) => (
          <motion.div
            key={item}
            className="rounded-lg overflow-hidden shadow-md bg-gray-100 h-80"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              repeatType: "reverse",
            }}
          />
        ))}
      </div>
    );
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mt-10">
      <motion.h2
        className="text-2xl font-bold mb-6 text-indigo-600"
        initial={{ opacity: 0, y: -20, rotateX: -20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.5 }}
      >
        Featured Properties
      </motion.h2>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {data?.map((hotel, index) => (
          <motion.div
            key={index}
            className="cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg bg-white"
            onClick={() => handleClick(hotel)}
            variants={item}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            whileHover={{ y: -5, rotateY: 10 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="relative overflow-hidden">
              <motion.img
                src={hotel?.images?.[0] || "/placeholder.svg"}
                alt={hotel?.name}
                className="w-full h-48 object-cover"
                animate={{
                  scale: hoveredIndex === index ? 1.05 : 1,
                }}
                transition={{ duration: 0.7 }}
              />

              {hotel?.lowestPrice?.rawPrice && (
                <motion.div
                  className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded"
                  initial={{ opacity: 0, scale: 0.8, rotate: -45 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  Deal
                </motion.div>
              )}
            </div>

            <div className="p-4">
              <motion.h3
                className="text-lg font-semibold text-gray-900 line-clamp-1"
                whileHover={{ scale: 1.02, x: 5 }}
              >
                {hotel?.name}
              </motion.h3>
              <p className="text-sm text-gray-600 mb-1">{hotel?.city}</p>
              <motion.p
                className="text-orange-600 font-medium mb-2"
                whileHover={{ scale: 1.05, x: 5 }}
              >
                Starting from ${hotel?.lowestPrice?.rawPrice}
              </motion.p>

              {hotel?.reviewsSummary?.score && (
                <motion.div
                  className="flex items-center gap-2"
                  whileHover={{ scale: 1.05, rotateY: 10 }}
                >
                  <div className="flex">
                    {[...Array(Math.floor(hotel?.reviewsSummary.score))].map((_, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.2, rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      >
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      </motion.div>
                    ))}
                    {[...Array(5 - Math.floor(hotel?.reviewsSummary.score))].map(
                      (_, i) => (
                        <Star key={i} className="w-4 h-4 text-gray-300" />
                      )
                    )}
                  </div>
                  <span className="text-sm text-gray-600">
                    {hotel?.reviewsSummary?.scoreDesc || "No reviews"}
                  </span>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default FeaturedProperties;
