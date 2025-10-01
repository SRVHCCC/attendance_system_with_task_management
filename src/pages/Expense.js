import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { CheckCircle, XCircle, PlusCircle, TrendingUp, Filter } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from "recharts";
import { useAuth,fetchExpenses } from "../context/AuthContext";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444"];

const ExpensePage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, addExpense } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [newExpense, setNewExpense] = useState({
    title: "",
    amount: "",
    category: "",
    description: "",
    date: "",
  });

  const [filter, setFilter] = useState({
    category: "All",
    startDate: "",
    endDate: "",
  });

  console.log(`org_id: ${user._id}`);
  // Fetch expenses from backend
  const loadExpenses = async () => {
    if (!user?._id) return;

    try {
      setLoading(true);

      const data = await fetchExpenses({
        organizationId: user._id,
        category: filter.category !== "All" ? filter.category : undefined,
        startDate: filter.startDate || undefined,
        endDate: filter.endDate || undefined,
      });

      setExpenses(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [user, filter]);

  // Add new expense
  const handleAddExpense = async () => {
    if (!newExpense.title || !newExpense.amount || !newExpense.category || !newExpense.date)
      return;

    const payload = {
      ...newExpense,
      organizationId: user._id,
      employeeId: "EMP101",
    };

    const result = await addExpense(payload);
    if (!result.error) {
      setNewExpense({ title: "", amount: "", category: "", description: "", date: "" });
      loadExpenses();
    }
  };

  // Approve / Reject expense
  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/expenses/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      loadExpenses();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter expenses locally for table display
  const filteredExpenses = expenses.filter((exp) => {
    const matchCategory = filter.category === "All" || exp.category === filter.category;
    const matchStart = filter.startDate ? new Date(exp.date) >= new Date(filter.startDate) : true;
    const matchEnd = filter.endDate ? new Date(exp.date) <= new Date(filter.endDate) : true;
    return matchCategory && matchStart && matchEnd;
  });

  // Summary calculations
  const totalExpense = filteredExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const approvedExpense = filteredExpenses.filter((e) => e.status === "Approved").reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const pendingExpense = filteredExpenses.filter((e) => e.status === "Pending").reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const rejectedExpense = filteredExpenses.filter((e) => e.status === "Rejected").reduce((sum, e) => sum + parseFloat(e.amount), 0);

  // Category chart data
  const categoryData = Object.values(
    filteredExpenses.reduce((acc, curr) => {
      acc[curr.category] = acc[curr.category] || { category: curr.category, amount: 0 };
      acc[curr.category].amount += parseFloat(curr.amount);
      return acc;
    }, {})
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden`}>
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col">
        <Topbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <div className="p-6 space-y-6">
          <h2 className="text-2xl font-semibold">Expense Dashboard</h2>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-white rounded-xl shadow-md flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Expense</p>
                <h3 className="text-xl font-bold">₹{totalExpense}</h3>
              </div>
              <TrendingUp className="text-blue-600" />
            </div>
            <div className="p-4 bg-green-50 rounded-xl shadow-md flex items-center justify-between">
              <div>
                <p className="text-gray-500">Approved</p>
                <h3 className="text-xl font-bold">₹{approvedExpense}</h3>
              </div>
              <CheckCircle className="text-green-600" />
            </div>
            <div className="p-4 bg-yellow-50 rounded-xl shadow-md flex items-center justify-between">
              <div>
                <p className="text-gray-500">Pending</p>
                <h3 className="text-xl font-bold">₹{pendingExpense}</h3>
              </div>
              <Filter className="text-yellow-600" />
            </div>
            <div className="p-4 bg-red-50 rounded-xl shadow-md flex items-center justify-between">
              <div>
                <p className="text-gray-500">Rejected</p>
                <h3 className="text-xl font-bold">₹{rejectedExpense}</h3>
              </div>
              <XCircle className="text-red-600" />
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-xl shadow-md flex flex-wrap gap-4 items-end">
            <select value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })} className="p-2 border rounded-lg">
              <option value="All">All Categories</option>
              <option value="Travel">Travel</option>
              <option value="Food">Food</option>
              <option value="Office">Office</option>
              <option value="Other">Other</option>
            </select>
            <input type="date" value={filter.startDate} onChange={(e) => setFilter({ ...filter, startDate: e.target.value })} className="p-2 border rounded-lg" />
            <input type="date" value={filter.endDate} onChange={(e) => setFilter({ ...filter, endDate: e.target.value })} className="p-2 border rounded-lg" />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4">Expenses by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="amount" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4">Category Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" cx="50%" cy="50%" outerRadius={100} label>
                    {categoryData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Add Expense Form */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-blue-600" /> Add New Expense
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <input type="text" placeholder="Expense Title" value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} className="p-2 border rounded-lg" />
              <input type="number" placeholder="Amount" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="p-2 border rounded-lg" />
              <select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="p-2 border rounded-lg">
                <option value="">Select Category</option>
                <option value="Travel">Travel</option>
                <option value="Food">Food</option>
                <option value="Office">Office</option>
                <option value="Other">Other</option>
              </select>
              <input type="date" value={newExpense.date} onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })} className="p-2 border rounded-lg" />
              <textarea placeholder="Description" value={newExpense.description} onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })} className="p-2 border rounded-lg col-span-1 sm:col-span-2 md:col-span-3" rows="2" />
            </div>
            <button onClick={handleAddExpense} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add Expense</button>
          </div>

          {/* Expense Table */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4">All Expenses</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-left">
                    <th className="p-3 border">Date</th>
                    <th className="p-3 border">Title</th>
                    <th className="p-3 border">Amount</th>
                    <th className="p-3 border">Category</th>
                    <th className="p-3 border">Description</th>
                    <th className="p-3 border">Status</th>
                    <th className="p-3 border">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-gray-50">
                      <td className="p-3 border">{new Date(exp.date).toLocaleDateString()}</td>
                      <td className="p-3 border">{exp.title}</td>
                      <td className="p-3 border">₹{exp.amount}</td>
                      <td className="p-3 border">{exp.category}</td>
                      <td className="p-3 border">{exp.description}</td>
                      <td className="p-3 border">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${exp.status === "Approved" ? "bg-green-100 text-green-700" : exp.status === "Rejected" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{exp.status}</span>
                      </td>
                      <td className="p-3 border flex gap-2">
                        {exp.status === "Pending" ? (
                          <>
                            <button onClick={() => updateStatus(exp._id, "Approved")} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200">Approve</button>
                            <button onClick={() => updateStatus(exp._id, "Rejected")} className="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200">Reject</button>
                          </>
                        ) : (
                          <span className="text-gray-500">No Actions</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {loading && <p className="text-gray-500 mt-2">Loading...</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpensePage;
