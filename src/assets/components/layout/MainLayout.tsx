import { Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BadgeCheck,
  BookOpen,
  UserCog,
  BarChart3,
  Settings,
} from "lucide-react";

export default function MainLayout() {
  return (
    <div className="dashboard">

      <aside className="sidebar">

        <h2>TravelOS</h2>

        <ul>

          <Link to="/" className="menu-link">
            <li>
              <LayoutDashboard size={18} />
              Dashboard
            </li>
          </Link>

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

          <h2>TravelOS</h2>

          <strong>Waqar Ali</strong>

        </div>

        <div className="content">

          <Outlet />

        </div>

      </div>

    </div>
  );
}