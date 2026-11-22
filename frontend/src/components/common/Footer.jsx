"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Globe,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

const Footer = () => {
  const [expandedSection, setExpandedSection] = useState(null);

  const footerSections = [
    {
      title: "Destinations",
      links: ["Countries", "Regions", "Cities", "Districts", "Airports", "Hotels"],
    },
    {
      title: "Property Types",
      links: ["Homes", "Apartments", "Resorts", "Villas", "Hostels", "Guest houses"],
    },
    {
      title: "Discover",
      links: [
        "Unique places to stay",
        "Reviews",
        "Unpacked: Travel articles",
        "Travel communities",
        "Seasonal and holiday deals",
      ],
    },
    {
      title: "Additional Services",
      links: ["Car rental", "Flight Finder", "Restaurant reservations", "Travel Agents"],
    },
    {
      title: "About",
      links: [
        "Customer Service",
        "Partner Help",
        "Careers",
        "Sustainability",
        "Press Center",
        "Safety Resource Center",
        "Investor Relations",
        "Terms & Conditions",
      ],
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

  const toggleSection = (index) => {
    if (expandedSection === index) {
      setExpandedSection(null);
    } else {
      setExpandedSection(index);
    }
  };

  return (
    <motion.footer
      className="bg-gray-50 pt-12 pb-6 mt-12 border-t border-gray-200"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <div className="w-full max-w-6xl mx-auto text-sm text-gray-700 px-4">
        {/* Main Footer Links */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 mb-12"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {footerSections.map((section, sectionIndex) => (
            <motion.div key={sectionIndex} variants={item} className="mb-6 md:mb-0">
              {/* Section Title - Always visible on desktop, clickable on mobile */}
              <div
                className="font-bold text-gray-800 mb-3 flex justify-between items-center cursor-pointer md:cursor-default"
                onClick={() => toggleSection(sectionIndex)}
              >
                <h3>{section.title}</h3>
                <div className="md:hidden">
                  {expandedSection === sectionIndex ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </div>
              </div>

              {/* Links - Always visible on desktop, collapsible on mobile */}
              <motion.ul
                className={`space-y-2 ${
                  expandedSection === sectionIndex ? "block" : "hidden md:block"
                }`}
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: expandedSection === sectionIndex ? "auto" : 0,
                  opacity: expandedSection === sectionIndex ? 1 : 0,
                  display: expandedSection === sectionIndex ? "block" : "none",
                }}
                transition={{ duration: 0.3 }}
              >
                {section.links.map((link, linkIndex) => (
                  <motion.li
                    key={linkIndex}
                    className="text-indigo-600 cursor-pointer group flex items-center"
                    whileHover={{ x: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <motion.span
                      className="group-hover:underline"
                      whileHover={{ color: "#c2410c" }}
                    >
                      {link}
                    </motion.span>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          ))}
        </motion.div>

        {/* Social Media Links */}
        <motion.div
          className="border-t border-gray-200 pt-8 pb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Globe className="text-teal-600" size={20} />
              <span className="font-semibold text-gray-800">WanderLust</span>
            </div>

            <div className="flex gap-4">
              <motion.a
                href="#"
                className="text-gray-600 hover:text-teal-700"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <Facebook size={20} />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-600 hover:teal-blue-700"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <Twitter size={20} />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-600 hover:text-teal-700"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <Instagram size={20} />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-600 hover:text-teal-700"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <Linkedin size={20} />
              </motion.a>
            </div>
          </div>
        </motion.div>

        {/* Copyright */}
        <motion.div
          className="text-center text-gray-500 text-xs mt-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          viewport={{ once: true }}
        >
          <p>© {new Date().getFullYear()} WanderLust. All rights reserved.</p>
          <p className="mt-1">
            <motion.a
              href="#"
              className="text-teal-700 hover:underline mx-2"
              whileHover={{ color: "#1e40af" }}
            >
              Privacy
            </motion.a>
            <motion.a
              href="#"
              className="text-teal-700 hover:underline mx-2"
              whileHover={{ color: "#1e40af" }}
            >
              Terms
            </motion.a>
            <motion.a
              href="#"
              className="text-teal-700 hover:underline mx-2"
              whileHover={{ color: "#1e40af" }}
            >
              Sitemap
            </motion.a>
          </p>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default Footer;
