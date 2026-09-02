import "./Staff.css";

import { useEffect, useMemo, useState } from "react";

import StaffForm from "./StaffForm";

import Toast from "../../assets/components/ui/Toast";

/* ==========================================
   TravelOS CRM - Staff Management V1
========================================== */

export type Staff = {
  id: number;
  employeeId: string;
  fullName: string;
  fatherName: string;
  cnic: string;
  passport: string;
  gender: string;
  dob: string;
  mobile: string;
  email: string;
  address: string;
  designation: string;
  joiningDate: string;
  status: string;
  username: string;
  password: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  cnicScan: string;
  passportScan: string;
  createdDate: string;
  updatedDate: string;
  lastLogin: string;
  lastPasswordChange: string;
};

const STORAGE_KEY = "travelos_staff_v1";

const defaultStaff: Staff[] = [
  {
    id: 1,
    employeeId: "EMP-0001",
    fullName: "Waqar Ali",
    fatherName: "",
    cnic: "",
    passport: "",
    gender: "Male",
    dob: "",
    mobile: "",
    email: "",
    address: "",
    designation: "IT Support",
    joiningDate: new Date().toISOString().slice(0, 10),
    status: "Active",
    username: "admin",
    password: "123456",
    emailVerified: true,
    phoneVerified: true,
    cnicScan: "",
    passportScan: "",
    createdDate: new Date().toISOString().slice(0, 10),
    updatedDate: new Date().toISOString().slice(0, 10),
    lastLogin: "-",
    lastPasswordChange: "-",
  },
];

type StaffFormData = Omit<
  Staff,
  | "id"
  | "employeeId"
  | "createdDate"
  | "updatedDate"
  | "lastLogin"
  | "lastPasswordChange"
>;

