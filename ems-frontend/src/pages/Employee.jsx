import React, { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import Spinner from "../components/Spinner";
import AlertMessage from "../components/AlertMessage";
import { IoMdAdd } from "react-icons/io";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { GrDocumentPdf } from "react-icons/gr";

const Employee = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [loading, setLoading] = useState(true); // ⬅️ new state
  const [alert, setAlert] = useState({ message: "", type: "" });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const response = await api.get("/Employee");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees", error);
      setAlert({ message: "Error fetching employees", type: "danger" });
    } finally {
      setTimeout(() => {
        setLoading(false); // ⬅️ stop loading after a delay
      }, 500); // simulate a short delay for better UX
    }
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?"))
      return;
    try {
      await api.delete(`/Employee/${id}`);
      setAlert({ message: "Employee deleted successfully", type: "success" });
      loadEmployees(); // reload after delete
    } catch (error) {
      console.error("Error deleting employee", error);
      setAlert({ message: "Error deleting employee", type: "danger" });
    }
  };

  const downloadFile = async (endpoint, filename) => {
    try {
      const token = localStorage.getItem("token"); // you stored token at login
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
  const filtered = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.email.toLowerCase().includes(search.toLowerCase())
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
            <h5 className="mb-0">Employees</h5>

            <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-md-center gap-2">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ maxWidth: "250px" }} // 👈 limit width
              />

              <a href="/emp/add" className="btn btn-primary">
                <IoMdAdd fontSize={20} />
              </a>

              <button
                onClick={() =>
                  downloadFile("Employee/export/excel", "Employee.xlsx")
                }
                className="btn btn-success btn-sm"
              >
                <PiMicrosoftExcelLogoFill fontSize={25} />
              </button>
              <button
                onClick={() =>
                  downloadFile("Employee/export/pdf", "Employee.pdf")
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
                <th>Email</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((emp) => (
                <tr key={emp.employeeId}>
                  <td>{emp.employeeId}</td>
                  <td>{emp.name}</td>
                  <td>{emp.email}</td>
                  <td>{emp.department?.name || "N/A"}</td>
                  <td>
                    <a
                      href={`/emp/edit/${emp.employeeId}`}
                      className="btn btn-sm btn-warning me-2"
                    >
                      Edit
                    </a>
                    <button
                      onClick={() => deleteEmployee(emp.employeeId)}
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

export default Employee;
