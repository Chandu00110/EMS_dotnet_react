import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useNavigate, useParams } from "react-router-dom";

const EditEmployee = () => {
  const { id } = useParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    api.get("/departments").then((res) => setDepartments(res.data));
    api.get(`/Employee/${id}`).then((res) => {
      setName(res.data.name);
      setEmail(res.data.email);
      setDepartmentId(res.data.departmentId || "");
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/Employee/${id}`, { 
        employeeId:id, 
        name:name, 
        email:email, 
        departmentId:departmentId 
    });
      navigate("/emp");
    } catch (error) {
      console.error("Errorr updating employee", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Edit Employee</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Name</label>
          <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label>Email</label>
          <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label>Department</label>
          <select className="form-select" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} required>
            <option value="">-- Select Department --</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Update</button>
      </form>
    </div>
  );
}

export default EditEmployee