export default function Staff() {
  const [showForm, setShowForm] = useState(false);

  const [editingStaff, setEditingStaff] =
    useState<Staff | null>(null);

  const [viewStaff, setViewStaff] =
    useState<Staff | null>(null);

  const [showView, setShowView] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [showToast, setShowToast] =
    useState(false);

  const [toastMessage, setToastMessage] =
    useState("");

  const [staff, setStaff] =
    useState<Staff[]>(() => {
      const saved =
        localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return defaultStaff;
      }

      try {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          return parsed;
        }

        return defaultStaff;
      } catch {
        return defaultStaff;
      }
    });

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(staff)
    );
  }, [staff]);

  const filteredStaff = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    if (!keyword) {
      return staff;
    }

    return staff.filter((employee) => {
      return (
        employee.employeeId
          .toLowerCase()
          .includes(keyword) ||
        employee.fullName
          .toLowerCase()
          .includes(keyword) ||
        employee.designation
          .toLowerCase()
          .includes(keyword) ||
        employee.mobile
          .toLowerCase()
          .includes(keyword) ||
        employee.email
          .toLowerCase()
          .includes(keyword) ||
        employee.username
          .toLowerCase()
          .includes(keyword) ||
        employee.status
          .toLowerCase()
          .includes(keyword)
      );
    });
  }, [search, staff]);

  const totalStaff = staff.length;

  const activeStaff = staff.filter(
    (employee) =>
      employee.status === "Active"
  ).length;

  const inactiveStaff = staff.filter(
    (employee) =>
      employee.status === "Inactive"
  ).length;

  const generateEmployeeId = () => {
    if (staff.length === 0) {
      return "EMP-0001";
    }

    const numbers = staff
      .map((employee) => {
        const number =
          employee.employeeId.replace(
            "EMP-",
            ""
          );

        const parsed =
          Number(number);

        return Number.isFinite(parsed)
          ? parsed
          : 0;
      })
      .filter((number) => number > 0);

    const max =
      numbers.length > 0
        ? Math.max(...numbers)
        : 0;

    return `EMP-${String(
      max + 1
    ).padStart(4, "0")}`;
  };

  const showSuccessToast = (
    message: string
  ) => {
    setToastMessage(message);
    setShowToast(true);

    window.setTimeout(() => {
      setShowToast(false);
    }, 2500);
  };

  const handleSaveStaff = (
    data: StaffFormData
  ) => {
    const today =
      new Date()
        .toISOString()
        .slice(0, 10);

    if (editingStaff) {
      setStaff((currentStaff) =>
        currentStaff.map((employee) => {
          if (
            employee.id !==
            editingStaff.id
          ) {
            return employee;
          }

          return {
            ...employee,
            ...data,
            employeeId:
              employee.employeeId,
            createdDate:
              employee.createdDate,
            updatedDate: today,
          };
        })
      );

      setShowForm(false);
      setEditingStaff(null);

      showSuccessToast(
        "Staff Updated Successfully"
      );

      return;
    }

    const newStaff: Staff = {
      id: Date.now(),
      employeeId:
        generateEmployeeId(),
      ...data,
      createdDate: today,
      updatedDate: today,
      lastLogin: "-",
      lastPasswordChange: "-",
    };

    setStaff((currentStaff) => [
      ...currentStaff,
      newStaff,
    ]);

    setShowForm(false);
    setEditingStaff(null);

    showSuccessToast(
      "Staff Added Successfully"
    );
  };

  const handleDeleteStaff = (
    id: number
  ) => {
    const confirmed =
      window.confirm(
        "Delete this staff member?"
      );

    if (!confirmed) {
      return;
    }

    setStaff((currentStaff) =>
      currentStaff.filter(
        (employee) =>
          employee.id !== id
      )
    );

    if (
      viewStaff &&
      viewStaff.id === id
    ) {
      setViewStaff(null);
      setShowView(false);
    }

    showSuccessToast(
      "Staff Deleted Successfully"
    );
  };

  const handleEditStaff = (
    employee: Staff
  ) => {
    setEditingStaff(employee);
    setShowForm(true);
  };

  const handleViewStaff = (
    employee: Staff
  ) => {
    setViewStaff(employee);
    setShowView(true);
  };

  const handlePrintStaff = (
    employee: Staff
  ) => {
    const printWindow =
      window.open(
        "",
        "_blank",
        "width=1000,height=800"
      );

    if (!printWindow) {
      showSuccessToast(
        "Please allow pop-ups to print the report."
      );

      return;
    }

    const safe = (
      value: unknown
    ) => {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return "-";
      }

      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    };

    const printedDate =
      new Date().toLocaleString();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />

        <title>
          Staff Report - ${safe(
            employee.employeeId
          )}
        </title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 30px;
            background: #ffffff;
            color: #111827;
            font-family:
              Arial,
              Helvetica,
              sans-serif;
          }

          .page {
            width: 100%;
            max-width: 900px;
            margin: 0 auto;
          }

          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 18px;
            border-bottom: 2px solid #2563eb;
          }

          .company {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .logo {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 10px;
            background: #2563eb;
            color: #ffffff;
            font-size: 18px;
            font-weight: 700;
          }

          .company h1 {
            margin: 0;
            font-size: 20px;
          }

          .company p {
            margin: 4px 0 0;
            color: #6b7280;
            font-size: 11px;
          }

          .report-title {
            text-align: right;
          }

          .report-title h2 {
            margin: 0;
            color: #2563eb;
            font-size: 18px;
          }

          .report-title p {
            margin: 5px 0 0;
            color: #6b7280;
            font-size: 11px;
          }

          .section {
            margin-top: 24px;
          }

          .section-title {
            margin-bottom: 10px;
            padding: 9px 12px;
            background: #f1f5f9;
            border-left: 4px solid #2563eb;
            font-size: 13px;
            font-weight: 700;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          td {
            padding: 10px 12px;
            border: 1px solid #e5e7eb;
            font-size: 12px;
          }

          td.label {
            width: 22%;
            background: #f8fafc;
            color: #374151;
            font-weight: 700;
          }

          .status {
            font-weight: 700;
          }

          .footer {
            margin-top: 35px;
            padding-top: 15px;
            border-top: 1px solid #d1d5db;
            text-align: center;
            color: #6b7280;
            font-size: 10px;
          }

          @media print {
            body {
              padding: 15px;
            }

            .page {
              max-width: none;
            }
          }
        </style>
      </head>

      <body>

        <div class="page">

          <div class="header">

            <div class="company">

              <div class="logo">
                AT
              </div>

              <div>
                <h1>
                  AMYRA TRAVEL &amp; TOURS
                </h1>

                <p>
                  TravelOS CRM
                </p>

                <p>
                  Karachi • Pakistan
                </p>
              </div>

            </div>

            <div class="report-title">

              <h2>
                STAFF REPORT
              </h2>

              <p>
                Printed: ${safe(
                  printedDate
                )}
              </p>

            </div>

          </div>

          <div class="section">

            <div class="section-title">
              Staff Information
            </div>

            <table>

              <tr>
                <td class="label">
                  Employee ID
                </td>

                <td>
                  ${safe(
                    employee.employeeId
                  )}
                </td>

                <td class="label">
                  Status
                </td>

                <td class="status">
                  ${safe(
                    employee.status
                  )}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Full Name
                </td>

                <td>
                  ${safe(
                    employee.fullName
                  )}
                </td>

                <td class="label">
                  Father Name
                </td>

                <td>
                  ${safe(
                    employee.fatherName
                  )}
                </td>
              </tr>

              <tr>
                <td class="label">
                  CNIC
                </td>

                <td>
                  ${safe(
                    employee.cnic
                  )}
                </td>

                <td class="label">
                  Passport
                </td>

                <td>
                  ${safe(
                    employee.passport
                  )}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Gender
                </td>

                <td>
                  ${safe(
                    employee.gender
                  )}
                </td>

                <td class="label">
                  Date of Birth
                </td>

                <td>
                  ${safe(
                    employee.dob
                  )}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Mobile
                </td>

                <td>
                  ${safe(
                    employee.mobile
                  )}
                </td>

                <td class="label">
                  Email
                </td>

                <td>
                  ${safe(
                    employee.email
                  )}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Address
                </td>

                <td colspan="3">
                  ${safe(
                    employee.address
                  )}
                </td>
              </tr>

            </table>

          </div>

          <div class="section">

            <div class="section-title">
              Office Information
            </div>

            <table>

              <tr>
                <td class="label">
                  Designation
                </td>

                <td>
                  ${safe(
                    employee.designation
                  )}
                </td>

                <td class="label">
                  Joining Date
                </td>

                <td>
                  ${safe(
                    employee.joiningDate
                  )}
                </td>
              </tr>

            </table>

          </div>

          <div class="section">

            <div class="section-title">
              Login Access
            </div>

            <table>

              <tr>
                <td class="label">
                  Username
                </td>

                <td>
                  ${safe(
                    employee.username
                  )}
                </td>

                <td class="label">
                  Email Verified
                </td>

                <td>
                  ${
                    employee.emailVerified
                      ? "Yes"
                      : "No"
                  }
                </td>
              </tr>

              <tr>
                <td class="label">
                  Phone Verified
                </td>

                <td>
                  ${
                    employee.phoneVerified
                      ? "Yes"
                      : "No"
                  }
                </td>

                <td class="label">
                  Last Login
                </td>

                <td>
                  ${safe(
                    employee.lastLogin
                  )}
                </td>
              </tr>

            </table>

          </div>

          <div class="footer">

            <strong>
              AMYRA TRAVEL &amp; TOURS
            </strong>

            <br />

            TravelOS CRM — Staff Management

            <br />

            This report is computer generated.

          </div>

        </div>

      </body>
      </html>
    `);

    printWindow.document.close();

    printWindow.focus();

    window.setTimeout(() => {
      printWindow.print();
    }, 400);
  };

  return (
    <>
      <div className="staff-page">

        <div className="dashboard-grid">

          <div className="dashboard-card">
            <h3>{totalStaff}</h3>
            <span>Total Staff</span>
          </div>

          <div className="dashboard-card active">
            <h3>{activeStaff}</h3>
            <span>Active</span>
          </div>

          <div className="dashboard-card inactive">
            <h3>{inactiveStaff}</h3>
            <span>Inactive</span>
          </div>

        </div>

        <div className="staff-header">

          <div>
            <h2>
              👨‍💼 Staff Management
            </h2>

            <p>
              TravelOS CRM
            </p>
          </div>

          <button
            type="button"
            className="add-btn"
            onClick={() => {
              setEditingStaff(null);
              setShowForm(true);
            }}
          >
            + New Staff
          </button>

        </div>

        <input
          className="search-box"
          type="text"
          placeholder="Search Staff..."
          value={search}
          onChange={(event) =>
            setSearch(
              event.target.value
            )
          }
        />

        <div className="table-container">

          <table className="customer-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredStaff.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      textAlign: "center",
                      padding: "30px",
                    }}
                  >
                    No staff found.
                  </td>
                </tr>
              ) : (
                filteredStaff.map(
                  (employee) => (
                    <tr
                      key={employee.id}
                    >

                      <td>
                        {
                          employee.employeeId
                        }
                      </td>

                      <td>
                        {
                          employee.fullName
                        }
                      </td>

                      <td>
                        {
                          employee.designation
                        }
                      </td>

                      <td>
                        {
                          employee.mobile ||
                          "-"
                        }
                      </td>

                      <td>
                        {
                          employee.email ||
                          "-"
                        }
                      </td>

                      <td>

                        <span
                          className={`status-badge ${
                            employee.status ===
                            "Active"
                              ? "approved"
                              : "rejected"
                          }`}
                        >
                          {
                            employee.status
                          }
                        </span>

                      </td>

                      <td className="action-buttons">

                        <button
                          type="button"
                          className="view-btn"
                          title="View"
                          onClick={() =>
                            handleViewStaff(
                              employee
                            )
                          }
                        >
                          👁
                        </button>

                        <button
                          type="button"
                          className="edit-btn"
                          title="Edit"
                          onClick={() =>
                            handleEditStaff(
                              employee
                            )
                          }
                        >
                          ✏
                        </button>

                        <button
                          type="button"
                          className="print-btn"
                          title="Print"
                          onClick={() =>
                            handlePrintStaff(
                              employee
                            )
                          }
                        >
                          🖨
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          title="Delete"
                          onClick={() =>
                            handleDeleteStaff(
                              employee.id
                            )
                          }
                        >
                          🗑
                        </button>

                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

        {showForm && (
          <StaffForm
            staff={editingStaff}
            onClose={() => {
              setShowForm(false);
              setEditingStaff(null);
            }}
            onSave={handleSaveStaff}
          />
        )}

        {showView && viewStaff && (
          <div className="form-overlay">

            <div className="form-modal">

              <div className="form-header">

                <h2>
                  Staff Details
                </h2>

                <button
                  type="button"
                  className="close-btn"
                  onClick={() => {
                    setShowView(false);
                    setViewStaff(null);
                  }}
                >
                  ×
                </button>

              </div>

              <div className="form-body print-body">

                <div className="section-title">
                  Staff Information
                </div>

                <div>
                  <label>
                    Employee ID
                  </label>

                  <input
                    value={
                      viewStaff.employeeId
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Full Name
                  </label>

                  <input
                    value={
                      viewStaff.fullName
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Father Name
                  </label>

                  <input
                    value={
                      viewStaff.fatherName
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    CNIC
                  </label>

                  <input
                    value={
                      viewStaff.cnic
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Passport
                  </label>

                  <input
                    value={
                      viewStaff.passport
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Gender
                  </label>

                  <input
                    value={
                      viewStaff.gender
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Date of Birth
                  </label>

                  <input
                    value={
                      viewStaff.dob
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Mobile
                  </label>

                  <input
                    value={
                      viewStaff.mobile
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Email
                  </label>

                  <input
                    value={
                      viewStaff.email
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Address
                  </label>

                  <textarea
                    value={
                      viewStaff.address
                    }
                    rows={3}
                    readOnly
                  />
                </div>

                <div className="section-title">
                  Office Information
                </div>

                <div>
                  <label>
                    Designation
                  </label>

                  <input
                    value={
                      viewStaff.designation
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Joining Date
                  </label>

                  <input
                    value={
                      viewStaff.joiningDate
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Status
                  </label>

                  <input
                    value={
                      viewStaff.status
                    }
                    readOnly
                  />
                </div>

                <div className="section-title">
                  Login Access
                </div>

                <div>
                  <label>
                    Username
                  </label>

                  <input
                    value={
                      viewStaff.username
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Email Verified
                  </label>

                  <input
                    value={
                      viewStaff.emailVerified
                        ? "Yes"
                        : "No"
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Phone Verified
                  </label>

                  <input
                    value={
                      viewStaff.phoneVerified
                        ? "Yes"
                        : "No"
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Last Login
                  </label>

                  <input
                    value={
                      viewStaff.lastLogin
                    }
                    readOnly
                  />
                </div>

                <div>
                  <label>
                    Last Password Change
                  </label>

                  <input
                    value={
                      viewStaff.lastPasswordChange
                    }
                    readOnly
                  />
                </div>

              </div>

              <div className="form-footer">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowView(false);
                    setViewStaff(null);
                  }}
                >
                  Close
                </button>

              </div>

            </div>

          </div>
        )}

      </div>

      <Toast
        show={showToast}
        message={toastMessage}
      />
    </>
  );
}