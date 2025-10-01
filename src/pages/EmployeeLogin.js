// src/pages/EmployeeLoginPage.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEmployeeAuth } from "../context/empAuthContext";

const EmployeeLoginPage = () => {
  const { requestEmployeeOTP, verifyEmployeeOTP } = useEmployeeAuth();
  const [employeeId, setEmployeeId] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await requestEmployeeOTP({ employeeId, organizationName, email });
      if (result.success) {
        alert("OTP sent to your email!");
        setStep(2);
      } else {
        alert(result.error || "Employee not found");
      }
    } catch (error) {
      console.error("Request OTP error:", error);
      alert("Something went wrong!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await verifyEmployeeOTP({ employeeId, otp });
      if (result.success) {
        // Save token and employee info in localStorage
        localStorage.setItem("employeeToken", result.data.token);
        localStorage.setItem("employeeInfo", JSON.stringify(result.data.employee));

        alert(result.data.message || "Login successful!");
        navigate("/employee-dashboard");
      } else {
        alert(result.error || "Invalid or expired OTP");
      }
    } catch (error) {
      console.error("Verify OTP error:", error);
      alert("Something went wrong!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-r from-green-200 to-teal-200 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-white opacity-10"></div>
      <div className="relative z-10 bg-white/40 backdrop-blur-md shadow-lg rounded-xl max-w-md w-full p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Employee Login</h2>

        {step === 1 ? (
          <form onSubmit={handleRequestOTP} className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-2">Employee ID</label>
              <input
                type="text"
                placeholder="Enter your employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-green-400 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Organization Name</label>
              <input
                type="text"
                placeholder="Enter your organization"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-green-400 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-green-400 outline-none"
                required
              />
            </div>
            <div className="text-center">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-green-500 text-white font-semibold py-3 px-10 rounded-lg shadow-lg hover:bg-green-600 transition transform hover:scale-105"
              >
                {isLoading ? "Sending OTP..." : "Request OTP"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-2">Enter OTP</label>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-green-400 outline-none"
                required
              />
            </div>
            <div className="text-center">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-green-500 text-white font-semibold py-3 px-10 rounded-lg shadow-lg hover:bg-green-600 transition transform hover:scale-105"
              >
                {isLoading ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EmployeeLoginPage;
