"use client";

import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useContext, useState } from "react";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion } from "framer-motion";
import { Globe, Menu, X } from "lucide-react";

const Navbar = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogin = () => {
    navigate("/login");
  };

  const handleRegister = () => {
    navigate("/userRegister");
  };

  const handleAgentRegister = () => {
    navigate("/agentRegister");
  };

  return (
    <motion.div
      className="h-16 bg-gradient-to-r from-teal-600 to-emerald-500 shadow-lg flex justify-center w-full sticky top-0 z-50"
      initial={{ y: -100, rotateX: -90 }}
      animate={{ y: 0, rotateX: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
    >
      <div className="w-full max-w-6xl text-white flex items-center justify-between px-6 py-2">
        {/* Logo */}
        <motion.h1
          whileHover={{ scale: 1.05, rotateY: 10 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          <Link
            to="/"
            className="font-extrabold text-white text-2xl md:text-3xl tracking-wide flex items-center gap-2"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
              <Globe className="h-6 w-6" />
            </motion.div>
            <motion.span
              animate={{
                color: isHovered ? ["#ffffff", "#f0fdf4", "#ffffff"] : "#ffffff",
              }}
              transition={{
                duration: 1.5,
                repeat: isHovered ? Number.POSITIVE_INFINITY : 0,
              }}
              className="font-serif"
            >
              WanderLust
            </motion.span>
          </Link>
        </motion.h1>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6"></div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <motion.button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white focus:outline-none"
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </motion.button>
        </div>

        {/* User Info or Login/Register Buttons */}
        <div className="hidden md:block">
          {user ? (
            <motion.div
              className="flex items-center gap-3 bg-white bg-opacity-20 px-3 py-1 rounded-lg shadow-md"
              whileHover={{ scale: 1.05, rotateY: 10 }}
              whileTap={{ scale: 0.95 }}
            >
              <FontAwesomeIcon icon={faUser} className="text-lg" />
              <span className="text-base md:text-lg">{user.username}</span>
            </motion.div>
          ) : (
            <div className="flex items-center gap-4">
              <motion.button
                onClick={handleRegister}
                className="px-4 py-2 bg-white text-orange-600 rounded-lg shadow-md hover:bg-orange-50 transition-all duration-300 text-sm md:text-base font-medium"
                whileHover={{ scale: 1.05, rotateY: 10 }}
                whileTap={{ scale: 0.95 }}
              >
                Register
              </motion.button>
              <motion.button
                onClick={handleLogin}
                className="px-4 py-2 border border-white text-white rounded-lg shadow-md hover:bg-white hover:bg-opacity-20 transition-all duration-300 text-sm md:text-base font-medium"
                whileHover={{ scale: 1.05, rotateY: 10 }}
                whileTap={{ scale: 0.95 }}
              >
                Login
              </motion.button>
              <motion.button
                onClick={handleAgentRegister}
                className="px-4 py-2 border border-white text-white rounded-lg shadow-md hover:bg-white hover:bg-opacity-20 transition-all duration-300 text-sm md:text-base font-medium"
                whileHover={{ scale: 1.05, rotateY: 10 }}
                whileTap={{ scale: 0.95 }}
              >
                SignUp as Agent
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          className="absolute top-16 left-0 right-0 bg-orange-600 shadow-lg z-40 md:hidden"
          initial={{ opacity: 0, height: 0, rotateX: -90 }}
          animate={{ opacity: 1, height: "auto", rotateX: 0 }}
          exit={{ opacity: 0, height: 0, rotateX: -90 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex flex-col p-4 space-y-3">
            {/* Mobile Login/Register */}
            {!user ? (
              <div className="flex flex-col space-y-2 pt-2">
                <motion.button
                  onClick={handleRegister}
                  className="w-full px-4 py-2 bg-white text-orange-600 rounded-lg shadow-md hover:bg-orange-50 transition-all duration-300 text-sm font-medium"
                  whileHover={{ scale: 1.02, rotateY: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Register
                </motion.button>
                <motion.button
                  onClick={handleLogin}
                  className="w-full px-4 py-2 border border-white text-white rounded-lg shadow-md hover:bg-white hover:bg-opacity-20 transition-all duration-300 text-sm font-medium"
                  whileHover={{ scale: 1.02, rotateY: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Login
                </motion.button>
                <motion.button
                  onClick={handleAgentRegister}
                  className="w-full px-4 py-2 border border-white text-white rounded-lg shadow-md hover:bg-white hover:bg-opacity-20 transition-all duration-300 text-sm font-medium"
                  whileHover={{ scale: 1.02, rotateY: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  SignUp as Agent
                </motion.button>
              </div>
            ) : (
              <motion.div
                className="flex items-center gap-3 bg-white bg-opacity-20 px-3 py-2 rounded-lg shadow-md mt-2"
                whileHover={{ scale: 1.02, rotateY: 5 }}
              >
                <FontAwesomeIcon icon={faUser} className="text-lg" />
                <span className="text-base">{user.username}</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Navbar;
