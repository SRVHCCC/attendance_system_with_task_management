// App.js
import React from "react";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import WelcomePage from "./pages/WelcomePage";
import OtpVerifyPage from "./pages/OtpVerifyPage";
import AddPeople from "./pages/AddPeople";
import Profile from "./pages/Profile";
import AttendanceHistoryDashboard from "./pages/Attendance";
import LeaveDashboard from "./pages/leave";
import TaskPage from "./pages/task";
import OrganizationDashboard from "./pages/Organization";
import ExpensePage from "./pages/Expense";
import EmployeeLoginPage from "./pages/EmployeeLogin";
import { EmployeeAuthProvider } from "./context/empAuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import EmployeeDashboard from "./pages/EmployeeDashboard";


function App() {
  return (
    <AuthProvider>
      <EmployeeAuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/verify-otp" element={<OtpVerifyPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/add-employee" element={<AddPeople />} />
            <Route path="/attendance" element={<AttendanceHistoryDashboard />} />
            <Route path="/leave" element={<LeaveDashboard />} />
            <Route path="/task" element={<TaskPage />} />
            <Route path="/organization" element={<OrganizationDashboard />} />
            <Route path="/expense" element={<ExpensePage />} />
            <Route path="/employee-login" element={<EmployeeLoginPage />} />
            <Route
              path="/employee-dashboard"
              element={
                <ProtectedRoute>
                  <EmployeeDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </EmployeeAuthProvider>
    </AuthProvider>
  );
}

export default App;