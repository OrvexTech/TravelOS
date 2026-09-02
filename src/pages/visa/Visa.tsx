import "./Visa.css";
import { useEffect, useMemo, useState } from "react";
import VisaForm from "./VisaForm";
import VisaPrint from "./VisaPrint";
import Toast from "../../assets/components/ui/Toast";

/* ==========================================
   TravelOS CRM - Visa Management V2
========================================== */

export type Visa = {
  id: number;
  customerId?: string;
  visaId: string;

  applicant: string;
  passport: string;
  country: string;
  visaType: string;

  embassyAppointment: string;
  passportCollection: string;
  travelDate: string;

  arrivalCard: string;
  arrivalStatus: string;

  reportingRequired: string;
  reportingStatus: string;

  status: string;

  cost: number;
  selling: number;
  profit: number;

  officer: string;
  notes: string;

  createdDate: string;
  updatedDate: string;
};

const STORAGE_KEY = "travelos_visas_v2";

const defaultData: Visa[] = [
  {
    id: 1,
    visaId: "0001",

    applicant: "Ali Khan",
    passport: "AB123456",

    country: "Canada",
    visaType: "Visit Visa",

    embassyAppointment: "-",
    passportCollection: "-",
    travelDate: "-",

    arrivalCard: "Pending",
    arrivalStatus: "Not Received",

    reportingRequired: "No",
    reportingStatus: "-",

    status: "Documents Pending",

    cost: 25000,
    selling: 35000,
    profit: 10000,

    officer: "Waqar Ali",
    notes: "",

    createdDate: "2026-07-09",
    updatedDate: "2026-07-09",
  },
];

