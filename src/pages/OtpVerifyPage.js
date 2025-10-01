// OtpVerifyPage.js
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth, verifyOtp } from "../context/AuthContext";

const OtpVerifyPage = () => {
  const [otp, setOtp] = useState("");
  // const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email; // signup se aaya hua email
  const [isLoading, setIsLoading] = useState(false);

const handleVerify = async (e) => {
  e.preventDefault();
  setIsLoading(true);

  try {
    const result = await verifyOtp({ email, otp });

    if (result.success) {
      alert(result.data.message || "OTP verified successfully!");
      navigate("/login");
    } else {
      alert(result.error || "Invalid OTP");
    }
  } catch (error) {
    console.error("OTP verify error:", error);
    alert("Something went wrong!");
  } finally {
    setIsLoading(false);   
  }
};

  return (
    <div className="relative min-h-screen bg-gradient-to-r from-blue-200 to-indigo-200 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-white opacity-10"></div>

      <div className="relative z-10 bg-white/40 backdrop-blur-md shadow-lg rounded-xl max-w-md w-full p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Verify OTP
        </h2>
        <p className="text-center text-gray-700 mb-6">
          OTP sent to: <span className="font-semibold">{email}</span>
        </p>

        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-2">Enter OTP</label>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
              required
            />
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-blue-500 text-white font-semibold py-3 px-10 rounded-lg shadow-lg hover:bg-blue-600 transition transform hover:scale-105"
            >
              {isLoading ? "Verifying..." : "Verify OTP"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OtpVerifyPage;
