import React from "react";
import { Menu } from "lucide-react"; // Hamburger icon, npm install lucide-react

const Topbar = ({ toggleSidebar }) => {
  return (
    <div className="flex justify-between items-center px-6 py-3 bg-white border-b shadow-sm">
      {/* Left Section: Sidebar Toggle + Navigation */}
      <div className="flex items-center gap-4">
        {/* Sidebar Toggle Button */}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-md hover:bg-gray-100 focus:outline-none"
        >
          <Menu size={24} />
        </button>

        {/* Navigation Buttons */}
        <div className="flex gap-4 text-sm">
          <button className="font-medium border-b-2 border-blue-500 pb-1">
            Overview
          </button>
          <button className="hover:text-blue-600">Live Location</button>
          <button className="hover:text-blue-600">Timeline</button>
          <button className="hover:text-blue-600">Card View</button>
          <button className="hover:text-blue-600">Compliance Status</button>
          <button className="hover:text-blue-600">Site Attendance</button>
        </div>
      </div>

      {/* Right Section */}
      <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm">
        Attendance Status
      </button>
    </div>
  );
};

export default Topbar;
