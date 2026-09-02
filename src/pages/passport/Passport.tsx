import "./Passport.css";

import { useEffect, useMemo, useState } from "react";

import PassportForm from "./PassportForm";
import PassportPrint from "./PassportPrint";

export type PassportRecord = {
  id: number;
  passportId: string;

  customerId?: number | string;
  customerName: string;

  passportNumber: string;
  nationality: string;
  gender: string;
  dateOfBirth: string;
  issueDate: string;
  expiryDate: string;

  cnic: string;
  mobile: string;
  email: string;

  passportScan: string;

  expiryStatus:
    | "Normal"
    | "Expiring Soon"
    | "Expired";

  createdDate: string;
  updatedDate: string;
};

type PassportFormData = Omit<
  PassportRecord,
  | "id"
  | "passportId"
  | "expiryStatus"
  | "createdDate"
  | "updatedDate"
>;

const STORAGE_KEY = "travelos_passports_v1";

const getToday = () => {
  return new Date().toISOString().slice(0, 10);
};

const getExpiryStatus = (
  expiryDate: string
): PassportRecord["expiryStatus"] => {
  if (!expiryDate) {
    return "Normal";
  }

  const today = new Date();
  const expiry = new Date(expiryDate);

  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);

  if (expiry < today) {
    return "Expired";
  }

  const warningDate = new Date(today);

  warningDate.setMonth(
    warningDate.getMonth() + 3
  );

  if (expiry <= warningDate) {
    return "Expiring Soon";
  }

  return "Normal";
};

const defaultPassports: PassportRecord[] = [];

