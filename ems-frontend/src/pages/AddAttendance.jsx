import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";

const AddAttendance = () => {
  const [employeeId, setEmployeeId] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState(false);
  const [employees, setEmployees] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    api.get("/employee").then((res) => setEmployees(res.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("stauts",typeof(status));
      await api.post("/attendence", { employeeId:employeeId, date:date, checkIn: "09:00:00",checkOut: "17:30:00", isPresent:status });
      navigate("/attendances");
    } catch (error) {
      console.error("Error adding attendance", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Add Attendance</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Employee</label>
          <select
            className="form-select"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            required
          >
            <option value="">-- Select Employee --</option>
            {employees.map((emp) => (
              <option key={emp.employeeId} value={emp.employeeId}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label>Date</label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label>Status</label>
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value === "true")}
          >
            <option value={true}>Present</option>
            <option value={false}>Absent</option>
          </select>
        </div>
        <button type="submit" className="btn btn-success">
          Save
        </button>
      </form>
    </div>
  );
}

export default AddAttendance;
