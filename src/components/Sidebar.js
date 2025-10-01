import React from "react";
import { 
  Home, Calendar, Users, FileText, ClipboardList, 
  Target, File, Truck, DollarSign, Briefcase, 
  BarChart, User 
} from "lucide-react";
import { NavLink } from "react-router-dom";

const menuItems = [
  { label: "Dashboard", icon: <Home size={18} />, path: "/dashboard" },
  { label: "Attendance", icon: <Calendar size={18} />, path: "/attendance" },
  { label: "Leaves", icon: <FileText size={18} />, path: "/leave" },
  { label: "Organization", icon: <Users size={18} />, path: "/organization" },
  { label: "Tasks", icon: <ClipboardList size={18} />, path: "/task" },
  { label: "Targets", icon: <Target size={18} />, path: "/targets" },
  { label: "Form", icon: <File size={18} />, path: "/form" },
  { label: "Order", icon: <Truck size={18} />, path: "/order" },
  { label: "Expenses", icon: <DollarSign size={18} />, path: "/expense" },
  { label: "Clients & Sites", icon: <Briefcase size={18} />, path: "/clients" },
  { label: "Reports", icon: <BarChart size={18} />, path: "/reports" },
  { label: "Profile", icon: <User size={18} />, path: "/profile" }, // ✅
  { label: "Add Employee", icon: <User size={18} />, path: "/add-employee" }, // ✅
];

const Sidebar = () => {
  return (
    <div className="w-60 bg-white border-r h-screen flex flex-col">
      <div className="p-4 text-2xl font-bold text-blue-600">unolo</div>
      <ul className="flex flex-col gap-2 p-2">
        {menuItems.map((item, i) => (
          <li key={i}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer 
                ${isActive ? "bg-blue-100 text-blue-600 font-semibold" : "hover:bg-gray-100"}`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