export default function Visa() {
  const [showView, setShowView] = useState(false);

  const [showToast, setShowToast] =
    useState(false);

  const [toastMessage, setToastMessage] =
    useState("");

  const [viewVisa, setViewVisa] =
    useState<Visa | null>(null);

  const [showForm, setShowForm] =
    useState(false);

  const [editingVisa, setEditingVisa] =
    useState<Visa | null>(null);

  const [search, setSearch] =
    useState("");

  const [showWelcome, setShowWelcome] =
    useState(false);

  const [visas, setVisas] =
    useState<Visa[]>(() => {
      const saved =
        localStorage.getItem(
          STORAGE_KEY
        );

      if (saved) {
        try {
          const parsed =
            JSON.parse(saved);

          return Array.isArray(parsed)
            ? parsed
            : defaultData;
        } catch {
          return defaultData;
        }
      }

      return defaultData;
    });

  /* =====================================================
     SAVE VISA DATA
  ===================================================== */

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(visas)
    );
  }, [visas]);

  /* =====================================================
     WELCOME POPUP
  ===================================================== */

  useEffect(() => {
    setShowWelcome(true);

    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 2500);

    return () =>
      clearTimeout(timer);
  }, []);

  /* =====================================================
     SEARCH
  ===================================================== */

  const filteredVisas = useMemo(() => {
    const keyword =
      search.toLowerCase();

    return visas.filter(
      (visa) =>
        visa.applicant
          .toLowerCase()
          .includes(keyword) ||
        visa.passport
          .toLowerCase()
          .includes(keyword) ||
        visa.country
          .toLowerCase()
          .includes(keyword) ||
        visa.visaType
          .toLowerCase()
          .includes(keyword) ||
        visa.status
          .toLowerCase()
          .includes(keyword) ||
        visa.officer
          .toLowerCase()
          .includes(keyword) ||
        visa.visaId
          .toLowerCase()
          .includes(keyword)
    );
  }, [search, visas]);

  /* =====================================================
     DASHBOARD
  ===================================================== */

  const totalCases =
    visas.length;

  const pendingCases =
    visas.filter(
      (v) =>
        v.status === "Pending" ||
        v.status ===
          "Documents Pending"
    ).length;

  const processingCases =
    visas.filter(
      (v) =>
        v.status ===
        "Processing"
    ).length;

  const approvedCases =
    visas.filter(
      (v) =>
        v.status ===
        "Approved"
    ).length;

  const completedCases =
    visas.filter(
      (v) =>
        v.status ===
        "Completed"
    ).length;

  const rejectedCases =
    visas.filter(
      (v) =>
        v.status ===
        "Rejected"
    ).length;

  const totalRevenue =
    visas.reduce(
      (sum, visa) =>
        sum +
        Number(
          visa.selling || 0
        ),
      0
    );

  const totalCost =
    visas.reduce(
      (sum, visa) =>
        sum +
        Number(
          visa.cost || 0
        ),
      0
    );

  const totalProfit =
    visas.reduce(
      (sum, visa) =>
        sum +
        Number(
          visa.profit || 0
        ),
      0
    );

  /* =====================================================
     GENERATE VISA ID
  ===================================================== */

  const generateVisaId = () => {
    if (visas.length === 0) {
      return "0001";
    }

    const numbers =
      visas.map((v) => {
        const number =
          Number(v.visaId);

        return Number.isFinite(
          number
        )
          ? number
          : 0;
      });

    const maxNumber =
      Math.max(...numbers);

    return String(
      maxNumber + 1
    ).padStart(4, "0");
  };

  /* =====================================================
     TOAST
  ===================================================== */

  const showSuccessToast = (
    message: string
  ) => {
    setToastMessage(message);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 2500);
  };

  /* =====================================================
     SAVE VISA
  ===================================================== */

  const handleSaveVisa = (
    data: Omit<
      Visa,
      | "id"
      | "visaId"
      | "profit"
      | "createdDate"
      | "updatedDate"
    >
  ) => {
    if (editingVisa) {
      const updated =
        visas.map((item) =>
          item.id ===
          editingVisa.id
            ? {
                ...item,
                ...data,

                customerId:
                  data.customerId ||
                  item.customerId,

                visaId:
                  item.visaId,

                createdDate:
                  item.createdDate,

                profit:
                  data.selling -
                  data.cost,

                updatedDate:
                  new Date()
                    .toISOString()
                    .slice(
                      0,
                      10
                    ),
              }
            : item
        );

      setVisas(updated);
      setEditingVisa(null);
      setShowForm(false);

      showSuccessToast(
        "✨ Visa Updated Successfully"
      );

      return;
    }

    const today =
      new Date()
        .toISOString()
        .slice(0, 10);

    const newVisa: Visa = {
      id: Date.now(),

      customerId:
        data.customerId,

      ...data,

      visaId:
        generateVisaId(),

      profit:
        data.selling -
        data.cost,

      createdDate:
        today,

      updatedDate:
        today,
    };

    setVisas(
      (current) => [
        ...current,
        newVisa,
      ]
    );

    setShowForm(false);

    showSuccessToast(
      "🎉 Visa Added Successfully"
    );
  };

  /* =====================================================
     DELETE VISA
  ===================================================== */

  const handleDeleteVisa = (
    id: number
  ) => {
    if (
      !window.confirm(
        "Delete this visa record?"
      )
    ) {
      return;
    }

    setVisas(
      (current) =>
        current.filter(
          (v) =>
            v.id !== id
        )
    );

    showSuccessToast(
      "🗑 Visa Deleted Successfully"
    );
  };

  /* =====================================================
     EDIT VISA
  ===================================================== */

  const handleEditVisa = (
    visa: Visa
  ) => {
    setEditingVisa(visa);
    setShowForm(true);
  };

  /* =====================================================
     PRINT VISA
  ===================================================== */

  const handlePrintVisa = (
    visa: Visa
  ) => {
    const container =
      document.createElement(
        "div"
      );

    document.body.appendChild(
      container
    );

    import(
      "react-dom/client"
    ).then(
      ({
        createRoot,
      }) => {
        const root =
          createRoot(
            container
          );

        root.render(
          <VisaPrint
            visa={visa}
          />
        );
      }
    );
  };

  /* =====================================================
     VIEW VISA
  ===================================================== */

  const handleViewVisa = (
    visa: Visa
  ) => {
    setViewVisa(visa);
    setShowView(true);
  };

  /* =====================================================
     VISA → INVOICE
     FIXED
  ===================================================== */

  const handleVisaInvoice = (
    visa: Visa
  ) => {
    try {
      localStorage.setItem(
        "travelos_create_invoice_from_visa",
        JSON.stringify({
          customerId:
            visa.customerId ||
            "",

          customerName:
            visa.applicant ||
            "",

          visaId:
            visa.visaId ||
            "",

          country:
            visa.country ||
            "",

          visaType:
            visa.visaType ||
            "",

          selling:
            Number(
              visa.selling
            ) || 0,
        })
      );

      /*
        IMPORTANT:
        Invoice page listens for the Visa invoice event
        when the Invoice component is mounted.

        Since we are currently on /visa,
        the Invoice component is not active here.

        So we save the Visa data first and then
        open the Invoice page.

        When Invoice page mounts, it automatically
        reads the saved Visa data and opens InvoiceForm.
      */

      window.location.href =
        "/invoices";
    } catch (error) {
      console.error(
        "Unable to create Visa invoice:",
        error
      );

      alert(
        "Unable to open Visa invoice."
      );
    }
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <>
      <div className="visa-page">

        {/* WELCOME */}

        {showWelcome && (
          <div className="welcome-popup">
            <h2>
              👋 Welcome Back
            </h2>

            <p>
              TravelOS CRM Ready
            </p>
          </div>
        )}

        {/* =================================================
            DASHBOARD
        ================================================= */}

        <div className="dashboard-grid">

          <div className="dashboard-card">
            <h3>
              {totalCases}
            </h3>

            <span>
              Total Cases
            </span>
          </div>

          <div className="dashboard-card pending">
            <h3>
              {pendingCases}
            </h3>

            <span>
              Pending
            </span>
          </div>

          <div className="dashboard-card processing">
            <h3>
              {processingCases}
            </h3>

            <span>
              Processing
            </span>
          </div>

          <div className="dashboard-card approved">
            <h3>
              {approvedCases}
            </h3>

            <span>
              Approved
            </span>
          </div>

          <div className="dashboard-card completed">
            <h3>
              {completedCases}
            </h3>

            <span>
              Completed
            </span>
          </div>

          <div className="dashboard-card rejected">
            <h3>
              {rejectedCases}
            </h3>

            <span>
              Rejected
            </span>
          </div>

          <div className="dashboard-card revenue">
            <h3>
              PKR{" "}
              {totalRevenue.toLocaleString()}
            </h3>

            <span>
              Total Revenue
            </span>
          </div>

          <div className="dashboard-card cost">
            <h3>
              PKR{" "}
              {totalCost.toLocaleString()}
            </h3>

            <span>
              Total Cost
            </span>
          </div>

          <div className="dashboard-card profit">
            <h3>
              PKR{" "}
              {totalProfit.toLocaleString()}
            </h3>

            <span>
              Total Profit
            </span>
          </div>

        </div>

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="visa-header">

          <div>

            <div className="page-title">

              <div>

                <h2>
                  🛂 Visa Management
                </h2>

                <p>
                  Professional TravelOS CRM
                </p>

              </div>

              <div className="welcome-box" />

            </div>

          </div>

          <button
            type="button"
            className="add-btn"
            onClick={() => {
              setEditingVisa(null);
              setShowForm(true);
            }}
          >
            + New Visa
          </button>

        </div>

        {/* =================================================
            SEARCH
        ================================================= */}

        <input
          className="search-box"
          placeholder="Search Visa..."
          value={search}
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
        />

        {/* =================================================
            VISA TABLE
        ================================================= */}

        <table className="customer-table">

          <thead>

            <tr>

              <th>
                Visa ID
              </th>

              <th>
                Client
              </th>

              <th>
                Country
              </th>

              <th>
                Visa Type
              </th>

              <th>
                Status
              </th>

              <th>
                Profit
              </th>

              <th>
                Officer
              </th>

              <th>
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredVisas.map(
              (visa) => (

                <tr
                  key={visa.id}
                >

                  <td>
                    {visa.visaId}
                  </td>

                  <td>
                    {visa.applicant}
                  </td>

                  <td>
                    {visa.country}
                  </td>

                  <td>
                    {visa.visaType}
                  </td>

                  <td>

                    <span
                      className={`status-badge ${
                        visa.status ===
                        "Pending"
                          ? "pending"
                          : visa.status ===
                            "Processing"
                          ? "processing"
                          : visa.status ===
                            "Approved"
                          ? "approved"
                          : visa.status ===
                            "Completed"
                          ? "completed"
                          : visa.status ===
                            "Rejected"
                          ? "rejected"
                          : ""
                      }`}
                    >
                      {visa.status}
                    </span>

                  </td>

                  <td>
                    PKR{" "}
                    {visa.profit.toLocaleString()}
                  </td>

                  <td>
                    {visa.officer}
                  </td>

                  <td className="action-buttons">

                    {/* VIEW */}

                    <button
                      type="button"
                      className="view-btn"
                      onClick={() =>
                        handleViewVisa(
                          visa
                        )
                      }
                    >
                      👁
                    </button>

                    {/* EDIT */}

                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() =>
                        handleEditVisa(
                          visa
                        )
                      }
                    >
                      ✏
                    </button>

                    {/* PRINT */}

                    <button
                      type="button"
                      className="print-btn"
                      onClick={() =>
                        handlePrintVisa(
                          visa
                        )
                      }
                    >
                      🖨
                    </button>

                    {/* INVOICE - FIXED */}

                    <button
                      type="button"
                      className="invoice-btn"
                      title="Create Invoice"
                      onClick={() =>
                        handleVisaInvoice(
                          visa
                        )
                      }
                    >
                      🧾
                    </button>

                    {/* DELETE */}

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() =>
                        handleDeleteVisa(
                          visa.id
                        )
                      }
                    >
                      🗑
                    </button>

                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

        {/* =================================================
            VISA FORM
        ================================================= */}

        {showForm && (
          <VisaForm
            visa={editingVisa}

            onClose={() => {
              setShowForm(false);
              setEditingVisa(null);
            }}

            onSave={
              handleSaveVisa
            }
          />
        )}

        {/* =================================================
            VIEW VISA
        ================================================= */}

        {showView &&
          viewVisa && (

            <div className="form-overlay">

              <div className="form-modal">

                <div className="form-header">

                  <h2>
                    Visa Details
                  </h2>

                  <button
                    type="button"
                    className="close-btn"
                    onClick={() =>
                      setShowView(
                        false
                      )
                    }
                  >
                    ×
                  </button>

                </div>

                <div className="form-body print-body">

                  <div className="section-title">
                    Applicant Information
                  </div>

                  <div>
                    <label>
                      Visa ID
                    </label>

                    <input
                      value={
                        viewVisa.visaId
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Applicant
                    </label>

                    <input
                      value={
                        viewVisa.applicant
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
                        viewVisa.passport
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Country
                    </label>

                    <input
                      value={
                        viewVisa.country
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Visa Type
                    </label>

                    <input
                      value={
                        viewVisa.visaType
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
                        viewVisa.status
                      }
                      readOnly
                    />
                  </div>

                  <div className="section-title">
                    Embassy &amp; Travel
                  </div>

                  <div>
                    <label>
                      Embassy Appointment
                    </label>

                    <input
                      value={
                        viewVisa.embassyAppointment
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Passport Collection
                    </label>

                    <input
                      value={
                        viewVisa.passportCollection
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Travel Date
                    </label>

                    <input
                      value={
                        viewVisa.travelDate
                      }
                      readOnly
                    />
                  </div>

                  <div className="section-title">
                    Arrival &amp; Reporting
                  </div>

                  <div>
                    <label>
                      Arrival Card
                    </label>

                    <input
                      value={
                        viewVisa.arrivalCard
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Arrival Status
                    </label>

                    <input
                      value={
                        viewVisa.arrivalStatus
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Reporting Required
                    </label>

                    <input
                      value={
                        viewVisa.reportingRequired
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Reporting Status
                    </label>

                    <input
                      value={
                        viewVisa.reportingStatus
                      }
                      readOnly
                    />
                  </div>

                  <div className="section-title">
                    Financial Information
                  </div>

                  <div>
                    <label>
                      Cost
                    </label>

                    <input
                      value={`PKR ${viewVisa.cost.toLocaleString()}`}
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Selling
                    </label>

                    <input
                      value={`PKR ${viewVisa.selling.toLocaleString()}`}
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Profit
                    </label>

                    <input
                      value={`PKR ${viewVisa.profit.toLocaleString()}`}
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Officer
                    </label>

                    <input
                      value={
                        viewVisa.officer
                      }
                      readOnly
                    />
                  </div>

                  <div className="section-title">
                    Notes
                  </div>

                  <textarea
                    value={
                      viewVisa.notes
                    }
                    rows={4}
                    readOnly
                  />

                  <div className="section-title">
                    System Information
                  </div>

                  <div>
                    <label>
                      Created Date
                    </label>

                    <input
                      value={
                        viewVisa.createdDate
                      }
                      readOnly
                    />
                  </div>

                  <div>
                    <label>
                      Updated Date
                    </label>

                    <input
                      value={
                        viewVisa.updatedDate
                      }
                      readOnly
                    />
                  </div>

                </div>

                <div className="form-footer">

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() =>
                      setShowView(
                        false
                      )
                    }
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