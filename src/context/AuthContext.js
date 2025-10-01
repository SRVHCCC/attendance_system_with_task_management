// context/AuthContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const AuthContext = createContext();

// ✅ Custom hook
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // ===================== Employees State =====================
  const [employeesData, setEmployeesData] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  // ===================== Attendance State =====================
  const [attendanceData, setAttendanceData] = useState(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // ===================== Tasks State =====================
  const [tasksData, setTasksData] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  // ===================== Leaves State =====================
  const [leaveData, setLeaveData] = useState([]);
  const [loadingLeave, setLoadingLeave] = useState(false);

  // ✅ Auto-login if token exists
  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (token && savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // ===================== AUTH =====================
  const signup = async (organizationData) => {
    try {
      const response = await axios.post("http://localhost:5000/api/users/signup", organizationData);
      toast.success("Registration successful! Please check your email for verification.");
      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.error || "Registration failed";
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const login = async (credentials) => {
    try {
      const response = await axios.post("http://localhost:5000/api/users/login", credentials);
      const { user, token } = response.data;

      setUser(user);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
      toast.success("Login successful!");

      // Fetch initial data after login
      fetchEmployees(user._id);
      fetchTasks();
      fetchLeaves();
      fetchTodayAttendance();

      return { success: true, data: response.data };
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    setUser(null);
    setEmployeesData([]);
    setAttendanceData(null);
    setTasksData([]);
    setLeaveData([]);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully!");
  };

  // ===================== EMPLOYEES CRUD =====================
  const fetchEmployees = async (orgId) => {
    try {
      setLoadingEmployees(true);
      const token = localStorage.getItem("token");
      if (!orgId) return;

      const res = await axios.get(`http://localhost:5000/api/employees/org/${orgId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setEmployeesData(res.data || []);
    } catch (err) {
      console.error("Error fetching employees:", err);
      setEmployeesData([]);
      toast.error("Failed to fetch employees");
    } finally {
      setLoadingEmployees(false);
    }
  };

  const addEmployee = async (employeeData) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/api/employees", employeeData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Employee added successfully");
      if (res.data?.employee) setEmployeesData((prev) => [...prev, res.data.employee]);
    } catch (err) {
      console.error("Error adding employee:", err);
      toast.error("Failed to add employee");
    }
  };

  const updateEmployee = async (empId, updates) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5000/api/employees/${empId}`, updates, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Employee updated successfully");
      setEmployeesData((prev) =>
        prev.map((emp) => (emp._id === empId ? res.data.employee : emp))
      );
    } catch (err) {
      console.error("Error updating employee:", err);
      toast.error("Failed to update employee");
    }
  };

  const deleteEmployee = async (empId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/employees/${empId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Employee deleted successfully");
      setEmployeesData((prev) => prev.filter((emp) => emp._id !== empId));
    } catch (err) {
      console.error("Error deleting employee:", err);
      toast.error("Failed to delete employee");
    }
  };

    // ================== ATTENDANCE ==================
  const fetchAttendance = useCallback(async (filters = {}) => {
    try {
      setLoadingAttendance(true);
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/attendance", {
        headers: { Authorization: `Bearer ${token}` },
        params: filters, // { employee_id, date, status }
      });

      setAttendanceData(res.data || []);
    } catch (err) {
      console.error("Error fetching attendance:", err);
      toast.error("Failed to fetch attendance");
      setAttendanceData([]);
    } finally {
      setLoadingAttendance(false);
    }
  }, []);

  

  const fetchTodayAttendance = useCallback(async () => {
    try {
      setLoadingAttendance(true);
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/attendance/today", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAttendanceData(res.data || null);
    } catch (err) {
      console.error("Error fetching today’s attendance:", err);
      toast.error("Failed to fetch today’s attendance");
      setAttendanceData(null);
    } finally {
      setLoadingAttendance(false);
    }
  }, []);



  const fetchAttendanceSummary = useCallback(async ({ month, year, employeeId }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/attendance/history", {
        headers: { Authorization: `Bearer ${token}` },
        params: { month, year, employeeId },
      });
      return res.data;
    } catch (err) {
      console.error("Error fetching attendance summary:", err);
      toast.error("Failed to fetch attendance summary");
      return null;
    }
  }, []);






  // const fetchTodayAttendance = useCallback(async () => {
  //   try {
  //     setLoadingAttendance(true);
  //     const token = localStorage.getItem("token");

  //     const response = await axios.get("http://localhost:5000/api/attendance/today", {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });

  //     const records = (response.data.records || []).map((r) => ({
  //       ...r,
  //       employee: r.employee || { name: "Unknown", employeeCode: r.employee_id },
  //     }));

  //     const leaveEmployees = records.filter((r) => r.status === "Leave");

  //     setAttendanceData({
  //       date: response.data.date || new Date().toISOString().split("T")[0],
  //       records,
  //       totalEmployees: response.data.totalEmployees || records.length,
  //       presentCount: records.filter((r) => r.status === "Present").length,
  //       leaveCount: leaveEmployees.length,
  //       absentCount: records.filter((r) => r.status === "Absent").length,
  //       leaveEmployees,
  //       absentEmployees: records.filter((r) => r.status === "Absent"),
  //     });
  //   } catch (error) {
  //     console.error("Error fetching today's attendance:", error);
  //     toast.error("Failed to fetch today's attendance");
  //     setAttendanceData(null);
  //   } finally {
  //     setLoadingAttendance(false);
  //   }
  // }, []);




  // ===================== TASKS =====================
  const fetchTasks = useCallback(async () => {
    try {
      setLoadingTasks(true);
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/tasks/all/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (Array.isArray(res.data)) setTasksData(res.data);
      else if (Array.isArray(res.data.tasks)) setTasksData(res.data.tasks);
      else setTasksData([]);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      toast.error("Failed to fetch tasks");
      setTasksData([]);
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  const assignTask = async (taskPayload) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/api/tasks", taskPayload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Task assigned successfully");
      if (res.data?.task) setTasksData((prev) => [...prev, res.data.task]);
    } catch (err) {
      console.error("Error assigning task:", err);
      toast.error("Failed to assign task");
    }
  };

  // ===================== LEAVES =====================
  const fetchLeaves = useCallback(async () => {
    try {
      setLoadingLeave(true);
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/leaves", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (Array.isArray(res.data)) setLeaveData(res.data);
      else if (Array.isArray(res.data.leaves)) setLeaveData(res.data.leaves);
      else setLeaveData([]);
    } catch (err) {
      console.error("Error fetching leaves:", err);
      toast.error("Failed to fetch leaves");
      setLeaveData([]);
    } finally {
      setLoadingLeave(false);
    }
  }, []);



    // ===================== Expenses =====================
  // const fetchExpenses = async (params = {}) => {
  //   try {
  //     const token = localStorage.getItem("token");
  //     if (!token) return [];

  //     const res = await axios.get("http://localhost:5000/api/expenses", {
  //       headers: { Authorization: `Bearer ${token}` },
  //       params, // send filters like organizationId, startDate, endDate, category
  //     });
  //     return res.data;
  //   } catch (err) {
  //     console.error("Error fetching expenses:", err);
  //     toast.error("Failed to fetch expenses");
  //     return [];
  //   }
  // };

  const addExpense = async (expenseData) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/api/expenses", expenseData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Expense added successfully!");
      return res.data;
    } catch (err) {
      console.error("Error adding expense:", err);
      const message = err.response?.data?.error || "Failed to add expense";
      toast.error(message);
      return { error: message };
    }
  };




  return (
    <AuthContext.Provider
      value={{
        user,
        employeesData,
        loadingEmployees,
        attendanceData,
        loadingAttendance,
        tasksData,
        loadingTasks,
        leaveData,
        loadingLeave,
        signup,
        login,
        logout,
        fetchEmployees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        fetchTodayAttendance,
        fetchAttendanceSummary,
        fetchAttendance,
        fetchTasks,
        assignTask,
        fetchLeaves,
        // fetchExpenses,
        addExpense
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

// ✅ Optional: OTP Verification
export const verifyOtp = async (data) => {
  try {
    const response = await axios.post("http://localhost:5000/api/users/verify-otp", data);
    toast.success("OTP verified successfully!");
    return { success: true, data: response.data };
  } catch (error) {
    const message = error.response?.data?.error || "OTP verification failed";
    toast.error(message);
    return { success: false, error: message };
  }
};


export const fetchExpenses = async ({ organizationId, category, startDate, endDate }) => {
  try {
    console.log("Fetching expenses...");
    const token = localStorage.getItem("token");

    // Build query params
    const params = new URLSearchParams();
    if (organizationId) params.append("organizationId", organizationId);
    if (category) params.append("category", category);
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const res = await fetch(`http://localhost:5000/api/expenses?${params.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Fetch Expenses Error:", err);
    return { error: true };
  }
};