export default function Passport() {
  const [passports, setPassports] =
    useState<PassportRecord[]>(() => {
      const saved =
        localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return defaultPassports;
      }

      try {
        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
          return defaultPassports;
        }

        return parsed.map(
  (passport: PassportRecord) => ({
    ...passport,

    customerId:
      passport.customerId || "",

    expiryStatus:
      getExpiryStatus(
        passport.expiryDate
      ),
  })
);

      } catch (error) {
        console.error(
          "Failed to load passports:",
          error
        );

        return defaultPassports;
      }
    });

  const [showForm, setShowForm] =
    useState(false);

  const [editingPassport, setEditingPassport] =
    useState<PassportRecord | null>(null);

  const [viewPassport, setViewPassport] =
    useState<PassportRecord | null>(null);

  const [printingPassport, setPrintingPassport] =
    useState<PassportRecord | null>(null);

  const [search, setSearch] =
    useState("");

  /*
   * Save records to localStorage
   */
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(passports)
    );
  }, [passports]);

  /*
   * Keep expiry status updated.
   *
   * This does NOT continuously update state.
   * It only updates when a passport status
   * actually changes.
   */
  useEffect(() => {
    const updated = passports.map(
      (passport) => {
        const status =
          getExpiryStatus(
            passport.expiryDate
          );

        if (
          passport.expiryStatus === status
        ) {
          return passport;
        }

        return {
          ...passport,
          expiryStatus: status,
        };
      }
    );

    const changed = updated.some(
      (passport, index) =>
        passport.expiryStatus !==
        passports[index]?.expiryStatus
    );

    if (changed) {
      setPassports(updated);
    }
  }, [passports]);

  /*
   * Search
   */
  const filteredPassports = useMemo(() => {
    const keyword =
      search.trim().toLowerCase();

    if (!keyword) {
      return passports;
    }

    return passports.filter(
      (passport) =>
        passport.passportId
          .toLowerCase()
          .includes(keyword) ||

        passport.customerName
          .toLowerCase()
          .includes(keyword) ||

        passport.passportNumber
          .toLowerCase()
          .includes(keyword) ||

        passport.nationality
          .toLowerCase()
          .includes(keyword) ||

        passport.mobile
          .toLowerCase()
          .includes(keyword) ||

        passport.email
          .toLowerCase()
          .includes(keyword)
    );
  }, [passports, search]);

  /*
   * Dashboard counters
   */
  const totalPassports =
    passports.length;

  const expiringSoonCount =
    passports.filter(
      (passport) =>
        getExpiryStatus(
          passport.expiryDate
        ) === "Expiring Soon"
    ).length;

  const expiredCount =
    passports.filter(
      (passport) =>
        getExpiryStatus(
          passport.expiryDate
        ) === "Expired"
    ).length;

  const normalCount =
    passports.filter(
      (passport) =>
        getExpiryStatus(
          passport.expiryDate
        ) === "Normal"
    ).length;

  /*
   * Generate PASS-0001, PASS-0002, etc.
   */
  const generatePassportId = () => {
    if (passports.length === 0) {
      return "PASS-0001";
    }

    const numbers = passports.map(
      (passport) => {
        const number = Number(
          passport.passportId.replace(
            "PASS-",
            ""
          )
        );

        return Number.isNaN(number)
          ? 0
          : number;
      }
    );

    const maxNumber =
      Math.max(...numbers);

    return `PASS-${String(
      maxNumber + 1
    ).padStart(4, "0")}`;
  };

  /*
   * Open NEW passport form
   */
  const handleAddPassport = () => {
    setEditingPassport(null);
    setShowForm(true);
  };

  /*
   * Save / Update passport
   */
  const handleSavePassport = (
    data: PassportFormData
  ) => {
    const today = getToday();

    /*
     * UPDATE
     */
    if (editingPassport) {
      setPassports((current) =>
        current.map((passport) => {
          if (
            passport.id !==
            editingPassport.id
          ) {
            return passport;
          }

          return {
            ...passport,
            ...data,
            passportId:
              passport.passportId,
            expiryStatus:
              getExpiryStatus(
                data.expiryDate
              ),
            createdDate:
              passport.createdDate,
            updatedDate: today,
          };
        })
      );

      setShowForm(false);
      setEditingPassport(null);

      return;
    }

    /*
     * CREATE
     */
    const newPassport: PassportRecord = {
      id: Date.now(),

      passportId:
        generatePassportId(),

      ...data,

      expiryStatus:
        getExpiryStatus(
          data.expiryDate
        ),

      createdDate: today,
      updatedDate: today,
    };

    setPassports((current) => [
      ...current,
      newPassport,
    ]);

    setShowForm(false);
    setEditingPassport(null);
  };

  /*
   * EDIT
   */
  const handleEditPassport = (
    passport: PassportRecord
  ) => {
    setViewPassport(null);

    setPrintingPassport(null);

    setEditingPassport(passport);

    setShowForm(true);
  };

  /*
   * VIEW
   */
  const handleViewPassport = (
    passport: PassportRecord
  ) => {
    setShowForm(false);

    setEditingPassport(null);

    setPrintingPassport(null);

    setViewPassport(passport);
  };

  /*
   * PRINT
   */
  const handlePrintPassport = (
    passport: PassportRecord
  ) => {
    setViewPassport(null);

    setShowForm(false);

    setEditingPassport(null);

    setPrintingPassport(passport);
  };

  /*
   * DELETE
   */
  const handleDeletePassport = (
    id: number
  ) => {
    const confirmed =
      window.confirm(
        "Delete this passport record?"
      );

    if (!confirmed) {
      return;
    }

    setPassports((current) =>
      current.filter(
        (passport) =>
          passport.id !== id
      )
    );

    /*
     * Close any open modal belonging
     * to the deleted passport.
     */
    setViewPassport((current) =>
      current?.id === id
        ? null
        : current
    );

    setEditingPassport((current) =>
      current?.id === id
        ? null
        : current
    );

    setPrintingPassport((current) =>
      current?.id === id
        ? null
        : current
    );

    setShowForm(false);
  };

  /*
   * Close Passport Form
   */
  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPassport(null);
  };

  /*
   * Close View Modal
   */
  const handleCloseView = () => {
    setViewPassport(null);
  };

  return (
    <>
      <div className="passport-page">

        {/* =========================
            DASHBOARD
        ========================== */}

        <div className="passport-dashboard">

          <div className="passport-stat-card">
            <span>
              Total Passports
            </span>

            <strong>
              {totalPassports}
            </strong>
          </div>

          <div className="passport-stat-card normal">
            <span>
              Normal
            </span>

            <strong>
              {normalCount}
            </strong>
          </div>

          <div className="passport-stat-card warning">
            <span>
              Expiring Soon
            </span>

            <strong>
              {expiringSoonCount}
            </strong>
          </div>

          <div className="passport-stat-card expired">
            <span>
              Expired
            </span>

            <strong>
              {expiredCount}
            </strong>
          </div>

        </div>

        {/* =========================
            HEADER
        ========================== */}

        <div className="passport-header">

          <div>
            <h2>
              Passport Management
            </h2>

            <p>
              TravelOS CRM
            </p>
          </div>

          <button
            type="button"
            className="passport-add-btn"
            onClick={
              handleAddPassport
            }
          >
            + Add Passport
          </button>

        </div>

        {/* =========================
            SEARCH
        ========================== */}

        <div className="passport-toolbar">

          <input
            className="passport-search"
            type="text"
            placeholder="Search passport, customer, nationality..."
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
          />

        </div>

        {/* =========================
            TABLE
        ========================== */}

        <div className="passport-table-wrapper">

          <table className="passport-table">

            <thead>
              <tr>
                <th>
                  Passport ID
                </th>

                <th>
                  Customer
                </th>

                <th>
                  Passport No.
                </th>

                <th>
                  Nationality
                </th>

                <th>
                  Expiry Date
                </th>

                <th>
                  Status
                </th>

                <th>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>

              {filteredPassports.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="passport-empty"
                  >
                    No passport records found.
                  </td>
                </tr>
              ) : (
                filteredPassports.map(
                  (passport) => {
                    const currentStatus =
                      getExpiryStatus(
                        passport.expiryDate
                      );

                    return (
                      <tr
                        key={passport.id}
                      >

                        <td>
                          <strong>
                            {
                              passport.passportId
                            }
                          </strong>
                        </td>

                        <td>
                          {
                            passport.customerName ||
                            "-"
                          }
                        </td>

                        <td>
                          {
                            passport.passportNumber ||
                            "-"
                          }
                        </td>

                        <td>
                          {
                            passport.nationality ||
                            "-"
                          }
                        </td>

                        <td>
                          {
                            passport.expiryDate ||
                            "-"
                          }
                        </td>

                        <td>
                          <span
                            className={`passport-status ${
                              currentStatus ===
                              "Expired"
                                ? "expired"
                                : currentStatus ===
                                  "Expiring Soon"
                                ? "warning"
                                : "normal"
                            }`}
                          >
                            {currentStatus}
                          </span>
                        </td>

                        <td className="passport-actions">

                          <button
                            type="button"
                            className="passport-view-btn"
                            title="View"
                            onClick={() =>
                              handleViewPassport(
                                passport
                              )
                            }
                          >
                            👁
                          </button>

                          <button
                            type="button"
                            className="passport-edit-btn"
                            title="Edit"
                            onClick={() =>
                              handleEditPassport(
                                passport
                              )
                            }
                          >
                            ✏
                          </button>

                          <button
                            type="button"
                            className="passport-print-btn"
                            title="Print"
                            onClick={() =>
                              handlePrintPassport(
                                passport
                              )
                            }
                          >
                            🖨
                          </button>

                          <button
                            type="button"
                            className="passport-delete-btn"
                            title="Delete"
                            onClick={() =>
                              handleDeletePassport(
                                passport.id
                              )
                            }
                          >
                            🗑
                          </button>

                        </td>

                      </tr>
                    );
                  }
                )
              )}

            </tbody>

          </table>

        </div>

        {/* =========================
            PASSPORT FORM
            IMPORTANT:
            ONLY ONE FORM
        ========================== */}

        {showForm && (
          <PassportForm
            passport={
              editingPassport
            }
            onClose={
              handleCloseForm
            }
            onSave={
              handleSavePassport
            }
          />
        )}

        {/* =========================
            VIEW MODAL
        ========================== */}

       {viewPassport && (
  <div
    className="passport-overlay"
    onClick={(event) => {
      if (event.target === event.currentTarget) {
        handleCloseView();
      }
    }}
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 99999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      boxSizing: "border-box",
      background: "rgba(15, 23, 42, 0.60)",
      backdropFilter: "blur(5px)",
      overflowY: "auto",
    }}
  >
    <div
      className="passport-view-modal"
      onClick={(event) => event.stopPropagation()}
      style={{
        width: "min(850px, 100%)",
        maxWidth: "850px",
        maxHeight: "90vh",
        background: "#ffffff",
        borderRadius: "16px",
        boxShadow: "0 25px 80px rgba(15, 23, 42, 0.30)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* HEADER */}
      <div
        className="passport-modal-header"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 24px",
          borderBottom: "1px solid #e8edf4",
          background: "#ffffff",
          flexShrink: 0,
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "21px",
              fontWeight: 750,
              color: "#172033",
            }}
          >
            Passport Details
          </h2>

          <p
            style={{
              margin: "5px 0 0",
              fontSize: "12px",
              color: "#8a94a6",
            }}
          >
            {viewPassport.passportId}
          </p>
        </div>

        <button
          type="button"
          className="passport-close-btn"
          onClick={handleCloseView}
          style={{
            width: "36px",
            height: "36px",
            border: "none",
            borderRadius: "50%",
            background: "#f1f5f9",
            color: "#475569",
            fontSize: "22px",
            lineHeight: 1,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ×
        </button>
      </div>

      {/* BODY */}
      <div
        className="passport-view-body"
        style={{
          padding: "22px 24px",
          overflowY: "auto",
          flex: 1,
        }}
      >
        {/* PASSPORT INFORMATION */}
        <div
          className="passport-view-section"
          style={{
            marginBottom: "22px",
          }}
        >
          <h3
            style={{
              margin: "0 0 14px",
              fontSize: "15px",
              fontWeight: 700,
              color: "#172033",
            }}
          >
            Passport Information
          </h3>

          <div
            className="passport-view-grid"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, minmax(0, 1fr))",
              gap: "14px",
            }}
          >
            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Passport Number
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.passportNumber || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Customer Name
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.customerName || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Nationality
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.nationality || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Gender
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.gender || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Date of Birth
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.dateOfBirth || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Issue Date
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.issueDate || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Expiry Date
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.expiryDate || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Passport Status
              </span>

              <strong
                className={
                  getExpiryStatus(
                    viewPassport.expiryDate
                  ) === "Expired"
                    ? "text-expired"
                    : getExpiryStatus(
                        viewPassport.expiryDate
                      ) === "Expiring Soon"
                    ? "text-warning"
                    : "text-normal"
                }
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color:
                    getExpiryStatus(
                      viewPassport.expiryDate
                    ) === "Expired"
                      ? "#dc2626"
                      : getExpiryStatus(
                          viewPassport.expiryDate
                        ) === "Expiring Soon"
                      ? "#d97706"
                      : "#16a34a",
                }}
              >
                {getExpiryStatus(
                  viewPassport.expiryDate
                )}
              </strong>
            </div>
          </div>
        </div>

        {/* CUSTOMER INFORMATION */}
        <div
          className="passport-view-section"
          style={{
            marginBottom: "22px",
          }}
        >
          <h3
            style={{
              margin: "0 0 14px",
              fontSize: "15px",
              fontWeight: 700,
              color: "#172033",
            }}
          >
            Customer Information
          </h3>

          <div
            className="passport-view-grid"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, minmax(0, 1fr))",
              gap: "14px",
            }}
          >
            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                CNIC
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.cnic || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Mobile
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.mobile || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Email
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.email || "-"}
              </strong>
            </div>
          </div>
        </div>

        {/* RECORD INFORMATION */}
        <div
          className="passport-view-section"
          style={{
            marginBottom: "22px",
          }}
        >
          <h3
            style={{
              margin: "0 0 14px",
              fontSize: "15px",
              fontWeight: 700,
              color: "#172033",
            }}
          >
            Record Information
          </h3>

          <div
            className="passport-view-grid"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, minmax(0, 1fr))",
              gap: "14px",
            }}
          >
            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Created Date
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.createdDate || "-"}
              </strong>
            </div>

            <div>
              <span
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "11px",
                  color: "#8a94a6",
                }}
              >
                Updated Date
              </span>

              <strong
                style={{
                  fontSize: "13px",
                  color: "#172033",
                }}
              >
                {viewPassport.updatedDate || "-"}
              </strong>
            </div>
          </div>
        </div>

        {/* EXPIRY WARNING */}
        {getExpiryStatus(
          viewPassport.expiryDate
        ) === "Expiring Soon" && (
          <div
            className="passport-expiry-alert warning"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              padding: "12px 14px",
              marginBottom: "10px",
              borderRadius: "8px",
              background: "#fffbeb",
              border: "1px solid #fde68a",
              color: "#92400e",
            }}
          >
            <strong>
              ⚠ Passport Expiring Soon
            </strong>

            <span>
              This passport will expire within
              the next 3 months.
            </span>
          </div>
        )}

        {getExpiryStatus(
          viewPassport.expiryDate
        ) === "Expired" && (
          <div
            className="passport-expiry-alert expired"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              padding: "12px 14px",
              marginBottom: "10px",
              borderRadius: "8px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
            }}
          >
            <strong>
              ⚠ Passport Expired
            </strong>

            <span>
              This passport has already expired.
            </span>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div
        className="passport-modal-footer"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "10px",
          padding: "14px 24px",
          borderTop: "1px solid #e8edf4",
          background: "#ffffff",
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          className="passport-modal-close"
          onClick={handleCloseView}
          style={{
            height: "34px",
            padding: "0 16px",
            border: "1px solid #d5dce7",
            borderRadius: "7px",
            background: "#f8fafc",
            color: "#475467",
            fontSize: "12px",
            fontWeight: 650,
            cursor: "pointer",
          }}
        >
          Close
        </button>

        <button
          type="button"
          className="passport-modal-print"
          onClick={() => {
            handlePrintPassport(viewPassport);
          }}
          style={{
            height: "34px",
            padding: "0 16px",
            border: "none",
            borderRadius: "7px",
            background: "#2563eb",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 650,
            cursor: "pointer",
            boxShadow:
              "0 4px 10px rgba(37, 99, 235, 0.18)",
          }}
        >
          🖨 Print Passport
        </button>
      </div>
    </div>
  </div>
)}

        {/* =========================
            PRINT
        ========================== */}

        {printingPassport && (
          <PassportPrint
            passport={
              printingPassport
            }
            onClose={() =>
              setPrintingPassport(null)
            }
          />
        )}

      </div>
    </>
  );
}