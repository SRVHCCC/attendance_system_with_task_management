import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import EmployeeTable from "../components/EmployeeTable";
import { useAuth } from "../context/AuthContext";
import { Users, UserCheck, UserX, UserMinus } from "lucide-react";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { attendanceData, loadingAttendance } = useAuth() || {};

  const records = attendanceData?.records || [];
  const presentEmployees = records.filter((r) => r.status === "Present");
  const leaveEmployees = records.filter((r) => r.status === "Leave");
  const absentEmployees = records.filter((r) => r.status === "Absent" || r.status === "Leave");

  const totalEmployees = attendanceData?.totalEmployees || records.length;
  const presentCount = presentEmployees.length;
  const leaveCount = leaveEmployees.length;
  const absentCount = absentEmployees.length;

  const summary = [
    {
      label: "Present",
      count: presentCount,
      icon: <UserCheck size={28} className="text-green-700" />,
      bg: "bg-green-50",
      text: "text-green-800",
    },
    {
      label: "On Leave",
      count: leaveCount,
      icon: <UserMinus size={28} className="text-yellow-700" />,
      bg: "bg-yellow-50",
      text: "text-yellow-800",
    },
    {
      label: "Absent",
      count: absentCount,
      icon: <UserX size={28} className="text-red-700" />,
      bg: "bg-red-50",
      text: "text-red-800",
    },
    {
      label: "Staff Strength",
      count: `${presentCount} / ${totalEmployees}`,
      icon: <Users size={28} className="text-blue-700" />,
      bg: "bg-blue-50",
      text: "text-blue-800",
    },
  ];

  // Off-duty employees = those on Leave
  const offDutyEmployees = leaveEmployees;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden`}>
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Topbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Summary Cards */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {summary.map(({ label, count, icon, bg, text }, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-5 rounded-xl shadow-sm hover:shadow-md transition duration-300 bg-white border border-gray-100"
            >
              <div className={`p-3 rounded-full ${bg}`}>{icon}</div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">{label}</h3>
                <p className={`text-2xl font-bold ${text}`}>{count}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tables Section */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Employee Attendance Table */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 overflow-x-auto">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              🗓️ Employee Attendance
            </h2>
            <EmployeeTable attendanceData={records} />
          </div>

          {/* Off Duty Employees Table */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 overflow-x-auto">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              🚫 Off Duty Employees
            </h2>

            {loadingAttendance ? (
              <p className="text-gray-500 text-sm">Loading...</p>
            ) : offDutyEmployees.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm divide-y divide-gray-200">
                  <thead className="bg-gray-100 text-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold uppercase tracking-wider">Emp. ID</th>
                      <th className="px-4 py-2 text-left font-semibold uppercase tracking-wider">Name</th>
                      <th className="px-4 py-2 text-left font-semibold uppercase tracking-wider">Leave Type</th>
                      <th className="px-4 py-2 text-left font-semibold uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {offDutyEmployees.map((emp) => (
                      <tr key={emp._id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 font-medium text-gray-700">{emp.employee?.employeeCode || emp.employee_id}</td>
                        <td className="px-4 py-2">{emp.employee?.name || "Unknown"}</td>
                        <td className="px-4 py-2">{emp.leave_type || "N/A"}</td>
                        <td className="px-4 py-2">
                          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                            {emp.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No off-duty employees</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
