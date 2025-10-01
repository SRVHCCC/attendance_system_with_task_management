import React from "react";
import { Edit3, Mail, Phone, MapPin, Briefcase, LogOut } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { user, logout } = useAuth(); // ✅ use the hook correctly
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return <p className="p-8">Loading...</p>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 p-8">
        <div className="flex items-center gap-6 bg-white p-6 rounded-2xl shadow-md">
          <img
            src={`https://i.pravatar.cc/150?u=${user.orgId}`}
            alt="Profile"
            className="w-28 h-28 rounded-full border-4 border-blue-500 shadow-md"
          />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{user.adminName}</h2>
            <p className="text-gray-500">
              {user.organizationName} ({user.organizationType})
            </p>
            <div className="mt-3 flex gap-3">
              <button className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600 flex items-center gap-2">
                <Edit3 size={16} /> Edit Profile
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg shadow hover:bg-gray-200 flex items-center gap-2"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Personal Information</h3>
            <div className="space-y-3 text-gray-700">
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-blue-500" />
                <span>{user.adminEmail}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-green-500" />
                <span>{user.countryCode} {user.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-red-500" />
                <span>{user.city}, {user.country}</span>
              </div>
            </div>
          </div>

          {/* Work Info */}
          <div className="bg-white p-6 rounded-2xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Work Information</h3>
            <div className="space-y-3 text-gray-700">
              <div className="flex items-center gap-3">
                <Briefcase size={18} className="text-purple-500" />
                <span>{user.organizationType}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">Organization:</span>
                <span>{user.organizationName}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">Employees:</span>
                <span>{user.numEmployees}</span>
              </div>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white p-6 rounded-2xl shadow-md mt-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">About</h3>
          <p className="text-gray-600 leading-relaxed">
            {user.organizationType} professional at {user.organizationName}. 
            Admin Name: {user.adminName}. Located in {user.city}, {user.country}. 
            Contact: {user.adminEmail} | {user.countryCode} {user.phone}.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
