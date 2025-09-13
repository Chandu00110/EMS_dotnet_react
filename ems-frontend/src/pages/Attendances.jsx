import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axiosInstance";
import Spinner from "../components/Spinner";
import AlertMessage from "../components/AlertMessage";
import { IoMdAdd } from "react-icons/io";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import { GrDocumentPdf } from "react-icons/gr";

const Attendances = () => {
  const [attendances, setAttendances] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [loading, setLoading] = useState(true); // ⬅️ new state
  const [alert, setAlert] = useState({ message: "", type: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attRes, empRes] = await Promise.all([
          api.get("/attendence"),
          api.get("/employee"),
        ]);
        setAttendances(attRes.data);
        setEmployees(empRes.data);
      } catch (error) {
        console.error("Error loading data", error);
        setAlert({ message: "Error fetching employees", type: "danger" });
      } finally {
        setTimeout(() => {
          setLoading(false); // ⬅️ stop loading after a delay
        }, 500); // simulate a short delay for better UX
      }
    };
    fetchData();
  }, []);

  const deleteAttendance = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await api.delete(`/attendence/${id}`);
      setAttendances((prev) => prev.filter((att) => att.attendanceId !== id));
      setAlert({ message: "Employee deleted successfully", type: "success" });
    } catch (error) {
      console.error("Error deleting attendance", error);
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

  // 🧠 Combined and memoized filtering
  const filteredAttendances = useMemo(() => {
    return attendances.filter((att) => {
      const employeeName = att.employee?.name?.toLowerCase() || "";
      const matchesSearch =
        search === "" || employeeName.includes(search.toLowerCase());
      const matchesEmployee =
        selectedEmployee === "" ||
        att.employeeId === parseInt(selectedEmployee);
      const matchesMonth =
        selectedMonth === "" ||
        new Date(att.date).getMonth() + 1 === parseInt(selectedMonth);
      return matchesSearch && matchesEmployee && matchesMonth;
    });
  }, [attendances, search, selectedEmployee, selectedMonth]);

  // 📑 Pagination logic
  const totalPages = Math.ceil(filteredAttendances.length / itemsPerPage);
  const paginatedAttendances = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAttendances.slice(start, start + itemsPerPage);
  }, [filteredAttendances, currentPage, itemsPerPage]);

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
            <h5 className="mb-0">Attendance</h5>

            <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-md-center gap-2">
              {/* 🔍 Filters */}
              <div className="row">
                <div className="col-md-4">
                  {/* <label>Search by Employee</label> */}
                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Search by name..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>

                <div className="col-md-4">
                  {/* <label>Filter by Employee</label> */}
                  <select
                    className="form-select"
                    value={selectedEmployee}
                    onChange={(e) => {
                      setSelectedEmployee(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">All Employees</option>
                    {employees.map((emp) => (
                      <option key={emp.employeeId} value={emp.employeeId}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  {/* <label>Filter by Month</label> */}
                  <select
                    className="form-select"
                    value={selectedMonth}
                    onChange={(e) => {
                      setSelectedMonth(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">All Months</option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(0, i).toLocaleString("default", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ➕ Add Button */}
              <a href="/attendances/add" className="btn btn-primary">
                +
              </a>

              <button
                onClick={() =>
                  downloadFile("Attendence/export/excel", "Attendence.xlsx")
                }
                className="btn btn-success btn-sm"
              >
                <PiMicrosoftExcelLogoFill fontSize={25} />
              </button>
              <button
                onClick={() =>
                  downloadFile("Attendence/export/pdf", "Attendence.pdf")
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
          {/* 📊 Table */}
          <table className="table table-striped table-bordered">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAttendances.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">
                    No records found.
                  </td>
                </tr>
              ) : (
                paginatedAttendances.map((att) => (
                  <tr key={att.attendanceId}>
                    <td>{att.attendanceId}</td>
                    <td>{att.employee?.name || "N/A"}</td>
                    <td>{new Date(att.date).toLocaleDateString()}</td>
                    <td>{att.isPresent ? "Present" : "Absent"}</td>
                    <td>
                      <a
                        href={`/attendances/edit/${att.attendanceId}`}
                        className="btn btn-sm btn-warning me-2"
                      >
                        Edit
                      </a>
                      <button
                        onClick={() => deleteAttendance(att.attendanceId)}
                        className="btn btn-sm btn-danger"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* 📑 Pagination Controls */}
          <nav className="d-flex justify-content-between align-items-center">
            <ul className="pagination mb-0">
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
            <div>
              <label className="form-label me-2">Items per page:</label>
              <select
                className="form-select w-auto d-inline"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                {[3, 5, 7, 10].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Attendances;
