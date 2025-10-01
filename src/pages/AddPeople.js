import React, { useState } from "react";
import Sidebar from "../components/Sidebar"; 
import { useAuth } from "../context/AuthContext"; 

const EmployeeForm = () => {
  const { addEmployee, user } = useAuth(); // ✅ include logged-in user
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    employeeId: "",
    profilePic: null,
    joiningDate: "",
    department: "",
    designation: "",
    phone: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    manager: "",
  });

  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const data = new FormData();
    for (const key in formData) {
      data.append(key, formData[key]);
    }

    // Append organizationId from logged-in user
    data.append("organizationId", user._id);

    await addEmployee(data);  // Send FormData
    alert("Employee added successfully!");

    // Reset form
    setFormData({
      name: "",
      email: "",
      employeeId: "",
      profilePic: null,
      joiningDate: "",
      department: "",
      designation: "",
      phone: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
      manager: "",
    });
    setPreview(null);
  } catch (err) {
    console.error(err);
    alert("Failed to add employee. Check console for details.");
  }
};

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Add Employee</h2>

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow-md space-y-6"
        >
          {/* Personal Info */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-700">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} className="p-3 border rounded-lg w-full" required />
              <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} className="p-3 border rounded-lg w-full" required />
              <input type="text" name="employeeId" placeholder="Employee ID" value={formData.employeeId} onChange={handleChange} className="p-3 border rounded-lg w-full" />
              <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} className="p-3 border rounded-lg w-full" />
            </div>
          </section>

          {/* Job Info */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-700">Job Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select name="department" value={formData.department} onChange={handleChange} className="p-3 border rounded-lg w-full">
                <option value="">Select Department</option>
                <option value="HR">HR</option>
                <option value="Engineering">Engineering</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
              </select>

              <input type="text" name="designation" placeholder="Designation" value={formData.designation} onChange={handleChange} className="p-3 border rounded-lg w-full" />
              <input type="text" name="manager" placeholder="Reporting Manager" value={formData.manager} onChange={handleChange} className="p-3 border rounded-lg w-full" />
              <input type="date" name="joiningDate" placeholder="Joining Date" value={formData.joiningDate} onChange={handleChange} className="p-3 border rounded-lg w-full" />
            </div>
          </section>

          {/* Location */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-700">Location</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} className="p-3 border rounded-lg w-full" />
              <input type="text" name="state" placeholder="State" value={formData.state} onChange={handleChange} className="p-3 border rounded-lg w-full" />
              <input type="text" name="country" placeholder="Country" value={formData.country} onChange={handleChange} className="p-3 border rounded-lg w-full" />
              <input type="text" name="pincode" placeholder="Pincode" value={formData.pincode} onChange={handleChange} className="p-3 border rounded-lg w-full" />
            </div>
          </section>

          {/* Profile Picture */}
          <section className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-700">Profile Picture</h3>
            <div className="flex items-center gap-4">
              <input type="file" name="profilePic" accept="image/*" onChange={handleChange} className="p-2 border rounded-lg" />
              {preview && <img src={preview} alt="Preview" className="w-24 h-24 rounded-full border" />}
            </div>
          </section>

          {/* Submit */}
          <div className="flex justify-center">
            <button type="submit" className="relative px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl transition-all duration-300 ease-in-out transform hover:-translate-y-1 active:scale-95 w-full md:w-1/2">
              🚀 Submit Employee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
