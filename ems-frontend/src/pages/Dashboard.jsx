import React,{useState,useEffect} from "react";
import api from "../api/axiosInstance";
import {
  LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell
} from "recharts";


function Dashboard() {
   const [stats, setStats] = useState({
    employees: 0,
    departments: 0,
    attendancesToday: 0,
    salariesThisMonth: 0,
  });
  const [hiringTrend, setHiringTrend] = useState([]);
  const [departmentGrowth, setDepartmentGrowth] = useState([]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [empRes, deptRes, attRes, salRes] = await Promise.all([
        api.get("/employee"),
        api.get("/departments"),
        api.get("/attendence"),
        api.get("/salaries"),
      ]);

      const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      const attendancesToday = attRes.data.filter(
        (a) => a.date.split("T")[0] === today
      ).length;

      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      const salariesThisMonth = salRes.data
        .filter((s) => {
          const date = new Date(s.effectiveFrom);
          return (
            date.getMonth() + 1 === currentMonth &&
            date.getFullYear() === currentYear
          );
        })
        .reduce((sum, s) => sum + s.netSalary, 0);

      setStats({
        employees: empRes.data.length,
        departments: deptRes.data.length,
        attendancesToday,
        salariesThisMonth,
      });

      const employees = empRes.data;
      const trend = {};
      employees.forEach((emp) => {
        const month = new Date(emp.joinDate).toLocaleString("default", {
          month: "short",
          year: "numeric",
        });
        trend[month] = (trend[month] || 0) + 1;
      });
      const trendData = Object.keys(trend).map((m) => ({
        month: m,
        hires: trend[m],
      }));
      setHiringTrend(trendData);

      // Department Growth (number of employees per dept)
      const growth = {};
      employees.forEach((emp) => {
        const dept = emp.department?.name || "Unknown";
        growth[dept] = (growth[dept] || 0) + 1;
      });
      const growthData = Object.keys(growth).map((d) => ({
        department: d,
        employees: growth[d],
      }));
      setDepartmentGrowth(growthData);

    } catch (error) {
      console.error("Error loading dashboard stats", error);
    }
  };

  

  return (
    <div className="container mt-4">
      <h2>Dashboard</h2>
      <div className="row">
        <div className="col-md-3">
          <div className="card text-center bg-primary text-white mb-3">
            <div className="card-body">
              <h5>Total Employees</h5>
              <h3>{stats.employees}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-center bg-success text-white mb-3">
            <div className="card-body">
              <h5>Departments</h5>
              <h3>{stats.departments}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-center bg-warning text-dark mb-3">
            <div className="card-body">
              <h5>Attendance Today</h5>
              <h3>{stats.attendancesToday}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-center bg-danger text-white mb-3">
            <div className="card-body">
              <h5>Salaries This Month</h5>
              <h3>₹{stats.salariesThisMonth}</h3>
            </div>
          </div>
        </div>
      </div>
      {/* <div className="row mt-4">
        <div className="col-md-6">
          <h5>Hiring Trend</h5>
          <LineChart width={500} height={300} data={hiringTrend}>
            <Line type="monotone" dataKey="hires" stroke="#8884d8" />
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
          </LineChart>
        </div>

        <div className="col-md-6">
          <h5>Department Growth</h5>
          <BarChart width={500} height={300} data={departmentGrowth}>
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="department" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="employees" fill="#82ca9d" />
          </BarChart>
        </div>
      </div> */}

    </div>
  );
}

export default Dashboard;
