import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Card from "../components/Card";
import { useAuth } from "../context/AuthContext";
import { ClipboardList, Clock, CheckCircle, Briefcase } from "lucide-react"; // npm install lucide-react

const TaskPage = () => {
  const { tasksData, loadingTasks, assignTask } = useAuth();
  const [employeeId, setEmployeeId] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [priority, setPriority] = useState(""); // ✅ new state for priority
  const [showForm, setShowForm] = useState(false);

  const handleAssignTask = () => {
    if (!employeeId || !taskTitle || !targetDate || !priority) {
      return alert("Employee ID, Task Title, Target Date, and Priority are required");
    }
    assignTask({ employeeId, title: taskTitle, description: taskDesc, targetDate, priority });
    setEmployeeId("");
    setTaskTitle("");
    setTaskDesc("");
    setTargetDate("");
    setPriority("");
    setShowForm(false);
  };

  const tasksArray = Array.isArray(tasksData) ? tasksData : [];

  const totalTasks = tasksArray.length;
  const pendingTasks = tasksArray.filter((t) => t.status === "Pending").length;
  const workingTasks = tasksArray.filter((t) => t.status === "In Progress").length;
  const completedTasks = tasksArray.filter((t) => t.status === "Completed").length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />

        {/* Top Summary Cards */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-700 text-white shadow-lg rounded-xl p-6 flex items-center gap-4">
            <ClipboardList size={32} />
            <div>
              <h3 className="text-sm">Total Tasks</h3>
              <p className="text-3xl font-bold">{totalTasks}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white shadow-lg rounded-xl p-6 flex items-center gap-4">
            <Clock size={32} />
            <div>
              <h3 className="text-sm">Pending</h3>
              <p className="text-3xl font-bold">{pendingTasks}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-r from-purple-500 to-purple-700 text-white shadow-lg rounded-xl p-6 flex items-center gap-4">
            <Briefcase size={32} />
            <div>
              <h3 className="text-sm">Working</h3>
              <p className="text-3xl font-bold">{workingTasks}</p>
            </div>
          </Card>
          <Card className="bg-gradient-to-r from-green-500 to-green-700 text-white shadow-lg rounded-xl p-6 flex items-center gap-4">
            <CheckCircle size={32} />
            <div>
              <h3 className="text-sm">Completed</h3>
              <p className="text-3xl font-bold">{completedTasks}</p>
            </div>
          </Card>
        </div>

        {/* Assign Task Form */}
        <div className="p-6">
          <Card className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Assign Task</h3>
            <select
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                setShowForm(true);
              }}
              className="border rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-400"
            >
              <option value="">-- Select Employee --</option>
              <option value="himanshu8103">himanshu8103 - Himanshu chaurasiya</option>
              <option value="EMP101">EMP101 - Alice Johnson</option>
              <option value="EMP102">EMP102 - Rajesh chaurasiya</option>
            </select>

            {showForm && (
              <div className="mt-6 grid gap-4">
                <input
                  type="text"
                  placeholder="Task Title"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="border rounded-lg p-3 focus:ring-2 focus:ring-blue-400"
                />
                <textarea
                  placeholder="Task Description"
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="border rounded-lg p-3 focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="border rounded-lg p-3 focus:ring-2 focus:ring-blue-400"
                />

                {/* ✅ Priority Dropdown */}
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="border rounded-lg p-3 focus:ring-2 focus:ring-blue-400"
                >
                  <option value="">-- Select Priority --</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

                <button
                  onClick={handleAssignTask}
                  className="bg-blue-600 text-white py-3 rounded-lg shadow-md hover:bg-blue-700 transition"
                >
                  🚀 Assign Task
                </button>
              </div>
            )}
          </Card>
        </div>

        {/* Tasks Table */}
        <div className="p-6">
          <Card className="bg-white shadow-lg rounded-xl p-6 border border-gray-100 overflow-auto h-[600px]">
            <h3 className="text-lg font-semibold mb-4">Tasks</h3>
            {loadingTasks ? (
              <p className="text-gray-500 text-sm">Loading...</p>
            ) : tasksArray.length > 0 ? (
              <table className="min-w-full text-sm border-collapse">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="p-3 text-left font-medium">Employee ID</th>
                    <th className="p-3 text-left font-medium">Title</th>
                    <th className="p-3 text-left font-medium">Description</th>
                    <th className="p-3 text-left font-medium">Target Date</th>
                    <th className="p-3 text-left font-medium">Priority</th> {/* ✅ new column */}
                    <th className="p-3 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tasksArray.map((task, i) => (
                    <tr
                      key={task._id}
                      className={`hover:bg-gray-50 transition ${
                        i % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="p-3">{task.employeeId}</td>
                      <td className="p-3">{task.title}</td>
                      <td className="p-3">{task.description || "-"}</td>
                      <td className="p-3">
                        {new Date(task.targetDate).toLocaleDateString()}
                      </td>
                      <td
                        className={`p-3 font-semibold ${
                          task.priority === "High"
                            ? "text-red-600"
                            : task.priority === "Medium"
                            ? "text-yellow-600"
                            : "text-blue-600"
                        }`}
                      >
                        {task.priority || "-"}
                      </td>
                      <td
                        className={`p-3 font-semibold ${
                          task.status === "Completed"
                            ? "text-green-600"
                            : task.status === "Pending"
                            ? "text-yellow-600"
                            : "text-purple-600"
                        }`}
                      >
                        {task.status || "Pending"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500 text-sm">No tasks assigned yet</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TaskPage;
