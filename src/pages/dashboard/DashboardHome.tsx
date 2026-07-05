
import "./DashboardHome.css"; import { Link } from "react-router-dom"; 
import { LayoutDashboard, Users, BadgeCheck, BookOpen, UserCog, BarChart3, Settings, } 
from "lucide-react"; 

export default function DashboardHome() { 
  

  return ( 

<div className="dashboard">
  <aside className="sidebar">
    <h2>TravelOS</h2>
    <ul>
      <li>
        <LayoutDashboard size={18} />
        Dashboard 
      </li>
      <Link to="/customers" className="menu-link">
      <li>
        <Users size={18} />
        Customers 
      </li>
      </Link> 
      <Link to="/visa" className="menu-link">
      <li>
        <BadgeCheck size={18} />
        Visa 
      </li>
      </Link> 
      <Link to="/passport" className="menu-link">
      <li>
        <BookOpen size={18} />
        Passport 
      </li>
      </Link> 
      <Link to="/staff" className="menu-link">
      <li>
        <UserCog size={18} />
        Staff 
      </li>
      </Link> 
      <Link to="/reports" className="menu-link">
      <li>
        <BarChart3 size={18} />
        Reports 
      </li>
      </Link> 
      <Link to="/settings" className="menu-link">
      <li>
        <Settings size={18} />
        Settings 
      </li>
      </Link> 
    </ul>
  </aside>
  <div className="main">
    <div className="topbar">
      <h2>Dashboard</h2>
      <strong>Waqar Ali</strong> 
    </div>
    <div className="content">
      <h2>Welcome to TravelOS</h2>
      <div className="cards">
        <div className="card">
          <h3>Total Customers</h3>
          <h1>150</h1>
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
    </div>
  </div>
</div>
); }