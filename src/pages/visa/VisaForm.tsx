import "./VisaForm.css";
import { useEffect, useState } from "react";
import type { Visa } from "./Visa";

type PassportLookup = {
  id: number;
  customerId?: string;
  customerName?: string;
  passportNumber?: string;
  nationality?: string;
  gender?: string;
  dateOfBirth?: string;
  issueDate?: string;
  expiryDate?: string;
  cnic?: string;
  mobile?: string;
  email?: string;
};

type Props = {
  visa: Visa | null;
    customerId?: string;
  onClose: () => void;

 onSave: (
  visa: Omit<
    Visa,
    "id" | "visaId" | "profit" | "createdDate" | "updatedDate"
  >
) => void;
};

export default function VisaForm({
  visa,
  onClose,
  onSave,
}: Props) {
  /* =====================================================
     BASIC VISA INFORMATION
  ===================================================== */

  const [applicant, setApplicant] =
    useState("");

  const [passport, setPassport] =
    useState("");

  const [country, setCountry] =
    useState("");

  const [selectedPassportId, setSelectedPassportId] =
    useState("");

  /* =====================================================
     VISA INFORMATION
  ===================================================== */

  const [visaType, setVisaType] =
    useState("Visit Visa");

  const [status, setStatus] =
    useState("Pending");

  const [officer, setOfficer] =
    useState("Waqar Ali");

  /* =====================================================
     EMBASSY & TRAVEL
  ===================================================== */

  const [embassyAppointment, setEmbassyAppointment] =
    useState("");

  const [passportCollection, setPassportCollection] =
    useState("");

  const [travelDate, setTravelDate] =
    useState("");

  /* =====================================================
     ARRIVAL & REPORTING
  ===================================================== */

  const [arrivalCard, setArrivalCard] =
    useState("No");

  const [arrivalStatus, setArrivalStatus] =
    useState("Pending");

  const [reportingRequired, setReportingRequired] =
    useState("No");

  const [reportingStatus, setReportingStatus] =
    useState("Pending");

  /* =====================================================
     ADDITIONAL INFORMATION
  ===================================================== */

  const [notes, setNotes] =
    useState("");

  /* =====================================================
     FINANCIAL
  ===================================================== */

  const [cost, setCost] =
    useState(0);

  const [selling, setSelling] =
    useState(0);

  /* =====================================================
     LOAD VISA / RESET FORM
  ===================================================== */

  useEffect(() => {
    if (!visa) {
      setApplicant("");
      setPassport("");
      setCountry("");
      setSelectedPassportId("");

      setVisaType("Visit Visa");
      setStatus("Pending");
      setOfficer("Waqar Ali");

      setEmbassyAppointment("");
      setPassportCollection("");
      setTravelDate("");

      setArrivalCard("No");
      setArrivalStatus("Pending");

      setReportingRequired("No");
      setReportingStatus("Pending");

      setCost(0);
      setSelling(0);

      setNotes("");

      return;
    }

    setApplicant(
      visa.applicant || ""
    );

    setPassport(
      visa.passport || ""
    );

    setCountry(
      visa.country || ""
    );

    setVisaType(
      visa.visaType || "Visit Visa"
    );

    setStatus(
      visa.status || "Pending"
    );

    setOfficer(
      visa.officer || "Waqar Ali"
    );

    setEmbassyAppointment(
      visa.embassyAppointment || ""
    );

    setPassportCollection(
      visa.passportCollection || ""
    );

    setTravelDate(
      visa.travelDate || ""
    );

    setArrivalCard(
      visa.arrivalCard || "No"
    );

    setArrivalStatus(
      visa.arrivalStatus || "Pending"
    );

    setReportingRequired(
      visa.reportingRequired || "No"
    );

    setReportingStatus(
      visa.reportingStatus || "Pending"
    );

    setCost(
      visa.cost || 0
    );

    setSelling(
      visa.selling || 0
    );

    setNotes(
      visa.notes || ""
    );

    /*
      When editing an old visa, try to find the
      matching passport record using passport number.
    */
    try {
      const savedPassports =
        localStorage.getItem(
          "travelos_passports_v1"
        );

      if (!savedPassports) {
        setSelectedPassportId("");
        return;
      }

      const passports =
        JSON.parse(savedPassports);

      if (!Array.isArray(passports)) {
        setSelectedPassportId("");
        return;
      }

      const matchingPassport =
        passports.find(
          (item: PassportLookup) =>
            item.passportNumber ===
            visa.passport
        );

      if (matchingPassport) {
        setSelectedPassportId(
          String(matchingPassport.id)
        );
      } else {
        setSelectedPassportId("");
      }
    } catch (error) {
      console.error(
        "Unable to restore passport selection:",
        error
      );

      setSelectedPassportId("");
    }
  }, [visa]);

  /* =====================================================
     LOAD PASSPORT LIST
  ===================================================== */

  const getSavedPassports =
    (): PassportLookup[] => {
      try {
        const savedPassports =
          localStorage.getItem(
            "travelos_passports_v1"
          );

        if (!savedPassports) {
          return [];
        }

        const passports =
          JSON.parse(savedPassports);

        if (!Array.isArray(passports)) {
          return [];
        }

        return passports;
      } catch (error) {
        console.error(
          "Unable to load passports:",
          error
        );

        return [];
      }
    };

  /* =====================================================
     CUSTOMER / PASSPORT SELECTION
  ===================================================== */

  const handlePassportSelection = (
    selectedId: string
  ) => {
    setSelectedPassportId(
      selectedId
    );

    /*
      Clear fields when nothing is selected.
    */
    if (!selectedId) {
      setApplicant("");
      setPassport("");
      setCountry("");

      return;
    }

    const passports =
      getSavedPassports();

    const selectedPassport =
      passports.find(
        (item) =>
          String(item.id) ===
          selectedId
      );

    if (!selectedPassport) {
      console.warn(
        "Selected passport record was not found."
      );

      return;
    }

    /*
      PASSPORT → VISA AUTO FILL
    */

    setApplicant(
      selectedPassport.customerName ||
        ""
    );

    setPassport(
      selectedPassport.passportNumber ||
        ""
    );

    setCountry(
      selectedPassport.nationality ||
        ""
    );
  };

  /* =====================================================
     SAVE VISA
  ===================================================== */

  const handleSave = () => {
    if (
      !applicant.trim() ||
      !passport.trim() ||
      !country.trim()
    ) {
      alert(
        "Please select a customer/passport and make sure Applicant, Passport and Country are filled."
      );

      return;
    }

    onSave({
     customerId:
  selectedPassportId
    ? (
        getSavedPassports().find(
          (item) =>
            String(item.id) === selectedPassportId
        )?.customerId || ""
      )
    : "",
  
      applicant:
        applicant.trim(),

      passport:
        passport.trim(),

      country:
        country.trim(),

      visaType,

      status,

      embassyAppointment,

      passportCollection,

      travelDate,

      arrivalCard,

      arrivalStatus,

      reportingRequired,

      reportingStatus,

      officer,

      notes,

      cost,

      selling,
    });

    onClose();
  };

  /* =====================================================
     SAVED PASSPORTS FOR DROPDOWN
  ===================================================== */

  const savedPassports =
    getSavedPassports();

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="form-overlay">

      <div className="form-modal landscape">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="form-header">

          <div className="form-title">

            <h2>
              {visa
                ? "✏ Edit Visa"
                : "🛂 New Visa"}
            </h2>

            <p>
              TravelOS CRM Professional Visa Management
            </p>

          </div>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        {/* =================================================
            BODY
        ================================================= */}

        <div className="form-body">

          {/* =================================================
              APPLICANT INFORMATION
          ================================================= */}

          <h3 className="section-title">
            Applicant Information
          </h3>

          {/* CUSTOMER / PASSPORT */}

          <div className="form-group">

            <label>
              Customer / Passport
            </label>

            <select
              value={selectedPassportId}
              onChange={(event) =>
                handlePassportSelection(
                  event.target.value
                )
              }
            >

              <option value="">
                Select Customer / Passport
              </option>

              {savedPassports.map(
                (item) => (

                  <option
                    key={item.id}
                    value={String(
                      item.id
                    )}
                  >

                    {item.customerName ||
                      "Unknown Customer"}

                    {" — "}

                    {item.passportNumber ||
                      "No Passport"}

                  </option>

                )
              )}

            </select>

          </div>

          {/* CUSTOMER NAME / APPLICANT */}

          <div className="form-group">

            <label>
              Customer Name / Applicant
            </label>

            <input
              type="text"
              value={applicant}
              onChange={(event) =>
                setApplicant(
                  event.target.value
                )
              }
              placeholder="Customer name"
            />

          </div>

          {/* PASSPORT NUMBER */}

          <div className="form-group">

            <label>
              Passport Number
            </label>

            <input
              type="text"
              value={passport}
              onChange={(event) =>
                setPassport(
                  event.target.value.toUpperCase()
                )
              }
              placeholder="Passport number"
            />

          </div>

          {/* COUNTRY */}

          <div className="form-group">

            <label>
              Country / Nationality
            </label>

            <input
              type="text"
              value={country}
              onChange={(event) =>
                setCountry(
                  event.target.value
                )
              }
              placeholder="Country / Nationality"
            />

          </div>

          {/* VISA TYPE */}

          <div className="form-group">

            <label>
              Visa Type
            </label>

            <select
              value={visaType}
              onChange={(event) =>
                setVisaType(
                  event.target.value
                )
              }
            >

              <option value="Visit Visa">
                Visit Visa
              </option>

              <option value="Tourist Visa">
                Tourist Visa
              </option>

              <option value="Business Visa">
                Business Visa
              </option>

              <option value="Employment Visa">
                Employment Visa
              </option>

              <option value="Student Visa">
                Student Visa
              </option>

              <option value="Medical Visa">
                Medical Visa
              </option>

              <option value="Residence Visa">
                Residence Visa
              </option>

            </select>

          </div>

          {/* =================================================
              EMBASSY & TRAVEL
          ================================================= */}

          <h3 className="section-title">
            Embassy & Travel
          </h3>

          <div className="form-group">

            <label>
              Embassy Appointment
            </label>

            <input
              type="date"
              value={
                embassyAppointment
              }
              onChange={(event) =>
                setEmbassyAppointment(
                  event.target.value
                )
              }
            />

          </div>

          <div className="form-group">

            <label>
              Passport Collection
            </label>

            <input
              type="date"
              value={
                passportCollection
              }
              onChange={(event) =>
                setPassportCollection(
                  event.target.value
                )
              }
            />

          </div>

          <div className="form-group">

            <label>
              Travel Date
            </label>

            <input
              type="date"
              value={travelDate}
              onChange={(event) =>
                setTravelDate(
                  event.target.value
                )
              }
            />

          </div>

          <div className="form-group">

            <label>
              Current Status
            </label>

            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value
                )
              }
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Processing">
                Processing
              </option>

              <option value="Approved">
                Approved
              </option>

              <option value="Rejected">
                Rejected
              </option>

              <option value="Completed">
                Completed
              </option>

            </select>

          </div>

          {/* =================================================
              ARRIVAL & REPORTING
          ================================================= */}

          <h3 className="section-title">
            Arrival & Reporting
          </h3>

          <div className="form-group">

            <label>
              Arrival Card
            </label>

            <select
              value={arrivalCard}
              onChange={(event) =>
                setArrivalCard(
                  event.target.value
                )
              }
            >

              <option value="Yes">
                Yes
              </option>

              <option value="No">
                No
              </option>

            </select>

          </div>

          <div className="form-group">

            <label>
              Arrival Status
            </label>

            <select
              value={arrivalStatus}
              onChange={(event) =>
                setArrivalStatus(
                  event.target.value
                )
              }
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Completed">
                Completed
              </option>

            </select>

          </div>

          <div className="form-group">

            <label>
              Reporting Required
            </label>

            <select
              value={reportingRequired}
              onChange={(event) =>
                setReportingRequired(
                  event.target.value
                )
              }
            >

              <option value="Yes">
                Yes
              </option>

              <option value="No">
                No
              </option>

            </select>

          </div>

          <div className="form-group">

            <label>
              Reporting Status
            </label>

            <select
              value={reportingStatus}
              onChange={(event) =>
                setReportingStatus(
                  event.target.value
                )
              }
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Completed">
                Completed
              </option>

            </select>

          </div>

          <div className="form-group">

            <label>
              Officer Name
            </label>

            <input
              type="text"
              value={officer}
              onChange={(event) =>
                setOfficer(
                  event.target.value
                )
              }
            />

          </div>

          {/* =================================================
              ADDITIONAL INFORMATION
          ================================================= */}

          <h3 className="section-title">
            Additional Information
          </h3>

          <div className="form-group full-width">

            <label>
              Notes
            </label>

            <textarea
              rows={4}
              value={notes}
              onChange={(event) =>
                setNotes(
                  event.target.value
                )
              }
            />

          </div>

          {/* =================================================
              FINANCIAL INFORMATION
          ================================================= */}

          <h3 className="section-title">
            Financial Information
          </h3>

          <div className="form-group">

            <label>
              Visa Cost (PKR)
            </label>

            <input
              type="number"
              value={cost}
              onChange={(event) =>
                setCost(
                  Number(
                    event.target.value
                  )
                )
              }
            />

          </div>

          <div className="form-group">

            <label>
              Selling Price (PKR)
            </label>

            <input
              type="number"
              value={selling}
              onChange={(event) =>
                setSelling(
                  Number(
                    event.target.value
                  )
                )
              }
            />

          </div>

          {/* =================================================
              PROFIT
          ================================================= */}

          <div className="profit-box">

            <strong>

              Profit :

              <span>
                {" "}
                PKR{" "}
                {(
                  selling - cost
                ).toLocaleString()}
              </span>

            </strong>

          </div>

        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="form-footer">

          <button
            type="button"
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="save-btn"
            onClick={handleSave}
          >
            {visa
              ? "Update Visa"
              : "Save Visa"}
          </button>

        </div>

      </div>

    </div>
  );
}