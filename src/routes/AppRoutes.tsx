import { Routes, Route } from "react-router-dom";
import MainLayout from "../assets/components/layout/MainLayout";

import DashboardHome from "../pages/dashboard/DashboardHome";
import Customers from "../pages/customers/Customers";
import Visa from "../pages/visa/Visa";
import Passport from "../pages/passport/Passport";
import Documents from "../pages/documents/Documents";
import Staff from "../pages/staff/Staff";
import Reports from "../pages/reports/Reports";
import Settings from "../pages/settings/Settings";

export default function AppRoutes() {
  return (
    <Routes>

      <Route element={<MainLayout />}>

        <Route path="/" element={<DashboardHome />} />

        <Route path="/customers" element={<Customers />} />

        <Route path="/visa" element={<Visa />} />

        <Route path="/passport" element={<Passport />} />

        <Route path="/documents" element={<Documents />} />

        <Route path="/staff" element={<Staff />} />

        <Route path="/reports" element={<Reports />} />

        <Route path="/settings" element={<Settings />} />

      </Route>

    </Routes>
  );
}