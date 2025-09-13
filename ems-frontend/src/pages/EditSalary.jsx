import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useNavigate, useParams } from "react-router-dom";

const EditSalary = () => {
  const { id } = useParams();
  const [employeeId, setEmployeeId] = useState("");
  const [basicSalary, setBasicSalary] = useState("");
  const [allowances, setAllowances] = useState("");
  const [deductions, setDeductions] = useState("");
//   const [date, setDate] = useState("");
  const [employees, setEmployees] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    api.get("/Employee").then((res) => setEmployees(res.data));
    api.get(`/salaries/${id}`).then((res) => {
      setEmployeeId(res.data.employeeId);
      setBasicSalary(res.data.basicSalary);
      setAllowances(res.data.allowances);
      setDeductions(res.data.deductions);
    //   setDate(res.data.effectiveFrom.split("T")[0]); // format for input date
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/salaries/${id}`, { salaryId: id,employeeId:employeeId, basicSalary:basicSalary, allowances:allowances, deductions:deductions  });
      navigate("/salaries");
    } catch (error) {
      console.error("Error updating salary", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Edit Salary</h2>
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
              <option key={emp.employeeId} value={emp.employeeId}>{emp.name}</option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label>Basic Salary</label>
          <input
            type="number"
            className="form-control"
            value={basicSalary}
            onChange={(e) => setBasicSalary(e.target.value)}
            required
          />
          <label>Allowances</label>
          <input
            type="number"
            className="form-control"
            value={allowances}
            onChange={(e) => setAllowances(e.target.value)}
            required
          />
          <label>Deductions</label>
          <input
            type="number"
            className="form-control"
            value={deductions}
            onChange={(e) => setDeductions(e.target.value)}
            required
          />
          
        </div>
        {/* <div className="mb-3">
          <label>Date</label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div> */}
        <button type="submit" className="btn btn-primary">Update</button>
      </form>
    </div>
  );
}

export default EditSalary;
