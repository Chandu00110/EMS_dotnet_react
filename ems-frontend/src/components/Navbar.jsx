import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem("token"); // check login state
  const role = localStorage.getItem("role");   // optional, if you want role-based menus

  const getNavLinkClass = (path) =>
    location.pathname === path ? "nav-link active" : "nav-link";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/"); // redirect to login page
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">EMS</Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {token && (
              <>
                <li className="nav-item">
                  <Link className={getNavLinkClass("/dashboard")} to="/dashboard">Dashboard</Link>
                </li>
                <li className="nav-item">
                  <Link className={getNavLinkClass("/emp")} to="/emp">Employees</Link>
                </li>
                <li className="nav-item">
                  <Link className={getNavLinkClass("/departments")} to="/departments">Departments</Link>
                </li>
                <li className="nav-item">
                  <Link className={getNavLinkClass("/salaries")} to="/salaries">Salaries</Link>
                </li>
                <li className="nav-item">
                  <Link className={getNavLinkClass("/attendances")} to="/attendances">Attendance</Link>
                </li>
              </>
            )}
          </ul>
          <ul className="navbar-nav">
            {token ? (
              <li className="nav-item">
                <button className="btn btn-outline-light ms-auto" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            ) : (
              <li className="nav-item">
                <Link className={getNavLinkClass("/")} to="/">Login</Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
