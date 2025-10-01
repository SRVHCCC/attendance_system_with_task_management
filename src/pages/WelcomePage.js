// WelcomePage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const WelcomePage = () => {
  const navigate = useNavigate();

  const handleSignUp = () => {
    navigate("/signup");
  };

  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-r from-blue-200 to-indigo-200 flex flex-col justify-between">
      {/* Overlay for slight effect */}
      <div className="absolute inset-0 bg-white opacity-10"></div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 py-20">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-800 mb-6">
          Welcome to Company Attendance System
        </h1>
        <p className="text-lg md:text-xl text-gray-700 mb-10 max-w-xl">
          A smart solution to track employee attendance and improve efficiency
        </p>

        {/* Features Section */}
        <div className="bg-white/40 backdrop-blur-md rounded-xl p-6 md:p-10 mb-10 max-w-2xl w-full shadow-lg">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Why Use Our System?
          </h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2 text-left">
            <li>Easy employee sign-in & sign-out tracking</li>
            <li>Real-time attendance monitoring</li>
            <li>Automated leave & holiday management</li>
            <li>Generate monthly reports with one click</li>
            <li>Secure and user-friendly dashboard</li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
      <button
        className="bg-gradient-to-r from-blue-400 to-indigo-400 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transform transition duration-300 hover:scale-105 hover:from-blue-500 hover:to-indigo-500"
        onClick={handleSignUp}
      >
        Sign Up
      </button>

      <button
        className="bg-white text-blue-500 font-semibold py-3 px-8 rounded-lg shadow-lg transform transition duration-300 hover:scale-105 hover:bg-blue-500 hover:text-white"
        onClick={handleLogin}
      >
        Login
      </button>
    </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center text-gray-600 py-4 text-sm">
        © {new Date().getFullYear()} Company Attendance System. All rights reserved.
      </footer>
    </div>
  );
};

export default WelcomePage;
