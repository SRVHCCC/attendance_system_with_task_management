// src/components/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";
import { useEmployeeAuth } from "../context/empAuthContext";

const ProtectedRoute = ({ children }) => {
  const { token } = useEmployeeAuth();

  if (!token) {
    return <Navigate to="/employee-login" />;
  }

  return children;
};

export default ProtectedRoute;
