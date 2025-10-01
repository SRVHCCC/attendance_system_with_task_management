import React, { useEffect, useState } from "react";
import axios from "axios";

const EmployeeDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("tasks"); // tasks, attendance, expense
  const [employee, setEmployee] = useState({ name: "", employeeId: "" });
  const token = localStorage.getItem("employeeToken");
  const storedEmployee = JSON.parse(localStorage.getItem("employeeInfo"));

  useEffect(() => {
    if (storedEmployee) setEmployee(storedEmployee);

    const fetchTasks = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/tasks/tasks?employeeId=${storedEmployee.employeeId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Sort tasks by priority: High > Medium > Low
        const sortedTasks = res.data.tasks.sort((a, b) => {
          const priorityOrder = { High: 1, Medium: 2, Low: 3 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        });

        setTasks(sortedTasks);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      }
    };

    if (storedEmployee?.employeeId) fetchTasks();
  }, [token, storedEmployee]);

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await axios.put(
        `http://localhost:5000/api/tasks/tasks/${taskId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state for instant UI feedback
      setTasks((prev) =>
        prev.map((task) =>
          task._id === taskId ? { ...task, status: newStatus } : task
        )
      );
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  return (
    <div className="flex min-h-screen font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-green-600 text-white p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-2">Dashboard</h2>
        <p className="mb-6">
          Welcome, <span className="font-semibold">{employee.name}</span>
          <br />
          ID: {employee.employeeId}
        </p>

        {["tasks", "attendance", "expense"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`mb-3 text-left px-4 py-2 rounded hover:bg-green-700 ${
              activeTab === tab ? "bg-green-800" : ""
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 bg-gray-100">
        {activeTab === "tasks" && (
          <div>
            <h3 className="text-2xl font-bold mb-4">Your Tasks</h3>
            {tasks.length === 0 ? (
              <p>No tasks assigned.</p>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div
                    key={task._id}
                    className="bg-white p-4 rounded shadow flex justify-between items-center border-l-4"
                    style={{
                      borderColor:
                        task.priority === "High"
                          ? "#dc2626"
                          : task.priority === "Medium"
                          ? "#f59e0b"
                          : "#10b981",
                    }}
                  >
                    <div>
                      <h4 className="font-semibold text-lg">{task.title}</h4>
                      <p className="text-gray-600">{task.description}</p>
                      <p className="text-sm text-gray-500">
                        Target:{" "}
                        {task.targetDate
                          ? new Date(task.targetDate).toLocaleDateString()
                          : "N/A"}
                      </p>
                      <p className="text-sm">
                        Priority:{" "}
                        <span
                          className={`font-semibold ${
                            task.priority === "High"
                              ? "text-red-500"
                              : task.priority === "Medium"
                              ? "text-yellow-500"
                              : "text-green-500"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </p>
                      <p className="text-sm">
                        Status:{" "}
                        <span
                          className={`font-semibold ${
                            task.status === "Pending"
                              ? "text-red-500"
                              : task.status === "Working"
                              ? "text-yellow-500"
                              : "text-green-500"
                          }`}
                        >
                          {task.status}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-col space-y-2">
                      {task.status !== "Completed" && (
                        <>
                          <button
                            onClick={() =>
                              updateTaskStatus(task._id, "Working")
                            }
                            className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                          >
                            In Progress
                          </button>
                          <button
                            onClick={() =>
                              updateTaskStatus(task._id, "Completed")
                            }
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                          >
                            Complete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "attendance" && (
          <div>
            <h3 className="text-2xl font-bold mb-4">Attendance</h3>
            <p>Attendance feature coming soon.</p>
          </div>
        )}

        {activeTab === "expense" && (
          <div>
            <h3 className="text-2xl font-bold mb-4">Expense</h3>
            <p>Expense feature coming soon.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
