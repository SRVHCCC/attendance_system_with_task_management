import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Card from "../components/Card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import axios from "axios";

const AttendanceHistoryDashboard = () => {
  const [monthYear, setMonthYear] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [attendanceData, setAttendanceData] = useState(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchAttendanceSummary = async (filters = {}) => {
    try {
      setLoadingAttendance(true);
      const params = {};
      if (filters.month) params.month = filters.month;
      if (filters.year) params.year = filters.year;
      if (filters.employeeId) params.employeeId = filters.employeeId;

      const { data } = await axios.get("http://localhost:5000/api/attendance/history", { params });
      setAttendanceData(data);
    } catch (err) {
      console.error("Error fetching attendance summary:", err);
      setAttendanceData(null);
    } finally {
      setLoadingAttendance(false);
    }
  };

  const handleFilter = () => {
    if (monthYear) {
      const [year, month] = monthYear.split("-");
      const filters = { month, year };
      if (employeeId) filters.employeeId = employeeId;
      fetchAttendanceSummary(filters);
    }
  };

  const clearFilters = () => {
    setMonthYear("");
    setEmployeeId("");
    fetchAttendanceSummary({});
  };

  const chartData = attendanceData
    ? [
        {
          employeeId: attendanceData.employeeId || "All",
          Present: attendanceData.present || 0,
          Absent: attendanceData.absent || 0,
          Leave: attendanceData.leave || 0,
          Holiday: attendanceData.totalHoliday || 0,
        },
      ]
    : [];

  useEffect(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1);
    const year = String(now.getFullYear());
    fetchAttendanceSummary({ month, year });
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden`}>
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col">
        <Topbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Filters */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Filters" className="p-6 rounded-2xl shadow-lg border border-gray-200">
            <div className="grid grid-cols-1 gap-4">
              <input
                type="month"
                className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={monthYear}
                onChange={(e) => setMonthYear(e.target.value)}
              />
              <input
                type="text"
                placeholder="Employee ID (optional)"
                className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              />
              <div className="flex gap-3">
                <button
                  onClick={handleFilter}
                  className="flex-1 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Apply Filters
                </button>
                <button
                  onClick={clearFilters}
                  className="flex-1 bg-gray-200 text-gray-700 p-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Clear
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* Attendance Summary Chart */}
        <div className="p-6">
          <Card title="Attendance Chart" className="p-6 rounded-2xl shadow-lg border border-gray-200">
            {loadingAttendance ? (
              <p className="text-gray-500 text-sm">Loading...</p>
            ) : attendanceData ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chartData}>
                  <XAxis dataKey="employeeId" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Present" fill="#10B981" />
                  <Bar dataKey="Absent" fill="#EF4444" />
                  <Bar dataKey="Leave" fill="#F59E0B" />
                  <Bar dataKey="Holiday" fill="#6366F1" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No records found</p>
            )}
          </Card>
        </div>

        {/* Attendance Table */}
        <div className="p-6">
          <Card title="Attendance Table" className="p-6 rounded-2xl shadow-lg border border-gray-200">
            {loadingAttendance ? (
              <p className="text-gray-500 text-sm">Loading...</p>
            ) : attendanceData ? (
              <table className="min-w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 p-2">Employee ID</th>
                    <th className="border border-gray-300 p-2">Month/Year</th>
                    <th className="border border-gray-300 p-2">Total Working Days</th>
                    <th className="border border-gray-300 p-2">Present</th>
                    <th className="border border-gray-300 p-2">Absent</th>
                    <th className="border border-gray-300 p-2">Leaves</th>
                    <th className="border border-gray-300 p-2">Leave Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2">{attendanceData.employeeId}</td>
                    <td className="border border-gray-300 p-2">{attendanceData.month}/{attendanceData.year}</td>
                    <td className="border border-gray-300 p-2">{attendanceData.totalWorkingDays}</td>
                    <td className="border border-gray-300 p-2">{attendanceData.present}</td>
                    <td className="border border-gray-300 p-2">{attendanceData.absent}</td>
                    <td className="border border-gray-300 p-2">{attendanceData.leave}</td>
                    <td className="border border-gray-300 p-2">
                      {attendanceData.leaveDetails
                        ? Object.entries(attendanceData.leaveDetails)
                            .map(([type, count]) => `${type}: ${count}`)
                            .join(", ")
                        : "-"}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500 text-sm">No records found</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AttendanceHistoryDashboard;
