import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import { useNavigate, useParams } from "react-router-dom";

const EditDepartment = () => {
  const { id } = useParams();
  const [name, setName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/departments/${id}`).then((res) => {
      setName(res.data.name);
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/departments/${id}`, { id, name });
      navigate("/departments");
    } catch (error) {
      console.error("Error updating department", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Edit Department</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Department Name</label>
          <input
            type="text"
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">Update</button>
      </form>
    </div>
  );
}

export default EditDepartment;
