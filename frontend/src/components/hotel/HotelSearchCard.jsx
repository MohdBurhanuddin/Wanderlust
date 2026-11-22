import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Check, X } from "lucide-react";
import { useState } from "react";
import BookmarkButton from "../common/Bookmark";

const SearchItem = ({ item }) => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const HandleSearch = () => {
    navigate(`/hotel/${item.id}?name=${item.name}`, { state: { item } });
  };

  return (
    <motion.div
      className="border border-gray-200 rounded-lg overflow-hidden mb-6 bg-white shadow-sm hover:shadow-md transition-all"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -4 }}
    >
      {/* Card Content */}
      <div className="flex flex-col sm:flex-row">
        {/* Image Section */}
        <div className="sm:w-64 h-48 relative overflow-hidden">
          <motion.img
            src={item?.images?.[0] || "/placeholder.svg"}
            alt={item?.name || "Hotel Image"}
            className="w-full h-full object-cover"
            animate={{ scale: isHovered ? 1.05 : 1 }}
            transition={{ duration: 0.5 }}
          />

          {/* Deal Tag */}
          {item?.lowestPrice?.rawPrice < 100 && (
            <motion.div
              className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              Deal
            </motion.div>
          )}

          {/* Bookmark (conditionally rendered) */}
          {item?.id && <BookmarkButton item={item} />}
        </div>

        {/* Details Section */}
        <div className="flex-1 p-4">
          {/* Title and Location */}
          <div className="mb-3">
            <motion.h1
              className="text-lg font-bold text-blue-700"
              whileHover={{ x: 3 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {item?.name || "Unknown Hotel Name"}
            </motion.h1>
            <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
              <motion.span>{item?.distance || "Unknown Location"}</motion.span>
              <motion.div className="h-1 w-1 bg-gray-400 rounded-full" />
              <motion.span className="text-blue-600 underline cursor-pointer">
                Show on map
              </motion.span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
              Top Location
            </span>
            <span
              className={`inline-block text-xs font-medium px-3 py-1 rounded-full ${
                item?.food ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              {item?.food ? (
                <span className="flex items-center gap-1">
                  <Check size={12} /> Breakfast Available
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <X size={12} /> No Breakfast
                </span>
              )}
            </span>
          </div>

          {/* Room Details */}
          <div className="text-sm font-medium mb-2">
            Studio Apartment with Air conditioning
          </div>
          <div className="text-xs text-gray-500 mb-3">
            Entire studio • 1 bathroom • 21m² • 1 full bed
          </div>

          {/* Perks */}
          <div className="flex flex-col gap-1 text-xs text-green-600 mb-4">
            <div className="flex items-center gap-1">
              <Check size={14} /> Free cancellation
            </div>
            <div className="flex items-center gap-1">
              <Check size={14} /> No prepayment needed
            </div>
          </div>

          {/* Rating and Price */}
          <div className="hidden sm:flex justify-between items-end">
            {/* Rating */}
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {item?.reviewsSummary?.scoreDesc || "No Rating"}
                </span>
                <span className="bg-blue-700 text-white text-sm font-bold px-2 py-1 rounded">
                  {item?.reviewsSummary?.score || "N/A"} / 5
                </span>
              </div>
              <div className="flex mt-1">
                {[...Array(Math.floor(item?.reviewsSummary?.score || 0))].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
                {[...Array(5 - Math.floor(item?.reviewsSummary?.score || 0))].map(
                  (_, i) => (
                    <Star key={i} className="w-4 h-4 text-gray-300" />
                  )
                )}
              </div>
            </div>

            {/* Price */}
            <div className="flex flex-col items-end">
              <div className="text-xl font-bold">
                {item?.lowestPrice?.rawPrice
                  ? `$${item.lowestPrice.rawPrice}`
                  : "Price Unavailable"}
              </div>
              <div className="text-xs text-gray-500 mb-2">Includes taxes and fees</div>
              <motion.button
                onClick={HandleSearch}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                See availability
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Version Price and Rating */}
      <div className="sm:hidden p-4 pt-0 flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {item?.reviewsSummary?.scoreDesc || "No Rating"}
              </span>
              <span className="bg-blue-700 text-white text-sm font-bold px-2 py-1 rounded">
                {item?.reviewsSummary?.score || "N/A"} / 5
              </span>
            </div>
            <div className="flex mt-1">
              {[...Array(Math.floor(item?.reviewsSummary?.score || 0))].map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              ))}
              {[...Array(5 - Math.floor(item?.reviewsSummary?.score || 0))].map(
                (_, i) => (
                  <Star key={i} className="w-3 h-3 text-gray-300" />
                )
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold">
              {item?.lowestPrice?.rawPrice
                ? `$${item.lowestPrice.rawPrice}`
                : "Price Unavailable"}
            </div>
            <div className="text-xs text-gray-500">Includes taxes and fees</div>
          </div>
        </div>
        <motion.button
          onClick={HandleSearch}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          See availability
        </motion.button>
      </div>
    </motion.div>
  );
};

export default SearchItem;
