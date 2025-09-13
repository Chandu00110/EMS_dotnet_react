import './App.css';
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employee from './pages/Employee';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';
import Departments from "./pages/Departments";
import AddDepartments from "./pages/AddDepartments";
import EditDepartment from "./pages/EditDepartment";
import Salaries from "./pages/Salaries";
import AddSalary from "./pages/AddSalary";
import EditSalary from "./pages/EditSalary";
import Attendances from "./pages/Attendances";
import AddAttendance from "./pages/AddAttendance";
import EditAttendance from "./pages/EditAttendance";
import Navbar from './components/Navbar';

function PrivateRoute({children}) {
  const token = localStorage.getItem("token");
  return token ? children : <Login />;  
}

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/emp" element={<PrivateRoute><Employee /></PrivateRoute>} />
        <Route path="/emp/add" element={<PrivateRoute><AddEmployee /></PrivateRoute>} />
        <Route path="/emp/edit/:id" element={<PrivateRoute><EditEmployee /></PrivateRoute>} />
        <Route path="/departments" element={<PrivateRoute><Departments /></PrivateRoute>} />
        <Route path="/departments/add" element={<PrivateRoute><AddDepartments /></PrivateRoute>} />
        <Route path="/departments/edit/:id" element={<PrivateRoute><EditDepartment /></PrivateRoute>} />
        <Route path="/salaries" element={<PrivateRoute><Salaries /></PrivateRoute>} />
        <Route path="/salaries/add" element={<PrivateRoute><AddSalary /></PrivateRoute>} />
        <Route path="/salaries/edit/:id" element={<PrivateRoute><EditSalary /></PrivateRoute>} />
        <Route path="/attendances" element={<PrivateRoute><Attendances /></PrivateRoute>} />
        <Route path="/attendances/add" element={<PrivateRoute><AddAttendance /></PrivateRoute>} />
        <Route path="/attendances/edit/:id" element={<PrivateRoute><EditAttendance /></PrivateRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
