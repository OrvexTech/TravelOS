import "./Visa.css";
import { useEffect, useMemo, useState } from "react";
import VisaForm from "./VisaForm";

/* ==========================================
   TravelOS CRM - Visa Management V2
========================================== */

export type Visa = {
  id: number;

  visaId: string;

  applicant: string;

  passport: string;

  country: string;

  visaType: string;

  insurance: string;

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

    visaId: "CAN-2026-0001",

    applicant: "Ali Khan",

    passport: "AB123456",

    country: "Canada",

    visaType: "Visit Visa",

    insurance: "Pending",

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

  const [showForm, setShowForm] = useState(false);

  const [editingVisa, setEditingVisa] =
    useState<Visa | null>(null);

  const [search, setSearch] = useState("");

  const [visas, setVisas] = useState<Visa[]>(() => {

    const saved =
      localStorage.getItem(STORAGE_KEY);

    if (saved) {

      try {

        return JSON.parse(saved);

      } catch {

        return defaultData;

      }

    }

    return defaultData;

  });

  useEffect(() => {

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(visas)
    );

  }, [visas]);
  const filteredVisas = useMemo(() => {

    const keyword = search.toLowerCase();

    return visas.filter((visa) =>

      visa.applicant
        .toLowerCase()
        .includes(keyword)

      ||

      visa.passport
        .toLowerCase()
        .includes(keyword)

      ||

      visa.country
        .toLowerCase()
        .includes(keyword)

      ||

      visa.visaType
        .toLowerCase()
        .includes(keyword)

      ||

      visa.status
        .toLowerCase()
        .includes(keyword)

      ||

      visa.officer
        .toLowerCase()
        .includes(keyword)

      ||

      visa.visaId
        .toLowerCase()
        .includes(keyword)

    );

  }, [search, visas]);
  const totalCases = visas.length;

  const pendingCases =
    visas.filter(
      v => v.status === "Documents Pending"
    ).length;

  const approvedCases =
    visas.filter(
      v => v.status === "Approved"
    ).length;

  const rejectedCases =
    visas.filter(
      v => v.status === "Rejected"
    ).length;
  const generateVisaId = (country: string) => {

    const code =
      country.substring(0, 3).toUpperCase();

    const year =
      new Date().getFullYear();

    const serial =
      String(visas.length + 1).padStart(4, "0");

    return `${code}-${year}-${serial}`;

  };

  const handleSaveVisa = (
    
    data: Omit<Visa, "id" | "visaId" | "profit" | "createdDate" | "updatedDate">
    
  ) => {

    if (editingVisa) {

      const updated = visas.map((item) =>

        item.id === editingVisa.id

          ? {

              ...item,

              ...data,

              profit:
                data.selling - data.cost,

              updatedDate:
                new Date()
                  .toISOString()
                  .slice(0, 10),

            }

          : item

      );

      setVisas(updated);

      setEditingVisa(null);

      setShowForm(false);

      return;

    }

    const today =
      new Date()
        .toISOString()
        .slice(0, 10);

    const newVisa: Visa = {
  id: Date.now(),

  visaId: `VIS-${String(visas.length + 1).padStart(4, "0")}`,

  applicant: visa.applicant,
      visaId:
        generateVisaId(data.country),

      ...data,

      profit:
        data.selling - data.cost,

      createdDate: "",
updatedDate: "",

    };

    setVisas([...visas, newVisa]);

    setShowForm(false);

  };

  const handleDeleteVisa = (
    id: number
  ) => {

    if (
      !window.confirm(
        "Delete this visa record?"
      )
    )
      return;

    setVisas(
      visas.filter(
        (v) => v.id !== id
      )
    );

  };

  const handleEditVisa = (
    visa: Visa
  ) => {

    setEditingVisa(visa);

    setShowForm(true);

  };
  return (
<div className="visa-page">

  <div className="dashboard-grid">

    <div className="dashboard-card">
      <h3>{totalCases}</h3>
      <span>Total Cases</span>
    </div>

    <div className="dashboard-card pending">
      <h3>{pendingCases}</h3>
      <span>Pending</span>
    </div>

    <div className="dashboard-card approved">
      <h3>{approvedCases}</h3>
      <span>Approved</span>
    </div>

    <div className="dashboard-card rejected">
      <h3>{rejectedCases}</h3>
      <span>Rejected</span>
    </div>

  </div>

  <div className="visa-header">

    <div>

      <h2>Visa Management</h2>

      <p>
        Professional TravelOS CRM
      </p>

    </div>

    <button
      className="add-btn"
      onClick={() => {

        setEditingVisa(null);

        setShowForm(true);

      }}
    >
      + New Visa
    </button>

  </div>

  <input
    className="search-box"
    placeholder="Search Visa..."
    value={search}
    onChange={(e) =>
      setSearch(e.target.value)
    }
  />

  <table className="customer-table">

    <thead>

      <tr>

        <th>Visa ID</th>

        <th>Client</th>

        <th>Country</th>

        <th>Visa Type</th>

        <th>Status</th>

        <th>Profit</th>

        <th>Officer</th>

        <th>Action</th>

      </tr>

    </thead>

    <tbody>

      {filteredVisas.map((visa) => (

        <tr key={visa.id}>

          <td>{visa.visaId}</td>

          <td>{visa.applicant}</td>

          <td>{visa.country}</td>

          <td>{visa.visaType}</td>

          <td>

            <span className="status-badge">

              {visa.status}

            </span>

          </td>

          <td>

            PKR {visa.profit.toLocaleString()}

          </td>

          <td>{visa.officer}</td>

          <td>

            <button
              className="edit-btn"
              onClick={() =>
                handleEditVisa(visa)
              }
            >
              ✏ Edit
            </button>

            <button
              className="delete-btn"
              onClick={() =>
                handleDeleteVisa(visa.id)
              }
            >
              🗑 Delete
            </button>

          </td>

        </tr>

      ))}

    </tbody>

  </table>

  {showForm && (

    <VisaForm

      visa={editingVisa}

      onClose={() => {

        setShowForm(false);

        setEditingVisa(null);

      }}

      onSave={handleSaveVisa}

    />

  )}

</div>
);
}