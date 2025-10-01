import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { useAuth } from "../context/AuthContext";
import { Edit2, Trash2, Plus, X } from "lucide-react";

const colors = ["bg-blue-100", "bg-green-100", "bg-yellow-100", "bg-purple-100"];

const OrganizationDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({});

  const { employeesData, fetchEmployees, loadingEmployees, deleteEmployee, updateEmployee } =
    useAuth() || {};

  useEffect(() => {
    if (fetchEmployees) fetchEmployees();
  }, [fetchEmployees]);

  const handleEditClick = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      name: emp.name || "",
      email: emp.email || "",
      designation: emp.designation || "",
      department: emp.department || "",
      manager: emp.manager || "",
      phone: emp.phone || "",
      city: emp.city || "",
      state: emp.state || "",
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      deleteEmployee(id);
    }
  };

  const handleAddEmployee = () => {
    alert("Add Employee Clicked - implement route or modal here");
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    updateEmployee(editingEmployee._id, formData);
    setEditingEmployee(null);
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden`}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Topbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="p-6 flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">All Employees</h2>
            <button
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
              onClick={handleAddEmployee}
            >
              <Plus size={16} />
              Add Employee
            </button>
          </div>

          {/* Employee Cards */}
          {loadingEmployees ? (
            <p className="text-gray-600">Loading employees...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {employeesData?.map((emp, index) => {
                const color = colors[index % colors.length];
                return (
                  <div
                    key={emp._id}
                    className={`relative p-6 rounded-xl ${color} shadow-md
                      hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300
                      flex flex-col justify-between group`}
                    style={{ minHeight: "240px" }}
                  >
                    {/* Top Section */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-full bg-gray-500 flex items-center justify-center text-white text-lg font-bold">
                        {emp.name?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">{emp.name}</h3>
                        <p className="text-sm text-gray-600">{emp.designation}</p>
                      </div>
                    </div>

                    {/* Info Section */}
                    <div className="text-sm text-gray-700 space-y-1 mt-2">
                      <p><strong>Email:</strong> {emp.email}</p>
                      <p><strong>Department:</strong> {emp.department}</p>
                      <p><strong>Manager:</strong> {emp.manager}</p>
                      <p><strong>Phone:</strong> {emp.phone}</p>
                      <p><strong>City:</strong> {emp.city}, {emp.state}</p>
                    </div>

                    {/* Edit/Delete Buttons */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-auto">
                      <button
                        onClick={() => handleEditClick(emp)}
                        className="flex items-center gap-1 px-4 py-2 rounded bg-blue-700 text-white font-semibold hover:bg-blue-800 shadow-lg transition"
                      >
                        <Edit2 size={16} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(emp._id)}
                        className="flex items-center gap-1 px-4 py-2 rounded bg-red-700 text-white font-semibold hover:bg-red-800 shadow-lg transition"
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Edit Employee Modal */}
      {editingEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-2/3 max-w-3xl p-8 relative shadow-lg max-h-[90vh] overflow-y-auto">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setEditingEmployee(null)}
            >
              <X size={28} />
            </button>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Employee Details</h2>
            <form onSubmit={handleUpdateSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(formData).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-sm font-semibold text-blue-600 mb-1 capitalize">
                    {key}
                  </label>
                  <input
                    type="text"
                    className="w-full border px-3 py-2 rounded"
                    value={value}
                    onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                    required
                  />
                </div>
              ))}

              <div className="col-span-full flex justify-end mt-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
                >
                  Update Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationDashboard;
