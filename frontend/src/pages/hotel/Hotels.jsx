// import { motion } from "framer-motion";
// import Featured from "../../components/hotel/HotelFeaturedCity";
// import FeaturedProperties from "../../components/hotel/HotelFeaturedProperty";
// import Header from "../../components/common/Header";
// import Footer from "../../components/common/Footer";
// import MailList from "../../components/home/MailList";
// import Navbar from "../../components/common/Navbar";
// import PropertyList from "../../components/hotel/HotelFeaturedPropertyType";
// import { useEffect, useState } from "react";
// import { getCurrentCity } from "../../utils/getCurrentCity"; // import the function
// const Home = () => {
//   const [city, setCity] = useState("");
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchCity = async () => {
//       try {
//         const cityName = await getCurrentCity();
//         setCity(cityName);
//       } catch (error) {
//         console.error("Error getting current city:", error);
//         setCity("Unknown Location");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCity();
//   }, []);

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       transition={{ duration: 0.5 }}
//     >
//       <Navbar />
//       <Header city={city} />
//       <motion.div
//         className="flex flex-col items-center gap-8 mt-12 px-4"
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: 0.3, duration: 0.5 }}
//       >
//         {loading ? (
//           <p className="text-gray-500">Fetching your city...</p>
//         ) : (
//           <h2 className="text-xl font-semibold text-blue-600">
//             Your Current City: {city}
//           </h2>
//         )}

//         <Featured />
//         <PropertyList />
//         <FeaturedProperties city={city} />
//         <MailList />
//         <Footer />
//       </motion.div>
//     </motion.div>
//   );
// };

// export default Home;
import { motion } from "framer-motion";
import Featured from "../../components/hotel/HotelFeaturedCity";
import FeaturedProperties from "../../components/hotel/HotelFeaturedProperty";
import Header from "../../components/common/Header";
import Footer from "../../components/common/Footer";
import MailList from "../../components/home/MailList";
import Navbar from "../../components/common/Navbar";
import PropertyList from "../../components/hotel/HotelFeaturedPropertyType";
import { useEffect, useState } from "react";
import { getCurrentCity } from "../../utils/getCurrentCity"; // import the function
const Home = () => {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [entityId, setEntityId] = useState(null); // state to hold the entityId

  useEffect(() => {
    const fetchCity = async () => {
      try {
        const cityName = await getCurrentCity();
        setCity(cityName);
      } catch (error) {
        console.error("Error getting current city:", error);
        setCity("Unknown Location");
      } finally {
        setLoading(false);
      }
    };

    fetchCity();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Navbar />
      <Header city={city} />
      <motion.div
        className="flex flex-col items-center gap-8 mt-12 px-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        {loading ? (
          <p className="text-gray-500">Fetching your city...</p>
        ) : (
          <h2 className="text-xl font-semibold text-teal-600">
            Your Current City: {city}
          </h2>
        )}

        <Featured city={city} />
        <PropertyList />

        {/* Pass entityId as a prop to FeaturedProperties */}
        <FeaturedProperties city={city} />

        <MailList />
        <Footer />
      </motion.div>
    </motion.div>
  );
};

export default Home;
