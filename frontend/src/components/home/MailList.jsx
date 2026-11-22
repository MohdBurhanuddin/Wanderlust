import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.js";
import { motion } from "framer-motion";
import { Send, Clock, DollarSign } from "lucide-react";

const MailList = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (!user && !email) {
      navigate("/login");
    } else {
      setSubscribed(true);
      setTimeout(() => {
        setEmail("");
      }, 300);
    }
  };

  return (
    <motion.div
      className="w-full bg-gradient-to-r from-teal-600 to-emerald-500 text-white py-16 px-4 mt-16"
      initial={{ opacity: 0, rotateX: -20 }}
      whileInView={{ opacity: 1, rotateX: 0 }}
      transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
      viewport={{ once: true }}
    >
      <div className="max-w-2xl mx-auto text-center">
        <motion.div
          className="flex items-center justify-center gap-4 mb-6"
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
          viewport={{ once: true }}
        >
          <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
            <Clock className="w-8 h-8" />
          </motion.div>
          <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
            <DollarSign className="w-8 h-8" />
          </motion.div>
        </motion.div>

        <motion.h2
          className="text-3xl md:text-4xl font-bold mb-4 font-serif"
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
          viewport={{ once: true }}
        >
          Save time, save money!
        </motion.h2>

        <motion.p
          className="text-lg mb-8 text-white/90"
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
          viewport={{ once: true }}
        >
          Sign up and we'll send the best deals to you
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
          viewport={{ once: true }}
        >
          {!subscribed ? (
            <>
              <motion.input
                type="email"
                placeholder="Your email address"
                className="flex-grow py-3 px-4 rounded-lg text-gray-800 outline-none shadow-lg focus:ring-2 focus:ring-teal-300"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                whileFocus={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400 }}
              />
              <motion.button
                className="bg-white text-emerald-500 py-3 px-6 rounded-lg flex items-center justify-center gap-2 shadow-lg hover:bg-orange-50 transition-all duration-300 font-medium"
                onClick={handleClick}
                whileHover={{ scale: 1.05, rotateY: 10 }}
                whileTap={{ scale: 0.95 }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <span>Subscribe</span>
                <motion.div
                  animate={{ x: isHovered ? 5 : 0, rotate: isHovered ? 360 : 0 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Send size={18} />
                </motion.div>
              </motion.button>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotateX: -20 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="bg-white text-emerald-500 py-3 px-6 rounded-lg w-full text-center font-medium shadow-lg"
            >
              Thank you for subscribing!
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MailList;
