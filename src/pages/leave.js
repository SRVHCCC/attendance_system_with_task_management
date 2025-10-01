import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Card from "../components/Card";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const LeaveDashboard = () => {
  const { attendanceData, loadingAttendance, fetchTodayAttendance } = useAuth();

  // Filter only leave records
  const leaveData = attendanceData?.records?.filter((r) => r.status === "Leave") || [];

  // Summary counts
  const totalLeaves = leaveData.length;
  const approvedLeaves = leaveData.filter((l) => l.leave_status === "Approved").length;
  const pendingLeaves = leaveData.filter((l) => l.leave_status === "Pending").length;
  const rejectedLeaves = leaveData.filter((l) => l.leave_status === "Rejected").length;
  const approvalRate = totalLeaves > 0 ? Math.round((approvedLeaves / totalLeaves) * 100) : 0;

  const [updatingId, setUpdatingId] = useState(null);

  // Approve/Reject leave
  const handleLeaveAction = async (id, action) => {
    try {
      setUpdatingId(id);
      await axios.put(`http://localhost:5000/api/attendance/${id}`, { leave_status: action });
      await fetchTodayAttendance(); // Refresh data
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to update leave status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Topbar />

        {/* Top Summary Cards */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Total Leaves", count: totalLeaves, gradient: "from-blue-500 to-indigo-600" },
            { label: "Approved", count: approvedLeaves, gradient: "from-green-400 to-emerald-600" },
            { label: "Pending", count: pendingLeaves, gradient: "from-yellow-400 to-orange-500" },
            { label: "Rejected", count: rejectedLeaves, gradient: "from-red-400 to-pink-600" },
          ].map(({ label, count, gradient }) => (
            <Card
              key={label}
              className={`bg-gradient-to-r ${gradient} text-white shadow-lg rounded-xl p-5 hover:scale-105 transition-transform duration-300`}
            >
              <h3 className="text-sm font-medium">{label}</h3>
              <p className="text-3xl font-bold mt-2">{count}</p>
            </Card>
          ))}
        </div>

        {/* Leave Table */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-1 gap-6">
          <Card className="bg-white shadow-lg rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">📊 Leave Records</h3>

            {loadingAttendance ? (
              <p className="text-gray-500">Loading...</p>
            ) : leaveData.length > 0 ? (
              <div className="overflow-x-auto max-h-80">
                <table className="min-w-full text-sm border">
                  <thead className="bg-gray-100 text-gray-600">
                    <tr>
                      <th className="p-2 border">Employee ID</th>
                      <th className="p-2 border">Leave Type</th>
                      <th className="p-2 border">Status</th>
                      <th className="p-2 border">Date</th>
                      <th className="p-2 border">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaveData.map((leave) => (
                      <tr key={leave._id} className="hover:bg-gray-50">
                        <td className="p-2 border">
                          {leave.employee?.employeeCode || leave.employee_id}
                        </td>
                        <td className="p-2 border">{leave.leave_type}</td>
                        <td
                          className={`p-2 border font-semibold ${
                            leave.leave_status === "Approved"
                              ? "text-green-600"
                              : leave.leave_status === "Pending"
                              ? "text-yellow-600"
                              : "text-red-600"
                          }`}
                        >
                          {leave.leave_status}
                        </td>
                        <td className="p-2 border">
                          {new Date(leave.date).toLocaleDateString()}
                        </td>
                        <td className="p-2 border flex gap-2">
                          {leave.leave_status === "Pending" && (
                            <>
                              <button
                                disabled={updatingId === leave._id}
                                onClick={() => handleLeaveAction(leave._id, "Approved")}
                                className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs"
                              >
                                Approve
                              </button>
                              <button
                                disabled={updatingId === leave._id}
                                onClick={() => handleLeaveAction(leave._id, "Rejected")}
                                className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500">No leave records found</p>
            )}
          </Card>
        </div>

        {/* Approval Rate */}
        <div className="p-6">
          <Card className="bg-white shadow-lg rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">✅ Approval Rate</h3>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-green-500 h-4 rounded-full text-xs text-white text-center"
                style={{ width: `${approvalRate}%` }}
              >
                {approvalRate}%
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LeaveDashboard;
