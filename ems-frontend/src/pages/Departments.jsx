import React, { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import Spinner from "../components/Spinner";
import AlertMessage from "../components/AlertMessage";
import { IoMdAdd } from "react-icons/io";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { GrDocumentPdf } from "react-icons/gr";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [loading, setLoading] = useState(true); // ⬅️ new state
  const [alert, setAlert] = useState({ message: "", type: "" });

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments", error);
      setAlert({ message: "Error fetching employees", type: "danger" });
    } finally {
      setTimeout(() => {
        setLoading(false); // ⬅️ stop loading after a delay
      }, 500); // simulate a short delay for better UX
    }
  };

  const deleteDepartment = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department?"))
      return;
    try {
      await api.delete(`/departments/${id}`);
      setAlert({ message: "Employee deleted successfully", type: "success" });
      loadDepartments();
    } catch (error) {
      console.error("Error deleting department", error);
      setAlert({ message: "Error deleting employees", type: "danger" });
    }
  };

  const downloadFile = async (endpoint, filename) => {
    try {
      const response = await api.get(`https://localhost:7182/api/${endpoint}`, {
        responseType: "blob", // VERY IMPORTANT for file download
      });

      // Create a link and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Download failed", error);
    }
  };

  // 🔎 Search filter
  const filtered = departments.filter((dept) =>
    dept.name.toLowerCase().includes(search.toLowerCase())
  );

  // 📑 Pagination logic
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  if (loading) return <Spinner />; // ⬅️ show spinner while loading

  return (
    <div className="container mt-4">
      {/* ✅ Alert Messages */}
      <AlertMessage
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert({ message: "", type: "" })}
      />

      <div className="card shadow-sm">
        <div className="card-header">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2">
            <h5 className="mb-0">Departments</h5>

            <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-md-center gap-2">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ maxWidth: "250px" }} // 👈 limit width
              />

              <a href="/departments/add" className="btn btn-primary">
                <IoMdAdd />
              </a>
              <button
                onClick={() =>
                  downloadFile("Departments/export/excel", "Departments.xlsx")
                }
                className="btn btn-success btn-sm"
              >
                <PiMicrosoftExcelLogoFill fontSize={25} />
              </button>
              <button
                onClick={() =>
                  downloadFile("Departments/export/pdf", "Departments.pdf")
                }
                className="btn btn-danger btn-sm"
              >
                <GrDocumentPdf fontSize={25} />
              </button>
            </div>
          </div>
        </div>
        <div className="card-body">
          {/* Search + Dropdown + Table + Pagination here */}
          <table className="table table-striped table-bordered">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((dept) => (
                <tr key={dept.id}>
                  <td>{dept.id}</td>
                  <td>{dept.name}</td>
                  <td>
                    <a
                      href={`/departments/edit/${dept.id}`}
                      className="btn btn-sm btn-warning me-2"
                    >
                      Edit
                    </a>
                    <button
                      onClick={() => deleteDepartment(dept.id)}
                      className="btn btn-sm btn-danger"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* 📑 Pagination */}
          <nav className="d-flex justify-content-between align-items-center">
            <ul className="pagination">
              {Array.from({ length: totalPages }, (_, i) => (
                <li
                  key={i}
                  className={`page-item ${
                    currentPage === i + 1 ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ul>
            <div className="">
              <label className="form-label me-2">Items per page:</label>
              <select
                className="form-select w-auto d-inline"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1); // reset to first page when page size changes
                }}
              >
                <option value={3}>3</option>
                <option value={5}>5</option>
                <option value={7}>7</option>
                <option value={10}>10</option>
              </select>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Departments;
