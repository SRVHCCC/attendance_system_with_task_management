import React from "react";

const EmployeeTable = ({ attendanceData = [] }) => {
  // Filter only present employees
  const presentEmployees = attendanceData.filter((record) => record.status === "Present");

  return (
    <div className="p-4 h-96 overflow-auto">
      <h3 className="text-lg font-semibold mb-4 text-gray-700">
        Employees Present ({presentEmployees.length})
      </h3>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                Employee ID
              </th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                Punch In
              </th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                Punch Out
              </th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {presentEmployees.length > 0 ? (
              presentEmployees.map((record, index) => (
                <tr
                  key={record._id}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="px-4 py-2 text-sm text-gray-700">{record.employee_id}</td>
                  <td className="px-4 py-2 text-sm text-gray-700">{record.check_in || "-"}</td>
                  <td className="px-4 py-2 text-sm text-gray-700">{record.check_out || "-"}</td>
                  <td className="px-4 py-2 text-sm font-medium text-green-600">{record.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-2 text-center text-gray-400" colSpan={4}>
                  No present employees
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeTable;
