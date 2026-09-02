import "./DashboardHome.css";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

import {
  Users,
  Ticket,
  BadgeCheck,
  BookOpen,
  UserCog,
  TrendingUp,
  TrendingDown,
  Wallet,
  FileText,
  DatabaseBackup,
  FileSpreadsheet,
  Receipt,
  Plus,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

type AnyRecord = Record<string, any>;


function getStorageData(key: string): AnyRecord[] {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Dashboard: failed to load ${key}`, error);
    return [];
  }
}

function formatPKR(value: number) {
  return `PKR ${Number(value || 0).toLocaleString()}`;
}

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getRecordDate(item: AnyRecord) {
  return (
    item.createdAt ||
    item.created_at ||
    item.date ||
    item.createdDate ||
    ""
  );
}

function getRecordTime(item: AnyRecord) {
  const value = getRecordDate(item);

  if (!value) {
    return 0;
  }

  const time = new Date(value).getTime();

  return Number.isNaN(time) ? 0 : time;
}

function escapeHtml(value: any) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function downloadFile(
  content: string,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([content], {
    type: mimeType,
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export default function DashboardHome() {
  // =========================================================
  // DATA
  // =========================================================

  const [dataVersion, setDataVersion] = useState(0);

  const [selectedDate, setSelectedDate] =
    useState<Date>(new Date());

  useEffect(() => {
    const refreshDashboard = () => {
      setDataVersion((value) => value + 1);
    };

    window.addEventListener(
      "storage",
      refreshDashboard
    );

    window.addEventListener(
      "travelos-data-updated",
      refreshDashboard
    );

    return () => {
      window.removeEventListener(
        "storage",
        refreshDashboard
      );

      window.removeEventListener(
        "travelos-data-updated",
        refreshDashboard
      );
    };
  }, []);

  const customers = useMemo(
    () => getStorageData("customers"),
    [dataVersion]
  );

  const tickets = useMemo(
    () => getStorageData("tickets"),
    [dataVersion]
  );

  const visas = useMemo(
    () => getStorageData("visas"),
    [dataVersion]
  );

  const passports = useMemo(
    () => getStorageData("passports"),
    [dataVersion]
  );

  const staff = useMemo(
    () => getStorageData("staff"),
    [dataVersion]
  );

  // =========================================================
  // TOTAL COUNTS
  // =========================================================

  const totalCustomers = customers.length;
  const totalTickets = tickets.length;
  const totalVisas = visas.length;
  const totalPassports = passports.length;
  const totalStaff = staff.length;

  // =========================================================
  // TICKET FINANCIALS
  // =========================================================

  const ticketBuying = tickets.reduce(
    (sum: number, item: AnyRecord) =>
      sum + Number(item.buying || 0),
    0
  );

  const ticketSelling = tickets.reduce(
    (sum: number, item: AnyRecord) =>
      sum + Number(item.selling || 0),
    0
  );

  // =========================================================
  // VISA FINANCIALS
  // =========================================================

  const visaBuying = visas.reduce(
    (sum: number, item: AnyRecord) =>
      sum + Number(
        item.cost ??
        item.buying ??
        0
      ),
    0
  );

  const visaSelling = visas.reduce(
    (sum: number, item: AnyRecord) =>
      sum + Number(item.selling || 0),
    0
  );

  // =========================================================
  // OVERALL FINANCIALS
  // =========================================================

  const totalBuying =
    ticketBuying + visaBuying;

  const totalSelling =
    ticketSelling + visaSelling;

  const totalProfit =
    totalSelling - totalBuying;

  // =========================================================
  // CURRENT MONTH
  // =========================================================

  const now = new Date();

  const currentMonth =
    now.getMonth();

  const currentYear =
    now.getFullYear();

  const monthlyTickets = tickets.filter(
    (item: AnyRecord) => {
      const dateValue = getRecordDate(item);

      if (!dateValue) {
        return false;
      }

      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) {
        return false;
      }

      return (
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      );
    }
  );

  const monthlyVisas = visas.filter(
    (item: AnyRecord) => {
      const dateValue = getRecordDate(item);

      if (!dateValue) {
        return false;
      }

      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) {
        return false;
      }

      return (
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
      );
    }
  );

  // =========================================================
  // MONTHLY FINANCIALS
  // =========================================================

  const monthlyBuying =
    monthlyTickets.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.buying || 0),
      0
    ) +
    monthlyVisas.reduce(
      (sum: number, item: AnyRecord) =>
        sum +
        Number(
          item.cost ??
          item.buying ??
          0
        ),
      0
    );

  const monthlySelling =
    monthlyTickets.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.selling || 0),
      0
    ) +
    monthlyVisas.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.selling || 0),
      0
    );

  const monthlyProfit =
    monthlySelling - monthlyBuying;

  // =========================================================
  // SELECTED DATE STATISTICS
  // =========================================================

  const selectedDateKey =
    getLocalDateKey(selectedDate);

  const selectedTickets =
    tickets.filter(
      (item: AnyRecord) => {
        const dateValue =
          getRecordDate(item);

        if (!dateValue) {
          return false;
        }

        return (
          getLocalDateKey(
            new Date(dateValue)
          ) === selectedDateKey
        );
      }
    );

  const selectedVisas =
    visas.filter(
      (item: AnyRecord) => {
        const dateValue =
          getRecordDate(item);

        if (!dateValue) {
          return false;
        }

        return (
          getLocalDateKey(
            new Date(dateValue)
          ) === selectedDateKey
        );
      }
    );

  const selectedRevenue =
    selectedTickets.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.selling || 0),
      0
    ) +
    selectedVisas.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.selling || 0),
      0
    );

  const selectedProfit =
    selectedTickets.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.profit || 0),
      0
    ) +
    selectedVisas.reduce(
      (sum: number, item: AnyRecord) =>
        sum + Number(item.profit || 0),
      0
    );

  // =========================================================
  // RECENT ACTIVITY
  // =========================================================

  const recentActivity = useMemo(() => {
    return [
      ...tickets.map((item: AnyRecord) => ({
        id:
          item.id ||
          item.invoiceNo ||
          Math.random(),

        type: "Ticket",

        customer:
          item.passenger ||
          item.customerName ||
          "-",

        status:
          item.status ||
          "-",

        selling:
          Number(item.selling || 0),

        profit:
          Number(item.profit || 0),

        createdAt:
          getRecordDate(item),
      })),

      ...visas.map((item: AnyRecord) => ({
        id:
          item.id ||
          item.invoiceNo ||
          Math.random(),

        type: "Visa",

        customer:
          item.customerName ||
          item.passenger ||
          "-",

        status:
          item.status ||
          "-",

        selling:
          Number(item.selling || 0),

        profit:
          Number(item.profit || 0),

        createdAt:
          getRecordDate(item),
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 10);
  }, [tickets, visas]);

  // =========================================================
  // INVOICE HISTORY
  // =========================================================

  const invoiceHistory = useMemo(() => {
    return [
      ...tickets.map((item: AnyRecord) => ({
        id:
          item.id ||
          item.invoiceNo ||
          Math.random(),

        invoice:
          item.invoiceNo ||
          "-",

        type: "Ticket",

        customer:
          item.passenger ||
          item.customerName ||
          "-",

        buying:
          Number(item.buying || 0),

        selling:
          Number(item.selling || 0),

        profit:
          Number(item.profit || 0),

        createdAt:
          getRecordDate(item),
      })),

      ...visas.map((item: AnyRecord) => ({
        id:
          item.id ||
          item.invoiceNo ||
          Math.random(),

        invoice:
          item.invoiceNo ||
          "-",

        type: "Visa",

        customer:
          item.customerName ||
          item.passenger ||
          "-",

        buying:
          Number(
            item.cost ??
            item.buying ??
            0
          ),

        selling:
          Number(item.selling || 0),

        profit:
          Number(item.profit || 0),

        createdAt:
          getRecordDate(item),
      })),
    ]
      .sort(
        (a, b) =>
          getRecordTime(b) -
          getRecordTime(a)
      )
      .slice(0, 15);
  }, [tickets, visas]);

  // =========================================================
  // TOP CUSTOMERS
  // =========================================================

  const topCustomers = useMemo(() => {
    const map: Record<string, number> = {};

    [...tickets, ...visas].forEach(
      (item: AnyRecord) => {
        const name =
          item.passenger ||
          item.customerName ||
          "Unknown";

        map[name] =
          (map[name] || 0) + 1;
      }
    );

    return Object.entries(map)
      .sort(
        (a, b) =>
          b[1] - a[1]
      )
      .slice(0, 5);
  }, [tickets, visas]);

  // =========================================================
  // TOP AIRLINES
  // =========================================================

  const topAirlines = useMemo(() => {
    const map: Record<string, number> = {};

    tickets.forEach(
      (item: AnyRecord) => {
        const airline =
          item.airline;

        if (!airline) {
          return;
        }

        map[airline] =
          (map[airline] || 0) + 1;
      }
    );

    return Object.entries(map)
      .sort(
        (a, b) =>
          b[1] - a[1]
      )
      .slice(0, 5);
  }, [tickets]);

  // =========================================================
  // TOP COUNTRIES
  // =========================================================

  const topCountries = useMemo(() => {
    const map: Record<string, number> = {};

    [...tickets, ...visas].forEach(
      (item: AnyRecord) => {
        const country =
          item.country ||
          item.to ||
          item.destination ||
          "Unknown";

        map[country] =
          (map[country] || 0) + 1;
      }
    );

    return Object.entries(map)
      .sort(
        (a, b) =>
          b[1] - a[1]
      )
      .slice(0, 5);
  }, [tickets, visas]);

  // =========================================================
  // NOTIFICATIONS / ALERT COUNTS
  // =========================================================

  const pendingVisas =
    visas.filter(
      (item: AnyRecord) =>
        item.status === "Pending"
    ).length;

  const pendingPayments =
    [
      ...tickets,
      ...visas,
    ].filter(
      (item: AnyRecord) =>
        item.paymentStatus ===
        "Pending"
    ).length;

  const expiringPassports =
    passports.filter(
      (item: AnyRecord) => {
        if (!item.expiryDate) {
          return false;
        }

        const expiry =
          new Date(item.expiryDate);

        const today =
          new Date();

        const difference =
          (
            expiry.getTime() -
            today.getTime()
          ) /
          (1000 * 60 * 60 * 24);

        return (
          difference >= 0 &&
          difference <= 30
        );
      }
    ).length;

  const ticketsWithoutProfit =
    tickets.filter(
      (item: AnyRecord) =>
        Number(item.profit || 0) <= 0
    ).length;

  const visasWithoutProfit =
    visas.filter(
      (item: AnyRecord) =>
        Number(item.profit || 0) <= 0
    ).length;

  // =========================================================
  // CHART
  // =========================================================

  const chartData = [
    {
      name: "Buying",
      amount: monthlyBuying,
    },

    {
      name: "Selling",
      amount: monthlySelling,
    },

    {
      name: "Profit",
      amount: monthlyProfit,
    },
  ];

  // =========================================================
  // BACKUP
  // =========================================================

  const handleBackupData = () => {
    try {
      const backup: Record<
        string,
        any
      > = {};

      Object.keys(localStorage).forEach(
        (key) => {
          try {
            backup[key] =
              JSON.parse(
                localStorage.getItem(
                  key
                ) || "null"
              );
          } catch {
            backup[key] =
              localStorage.getItem(
                key
              );
          }
        }
      );

      const backupPackage = {
        application:
          "TravelOS",

        version:
          "1.0",

        backupDate:
          new Date().toISOString(),

        data: backup,
      };

      const filename =
        `TravelOS-Backup-${getLocalDateKey(
          new Date()
        )}.json`;

      downloadFile(
        JSON.stringify(
          backupPackage,
          null,
          2
        ),
        filename,
        "application/json"
      );

      alert(
        "Backup downloaded successfully."
      );
    } catch (error) {
      console.error(
        "Backup error:",
        error
      );

      alert(
        "Unable to create backup."
      );
    }
  };

  // =========================================================
  // MONTHLY PDF
  // =========================================================

  const handleDownloadMonthlyReport =
    () => {
      const monthName =
        new Date(
          currentYear,
          currentMonth,
          1
        ).toLocaleString(
          "en-US",
          {
            month: "long",
          }
        );

      const reportWindow =
        window.open(
          "",
          "_blank",
          "width=1000,height=800"
        );

      if (!reportWindow) {
        alert(
          "Please allow pop-ups for TravelOS."
        );

        return;
      }

      reportWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>TravelOS Monthly Report</title>

          <style>
            * {
              box-sizing: border-box;
            }

            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              color: #111827;
              background: white;
            }

            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 3px solid #2563eb;
              padding-bottom: 18px;
              margin-bottom: 30px;
            }

            .brand {
              font-size: 30px;
              font-weight: 700;
              color: #2563eb;
            }

            .title {
              font-size: 24px;
              font-weight: 700;
              margin-top: 5px;
            }

            .date {
              color: #6b7280;
              font-size: 13px;
            }

            .grid {
              display: grid;
              grid-template-columns:
                repeat(3, 1fr);
              gap: 15px;
              margin-bottom: 30px;
            }

            .box {
              border: 1px solid #e5e7eb;
              border-radius: 10px;
              padding: 18px;
              background: #f8fafc;
            }

            .box h4 {
              margin: 0 0 8px;
              color: #64748b;
              font-size: 13px;
            }

            .box h2 {
              margin: 0;
              font-size: 21px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 25px;
            }

            th,
            td {
              border: 1px solid #e5e7eb;
              padding: 10px;
              text-align: left;
              font-size: 12px;
            }

            th {
              background: #eff6ff;
              color: #1e3a8a;
            }

            .footer {
              margin-top: 40px;
              padding-top: 15px;
              border-top: 1px solid #e5e7eb;
              font-size: 11px;
              color: #6b7280;
              text-align: center;
            }

            @media print {
              body {
                padding: 20px;
              }
            }
          </style>
        </head>

        <body>

          <div class="header">

            <div>
              <div class="brand">
                TravelOS
              </div>

              <div class="title">
                Monthly Business Report
              </div>

              <div class="date">
                ${monthName} ${currentYear}
              </div>
            </div>

            <div>
              Generated:
              ${new Date().toLocaleDateString()}
            </div>

          </div>

          <div class="grid">

            <div class="box">
              <h4>Total Buying</h4>
              <h2>
                ${escapeHtml(
                  formatPKR(monthlyBuying)
                )}
              </h2>
            </div>

            <div class="box">
              <h4>Total Selling</h4>
              <h2>
                ${escapeHtml(
                  formatPKR(monthlySelling)
                )}
              </h2>
            </div>

            <div class="box">
              <h4>Net Profit</h4>
              <h2>
                ${escapeHtml(
                  formatPKR(monthlyProfit)
                )}
              </h2>
            </div>

            <div class="box">
              <h4>Tickets</h4>
              <h2>
                ${monthlyTickets.length}
              </h2>
            </div>

            <div class="box">
              <h4>Visas</h4>
              <h2>
                ${monthlyVisas.length}
              </h2>
            </div>

            <div class="box">
              <h4>Total Transactions</h4>
              <h2>
                ${
                  monthlyTickets.length +
                  monthlyVisas.length
                }
              </h2>
            </div>

          </div>

          <h3>Invoice History</h3>

          <table>

            <thead>
              <tr>
                <th>Invoice</th>
                <th>Type</th>
                <th>Customer</th>
                <th>Buying</th>
                <th>Selling</th>
                <th>Profit</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              ${
                invoiceHistory.length
                  ? invoiceHistory
                      .map(
                        (item) => `
                          <tr>
                            <td>
                              ${escapeHtml(
                                item.invoice
                              )}
                            </td>

                            <td>
                              ${escapeHtml(
                                item.type
                              )}
                            </td>

                            <td>
                              ${escapeHtml(
                                item.customer
                              )}
                            </td>

                            <td>
                              ${escapeHtml(
                                formatPKR(
                                  item.buying
                                )
                              )}
                            </td>

                            <td>
                              ${escapeHtml(
                                formatPKR(
                                  item.selling
                                )
                              )}
                            </td>

                            <td>
                              ${escapeHtml(
                                formatPKR(
                                  item.profit
                                )
                              )}
                            </td>

                            <td>
                              ${
                                item.createdAt
                                  ? new Date(
                                      item.createdAt
                                    ).toLocaleDateString()
                                  : "-"
                              }
                            </td>
                          </tr>
                        `
                      )
                      .join("")
                  : `
                      <tr>
                        <td colspan="7">
                          No transactions found.
                        </td>
                      </tr>
                    `
              }

            </tbody>

          </table>

          <div class="footer">
            TravelOS — Monthly Business Report
          </div>

        </body>
        </html>
      `);

      reportWindow.document.close();

      reportWindow.focus();

      setTimeout(() => {
        reportWindow.print();
      }, 500);
    };

  // =========================================================
  // MONTHLY EXCEL
  // =========================================================

  const handleDownloadExcel = () => {
    try {
      const monthName =
        new Date(
          currentYear,
          currentMonth,
          1
        ).toLocaleString(
          "en-US",
          {
            month: "long",
          }
        );

      const rows =
        invoiceHistory
          .map(
            (item) => `
              <tr>
                <td>${escapeHtml(
                  item.invoice
                )}</td>

                <td>${escapeHtml(
                  item.type
                )}</td>

                <td>${escapeHtml(
                  item.customer
                )}</td>

                <td>${item.buying}</td>

                <td>${item.selling}</td>

                <td>${item.profit}</td>

                <td>${
                  item.createdAt
                    ? new Date(
                        item.createdAt
                      ).toLocaleDateString()
                    : "-"
                }</td>
              </tr>
            `
          )
          .join("");

      const excelContent = `
        <html>
          <head>
            <meta charset="UTF-8">

            <style>
              table {
                border-collapse: collapse;
              }

              th {
                background: #2563eb;
                color: white;
                font-weight: bold;
              }

              th,
              td {
                border: 1px solid #cccccc;
                padding: 8px;
              }
            </style>
          </head>

          <body>

            <h2>
              TravelOS Monthly Business Report
            </h2>

            <h3>
              ${monthName} ${currentYear}
            </h3>

            <p>
              Total Buying:
              ${monthlyBuying}
            </p>

            <p>
              Total Selling:
              ${monthlySelling}
            </p>

            <p>
              Net Profit:
              ${monthlyProfit}
            </p>

            <table>

              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Type</th>
                  <th>Customer</th>
                  <th>Buying</th>
                  <th>Selling</th>
                  <th>Profit</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                ${
                  rows ||
                  `
                    <tr>
                      <td colspan="7">
                        No transactions found.
                      </td>
                    </tr>
                  `
                }
              </tbody>

            </table>

          </body>
        </html>
      `;

      const filename =
        `TravelOS-${monthName}-${currentYear}.xls`;

      downloadFile(
        excelContent,
        filename,
        "application/vnd.ms-excel"
      );

      alert(
        "Monthly Excel report downloaded successfully."
      );
    } catch (error) {
      console.error(
        "Excel export error:",
        error
      );

      alert(
        "Unable to create Excel report."
      );
    }
  };

  // =========================================================
  // CARD COMPONENT
  // =========================================================

  const StatCard = ({
    icon,
    title,
    value,
    subtitle,
  }: {
    icon: React.ReactNode;
    title: string;
    value: string | number;
    subtitle?: string;
  }) => (
    <div className="dashboard-stat-card">

      <div className="stat-icon">
        {icon}
      </div>

      <div className="stat-content">

        <span className="stat-title">
          {title}
        </span>

        <strong className="stat-value">
          {value}
        </strong>

        {subtitle && (
          <span className="stat-subtitle">
            {subtitle}
          </span>
        )}

      </div>

    </div>
  );

  // =========================================================
  // RETURN
  // =========================================================

  return (
    <div className="dashboard-container">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="dashboard-header">

        <div>
          <h1 className="dashboard-title">
            TravelOS Dashboard
          </h1>

          <p className="dashboard-subtitle">
            Business overview and performance
          </p>
        </div>

        <div className="dashboard-date">
          <CalendarDays size={18} />

          {new Date().toLocaleDateString(
            "en-US",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }
          )}
        </div>

      </div>

      {/* ================================================= */}
      {/* MAIN STATS */}
      {/* ================================================= */}

      <div className="dashboard-stats">

        <StatCard
          icon={<Users size={21} />}
          title="Total Customers"
          value={totalCustomers}
        />

        <StatCard
          icon={<Ticket size={21} />}
          title="Total Tickets"
          value={totalTickets}
        />

        <StatCard
          icon={<BadgeCheck size={21} />}
          title="Total Visas"
          value={totalVisas}
        />

        <StatCard
          icon={<BookOpen size={21} />}
          title="Passports"
          value={totalPassports}
        />

        <StatCard
          icon={<UserCog size={21} />}
          title="Staff Members"
          value={totalStaff}
        />

        <StatCard
          icon={<Wallet size={21} />}
          title="Total Buying"
          value={formatPKR(totalBuying)}
        />

        <StatCard
          icon={<TrendingUp size={21} />}
          title="Total Selling"
          value={formatPKR(totalSelling)}
        />

        <StatCard
          icon={<TrendingUp size={21} />}
          title="Net Profit"
          value={formatPKR(totalProfit)}
        />

      </div>

      {/* ================================================= */}
      {/* MONTHLY OVERVIEW + QUICK SUMMARY */}
      {/* ================================================= */}

      <div className="dashboard-two-column">

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>
              <h3>
                Monthly Business Overview
              </h3>

              <p>
                Current month financial performance
              </p>
            </div>

            <TrendingUp size={21} />

          </div>

          <div className="monthly-summary">

            <div className="summary-item">
              <span>Buying</span>
              <strong>
                {formatPKR(monthlyBuying)}
              </strong>
            </div>

            <div className="summary-item">
              <span>Selling</span>
              <strong>
                {formatPKR(monthlySelling)}
              </strong>
            </div>

            <div className="summary-item">
              <span>Profit</span>
              <strong>
                {formatPKR(monthlyProfit)}
              </strong>
            </div>

            <div className="summary-item">
              <span>Transactions</span>
              <strong>
                {
                  monthlyTickets.length +
                  monthlyVisas.length
                }
              </strong>
            </div>

          </div>

          <div className="chart-container">

            <ResponsiveContainer
              width="100%"
              height={320}
            >
              <BarChart
                data={chartData}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                />

                <YAxis />

                <Tooltip
                  formatter={(value: any) =>
                    formatPKR(
                      Number(value || 0)
                    )
                  }
                />

                <Bar
                  dataKey="amount"
                  fill="#2563eb"
                  radius={[
                    8,
                    8,
                    0,
                    0,
                  ]}
                />

              </BarChart>
            </ResponsiveContainer>

          </div>

        </div>

        {/* ================================================= */}
        {/* QUICK ACTIONS */}
        {/* ================================================= */}

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>
              <h3>
                Quick Actions
              </h3>

              <p>
                Frequently used operations
              </p>
            </div>

            <Plus size={21} />

          </div>

          <div className="quick-actions">

            <Link
              to="/customers"
              className="quick-action"
            >
              <Users size={19} />
              <span>Add Customer</span>
            </Link>

            <Link
              to="/visa"
              className="quick-action"
            >
              <BadgeCheck size={19} />
              <span>New Visa</span>
            </Link>

            <Link
              to="/tickets"
              className="quick-action"
            >
              <Ticket size={19} />
              <span>New Ticket</span>
            </Link>

            <Link
              to="/passport"
              className="quick-action"
            >
              <BookOpen size={19} />
              <span>New Passport</span>
            </Link>

            <Link
              to="/staff"
              className="quick-action"
            >
              <UserCog size={19} />
              <span>Add Staff</span>
            </Link>

            <Link
              to="/invoices"
              className="quick-action primary"
            >
              <Receipt size={19} />
              <span>Create Invoice</span>
            </Link>

            <button
              className="quick-action"
              onClick={handleBackupData}
            >
              <DatabaseBackup size={19} />
              <span>Backup Data</span>
            </button>

            <button
              className="quick-action"
              onClick={
                handleDownloadMonthlyReport
              }
            >
              <FileText size={19} />
              <span>Monthly PDF</span>
            </button>

            <button
              className="quick-action"
              onClick={
                handleDownloadExcel
              }
            >
              <FileSpreadsheet size={19} />
              <span>Monthly Excel</span>
            </button>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* RECENT ACTIVITY */}
      {/* ================================================= */}

      <div className="dashboard-panel">

        <div className="panel-header">

          <div>
            <h3>
              Recent Activity
            </h3>

            <p>
              Latest ticket and visa transactions
            </p>
          </div>

          <Link
            to="/reports"
            className="view-all"
          >
            View Reports
          </Link>

        </div>

        <div className="table-wrapper">

          <table className="dashboard-table">

            <thead>
              <tr>
                <th>Type</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Selling</th>
                <th>Profit</th>
              </tr>
            </thead>

            <tbody>

              {recentActivity.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="empty-state"
                  >
                    No recent activity available.
                  </td>
                </tr>
              ) : (
                recentActivity.map(
                  (item) => (
                    <tr key={item.id}>

                      <td>
                        <span className="type-badge">
                          {item.type}
                        </span>
                      </td>

                      <td>
                        {item.customer}
                      </td>

                      <td>
                        <span className="status-badge">
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {formatPKR(
                          item.selling
                        )}
                      </td>

                      <td>
                        {formatPKR(
                          item.profit
                        )}
                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ================================================= */}
      {/* INVOICE HISTORY */}
      {/* ================================================= */}

      <div className="dashboard-panel">

        <div className="panel-header">

          <div>
            <h3>
              Invoice History
            </h3>

            <p>
              Latest invoices and transaction records
            </p>
          </div>

          <Link
            to="/invoices"
            className="view-all"
          >
            View Invoices
          </Link>

        </div>

        <div className="table-wrapper">

          <table className="dashboard-table">

            <thead>
              <tr>
                <th>Invoice</th>
                <th>Type</th>
                <th>Customer</th>
                <th>Buying</th>
                <th>Selling</th>
                <th>Profit</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              {invoiceHistory.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="empty-state"
                  >
                    No invoice history available.
                  </td>
                </tr>
              ) : (
                invoiceHistory.map(
                  (item) => (
                    <tr key={item.id}>

                      <td>
                        <strong>
                          {item.invoice}
                        </strong>
                      </td>

                      <td>
                        {item.type}
                      </td>

                      <td>
                        {item.customer}
                      </td>

                      <td>
                        {formatPKR(
                          item.buying
                        )}
                      </td>

                      <td>
                        {formatPKR(
                          item.selling
                        )}
                      </td>

                      <td>
                        {formatPKR(
                          item.profit
                        )}
                      </td>

                      <td>
                        {item.createdAt
                          ? new Date(
                              item.createdAt
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ================================================= */}
      {/* ANALYTICS */}
      {/* ================================================= */}

      <div className="dashboard-two-column">

        {/* TOP CUSTOMERS */}

        <div className="dashboard-panel">

          <div className="panel-header">
            <div>
              <h3>
                Top Customers
              </h3>

              <p>
                Most active customers
              </p>
            </div>
          </div>

          <div className="ranking-list">

            {topCustomers.length === 0 ? (
              <div className="empty-inline">
                No customer data available.
              </div>
            ) : (
              topCustomers.map(
                ([name, total], index) => (
                  <div
                    className="ranking-item"
                    key={name}
                  >

                    <span className="rank">
                      {index + 1}
                    </span>

                    <span className="ranking-name">
                      {name}
                    </span>

                    <strong>
                      {total}
                    </strong>

                  </div>
                )
              )
            )}

          </div>

        </div>

        {/* TOP AIRLINES */}

        <div className="dashboard-panel">

          <div className="panel-header">
            <div>
              <h3>
                Top Airlines
              </h3>

              <p>
                Most used airlines
              </p>
            </div>
          </div>

          <div className="ranking-list">

            {topAirlines.length === 0 ? (
              <div className="empty-inline">
                No airline data available.
              </div>
            ) : (
              topAirlines.map(
                ([airline, total], index) => (
                  <div
                    className="ranking-item"
                    key={airline}
                  >

                    <span className="rank">
                      {index + 1}
                    </span>

                    <span className="ranking-name">
                      {airline}
                    </span>

                    <strong>
                      {total}
                    </strong>

                  </div>
                )
              )
            )}

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* COUNTRY + CALENDAR */}
      {/* ================================================= */}

      <div className="dashboard-two-column">

        {/* COUNTRIES */}

        <div className="dashboard-panel">

          <div className="panel-header">
            <div>
              <h3>
                Top Countries
              </h3>

              <p>
                Most active destinations
              </p>
            </div>
          </div>

          <div className="ranking-list">

            {topCountries.length === 0 ? (
              <div className="empty-inline">
                No country data available.
              </div>
            ) : (
              topCountries.map(
                ([country, total], index) => (
                  <div
                    className="ranking-item"
                    key={country}
                  >

                    <span className="rank">
                      {index + 1}
                    </span>

                    <span className="ranking-name">
                      {country}
                    </span>

                    <strong>
                      {total}
                    </strong>

                  </div>
                )
              )
            )}

          </div>

        </div>

        {/* CALENDAR */}

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>
              <h3>
                Business Calendar
              </h3>

              <p>
                Select a date to view statistics
              </p>
            </div>

            <CalendarDays size={21} />

          </div>

          <div className="calendar-container">

            <Calendar
              value={selectedDate}
              onChange={(date) => {
                if (date instanceof Date) {
                  setSelectedDate(date);
                }
              }}
            />

          </div>

          <div className="selected-date-stats">

            <div>
              <span>Tickets</span>
              <strong>
                {selectedTickets.length}
              </strong>
            </div>

            <div>
              <span>Visas</span>
              <strong>
                {selectedVisas.length}
              </strong>
            </div>

            <div>
              <span>Revenue</span>
              <strong>
                {formatPKR(
                  selectedRevenue
                )}
              </strong>
            </div>

            <div>
              <span>Profit</span>
              <strong>
                {formatPKR(
                  selectedProfit
                )}
              </strong>
            </div>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* NOTIFICATIONS */}
      {/* ================================================= */}

      <div className="dashboard-panel">

        <div className="panel-header">

          <div>
            <h3>
              Notifications & Alerts
            </h3>

            <p>
              Items that may require attention
            </p>
          </div>

          <Link
            to="/alerts"
            className="view-all"
          >
            View Alerts
          </Link>

        </div>

        <div className="notification-grid">

          <div className="notification-item">
            <BadgeCheck size={19} />
            <span>
              Pending Visas
            </span>
            <strong>
              {pendingVisas}
            </strong>
          </div>

          <div className="notification-item">
            <Wallet size={19} />
            <span>
              Pending Payments
            </span>
            <strong>
              {pendingPayments}
            </strong>
          </div>

          <div className="notification-item">
            <BookOpen size={19} />
            <span>
              Passports Expiring
            </span>
            <strong>
              {expiringPassports}
            </strong>
          </div>

          <div className="notification-item">
            <AlertCircle size={19} />
            <span>
              Tickets Without Profit
            </span>
            <strong>
              {ticketsWithoutProfit}
            </strong>
          </div>

          <div className="notification-item">
            <TrendingDown size={19} />
            <span>
              Visas Without Profit
            </span>
            <strong>
              {visasWithoutProfit}
            </strong>
          </div>

        </div>

      </div>

    </div>
  );
}