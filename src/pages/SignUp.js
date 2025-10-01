// SignupPage.jsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const SignupPage = () => {
  const { signup } = useAuth();
  
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    orgName: "",
    orgEmail: "",
    countryCode: "+91",
    orgContact: "",
    pincode: "",
    city: "",
    country: "",
    industry: "",
    numEmployees: "",
    adminName: "",
    adminEmail: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // simple password check
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      setIsLoading(false);
      return;
    }

    try {
      const result = await signup(formData);

      if (result.success) {
        navigate("/verify-otp", { state: { email: formData.adminEmail } });
      } else {
        alert(result.message || "Signup failed");
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Something went wrong!");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="relative min-h-screen bg-gradient-to-r from-blue-200 to-indigo-200 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-white opacity-10"></div>

      <div className="relative z-10 bg-white/40 backdrop-blur-md shadow-lg rounded-xl max-w-4xl w-full p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Organization Signup
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Organization Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-2">Organization Name</label>
              <input
                type="text"
                name="orgName"
                value={formData.orgName}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Organization Email</label>
              <input
                type="email"
                name="orgEmail"
                value={formData.orgEmail}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>

            {/* Country Code + Mobile */}
            <div className="flex gap-2">
              <div>
                <label className="block text-gray-700 mb-2">Code</label>
                <select
                  name="countryCode"
                  value={formData.countryCode}
                  onChange={handleChange}
                  className="border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                  required
                >
                  <option value="+91">+91 India</option>
                  <option value="+1">+1 USA</option>
                  <option value="+44">+44 UK</option>
                  <option value="+61">+61 Australia</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-gray-700 mb-2">Contact Number</label>
                <input
                  type="tel"
                  name="orgContact"
                  value={formData.orgContact}
                  onChange={handleChange}
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                  required
                />
              </div>
            </div>

            {/* Industry Type Dropdown */}
            <div>
              <label className="block text-gray-700 mb-2">Industry / Type</label>
              <select
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              >
                <option value="">Select Industry</option>
                <option value="IT">IT</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Address Fields */}
            <div>
              <label className="block text-gray-700 mb-2">Pincode</label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-gray-700 mb-2">Country</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>

            <div>
                <label className="block text-gray-700 mb-2">Number of Employees</label>
                <input
                    type="number"
                    name="numEmployees"
                    value={formData.numEmployees}
                    onChange={handleChange}
                    className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                    min={5} // This ensures value cannot go below 0
                />
                </div>
          </div>

          {/* Admin Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-2">Admin Name</label>
              <input
                type="text"
                name="adminName"
                value={formData.adminName}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Admin Email</label>
              <input
                type="email"
                name="adminEmail"
                value={formData.adminEmail}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
            </div>

            {/* Password with Show/Hide */}
            <div className="relative">
              <label className="block text-gray-700 mb-2">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
              <button
                type="button"
                className="absolute top-2 right-2 text-gray-500"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="relative">
              <label className="block text-gray-700 mb-2">Confirm Password</label>
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                required
              />
              <button
                type="button"
                className="absolute top-2 right-2 text-gray-500"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit" disabled={isLoading}
              className="bg-blue-500 text-white font-semibold py-3 px-10 rounded-lg shadow-lg hover:bg-blue-600 transition transform hover:scale-105"
            >

              {isLoading ? "Signing up..." : "Sign Up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupPage;
