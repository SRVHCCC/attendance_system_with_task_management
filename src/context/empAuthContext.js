// src/context/empAuthContext.js
import React, { createContext, useContext, useState } from "react";
import axios from "axios";

const EmployeeAuthContext = createContext();

export const EmployeeAuthProvider = ({ children }) => {
  const [employee, setEmployee] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("empToken") || null);

  const requestEmployeeOTP = async ({ employeeId, organizationName, email }) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/employeeauth/login-request",
        { employeeId, organizationName, email }
      );
      return { success: true, data: res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Error requesting OTP" };
    }
  };

  const verifyEmployeeOTP = async ({ employeeId, otp }) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/employeeauth/verify-otp",
        { employeeId, otp }
      );
      setToken(res.data.token);
      setEmployee(res.data.employee);
      localStorage.setItem("empToken", res.data.token);
      return { success: true, data: res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Error verifying OTP" };
    }
  };

  return (
    <EmployeeAuthContext.Provider
      value={{ employee, token, requestEmployeeOTP, verifyEmployeeOTP }}
    >
      {children}
    </EmployeeAuthContext.Provider>
  );
};

export const useEmployeeAuth = () => useContext(EmployeeAuthContext);
