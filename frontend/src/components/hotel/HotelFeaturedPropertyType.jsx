"use client";

import { motion } from "framer-motion";

const PropertyList = () => {
  const properties = [
    {
      name: "Hotels",
      count: "233 hotels",
      image:
        "https://cf.bstatic.com/xdata/images/xphoto/square300/57584488.webp?k=bf724e4e9b9b75480bbe7fc675460a089ba6414fe4693b83ea3fdd8e938832a6&o=",
    },
    {
      name: "Apartments",
      count: "2331 properties",
      image:
        "https://cf.bstatic.com/static/img/theme-index/carousel_320x240/card-image-apartments_300/9f60235dc09a3ac3f0a93adbc901c61ecd1ce72e.jpg",
    },
    {
      name: "Resorts",
      count: "2331 properties",
      image:
        "https://cf.bstatic.com/static/img/theme-index/carousel_320x240/bg_resorts/6f87c6143fbd51a0bb5d15ca3b9cf84211ab0884.jpg",
    },
    {
      name: "Villas",
      count: "2331 properties",
      image:
        "https://cf.bstatic.com/static/img/theme-index/carousel_320x240/card-image-villas_300/dd0d7f8202676306a661aa4f0cf1ffab31286211.jpg",
    },
    {
      name: "Cabins",
      count: "2331 properties",
      image:
        "https://cf.bstatic.com/static/img/theme-index/carousel_320x240/card-image-chalet_300/8ee014fcc493cb3334e25893a1dee8c6d36ed0ba.jpg",
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mt-10">
      <motion.h2
        className="text-2xl font-bold mb-6 text-gray-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Browse by property type
      </motion.h2>

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {properties.map((property, index) => (
          <motion.div
            key={index}
            className="cursor-pointer rounded-lg overflow-hidden group"
            variants={item}
            whileHover={{ y: -5 }}
          >
            <div className="relative overflow-hidden rounded-lg">
              <motion.img
                src={property.image}
                alt={property.name}
                className="w-full h-36 object-cover"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <div className="mt-2">
              <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                {property.name}
              </h3>
              <p className="text-sm text-gray-500">{property.count}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default PropertyList;
