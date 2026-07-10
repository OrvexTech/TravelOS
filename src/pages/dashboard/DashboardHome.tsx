import "./DashboardHome.css";
import { Link } from "react-router-dom";

export default function DashboardHome() {
  const totalCustomers = JSON.parse(
    localStorage.getItem("customers") || "[]"
  ).length;

  return (
    <>
      <h2>Welcome to TravelOS</h2>

      <div className="cards">
        <div className="card">
          <h3>Total Customers</h3>
          <h1>{totalCustomers || 0}</h1>
          <small>+12 this month</small>
        </div>

        <div className="card">
          <h3>Pending Visas</h3>
          <h1>42</h1>
          <small>8 Urgent</small>
        </div>

        <div className="card">
          <h3>Passports</h3>
          <h1>28</h1>
          <small>5 Expiring Soon</small>
        </div>

        <div className="card">
          <h3>Staff Members</h3>
          <h1>8</h1>
          <small>All Active</small>
        </div>
      </div>

      <div className="dashboard-row">
        <div className="recent-card">
          <h3>Recent Visa Applications</h3>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Country</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Ali Khan</td>
                <td>Canada</td>
                <td>Pending</td>
              </tr>

              <tr>
                <td>Ahmed</td>
                <td>UK</td>
                <td>Approved</td>
              </tr>

              <tr>
                <td>Usman</td>
                <td>UAE</td>
                <td>Processing</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="quick-card">
          <h3>Quick Actions</h3>

          <Link to="/customers">
            <button>Add Customer</button>
          </Link>

          <Link to="/visa">
            <button>New Visa</button>
          </Link>

          <Link to="/passport">
            <button>New Passport</button>
          </Link>

          <Link to="/staff">
            <button>Add Staff</button>
          </Link>
        </div>
      </div>
    </>
  );
}