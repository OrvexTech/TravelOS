import "./VisaForm.css";
import { useEffect, useState } from "react";
import type { Visa } from "./Visa";

type Props = {
  visa: Visa | null;
  onClose: () => void;
  onSave: (visa: Omit<Visa, "id">) => void;
};

export default function VisaForm({
  visa,
  onClose,
  onSave,
}: Props) {
  const [applicant, setApplicant] = useState("");
  const [passport, setPassport] = useState("");
  const [country, setCountry] = useState("");
  const [visaType, setVisaType] = useState("Visit Visa");
  const [status, setStatus] = useState("Pending");
  const [officer, setOfficer] = useState("Waqar Ali");
const [notes, setNotes] = useState("");

const [embassyAppointment, setEmbassyAppointment] = useState("");

const [passportCollection, setPassportCollection] = useState("");

const [travelDate, setTravelDate] = useState("");

const [arrivalCard, setArrivalCard] = useState("-");

const [arrivalStatus, setArrivalStatus] = useState("-");

const [reportingRequired, setReportingRequired] = useState("-");

const [reportingStatus, setReportingStatus] = useState("-");

const [cost, setCost] = useState(0);

const [selling, setSelling] = useState(0);
  useEffect(() => {
    if (visa) {
      setApplicant(visa.applicant);
      setPassport(visa.passport);
      setCountry(visa.country);
      setVisaType(visa.visaType);
      setStatus(visa.status);
      setOfficer(visa.officer);
    } else {
      setApplicant("");
      setPassport("");
      setCountry("");
      setVisaType("Visit Visa");
      setStatus("Pending");
      setOfficer("Waqar Ali");
    }
  }, [visa]);

  const handleSave = () => {
    if (
      applicant.trim() === "" ||
      passport.trim() === "" ||
      country.trim() === ""
    ) {
      alert("Please fill all required fields.");
      return;
    }

  onSave({
  applicant,
  passport,
  country,
  visaType,


  embassyAppointment,
  passportCollection,
  travelDate,

  arrivalCard,
  arrivalStatus,

  reportingRequired,
  reportingStatus,

  status,

  cost,
  selling,
  profit: selling - cost,

  visaId: "",

  createdDate: "",

  updatedDate: "",

  notes,

  officer,
});

    onClose();
  };

  return (
    <div className="form-overlay">
      <div className="form-modal">

        <div className="form-header">
          <h2>
            {visa ? "✏ Edit Visa" : "🛂 New Visa"}
          </h2>

          <button
            className="close-btn"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="form-body">

          <div>
  <label>Applicant Name</label>
  <div>
  <label>Applicant Name</label>

  <input
    type="text"
    value={applicant}
    onChange={(e) =>
      setApplicant(e.target.value)
    }
  />
</div>
</div>

          <div>
  <label>Passport Number</label>
  <div>
  <label>Passport Number</label>

  <input
    type="text"
    value={passport}
    onChange={(e) =>
      setPassport(e.target.value)
    }
  />
</div>
</div>

          <div>
  <label>Country</label>

  <input
    type="text"
    value={country}
    onChange={(e) =>
      setCountry(e.target.value)
    }
  />
</div>
<div>
<label>Embassy Appointment</label>

<input
type="date"
value={embassyAppointment}
onChange={(e)=>setEmbassyAppointment(e.target.value)}
/>

</div>

<input
  type="date"
  value={passportCollection}
  onChange={(e) => setPassportCollection(e.target.value)}
/>

<input
  type="date"
  value={travelDate}
  onChange={(e) => setTravelDate(e.target.value)}
/>

          <select
            value={visaType}
            onChange={(e) =>
              setVisaType(e.target.value)
            }
          >
            <option>Visit Visa</option>
            <option>Tourist Visa</option>
            <option>Business Visa</option>
            <option>Employment Visa</option>
            <option>Student Visa</option>
            <option>Medical Visa</option>
            <option>Transit Visa</option>
            <option>Family Visit Visa</option>
            <option>Residence Visa</option>
            <option>Umrah Visa</option>
            <option>Hajj Visa</option>
          </select>

          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
          >
            <option>Pending</option>
            <option>Processing</option>
            <option>Approved</option>
            <option>Rejected</option>
            <option>Completed</option>
          </select>
<select
  value={arrivalCard}
  onChange={(e) => setArrivalCard(e.target.value)}
>
  <option value="-">Arrival Card</option>
  <option value="Yes">Yes</option>
  <option value="No">No</option>
</select>

<select
  value={arrivalStatus}
  onChange={(e) => setArrivalStatus(e.target.value)}
>
  <option value="-">Arrival Status</option>
  <option>Pending</option>
  <option>Completed</option>
</select>

<select
  value={reportingRequired}
  onChange={(e) => setReportingRequired(e.target.value)}
>
  <option value="-">Reporting Required</option>
  <option>Yes</option>
  <option>No</option>
</select>

<select
  value={reportingStatus}
  onChange={(e) => setReportingStatus(e.target.value)}
>
  <option value="-">Reporting Status</option>
  <option>Pending</option>
  <option>Completed</option>
</select>
          <input
            type="text"
            placeholder="Officer Name"
            value={officer}
            onChange={(e) =>
              setOfficer(e.target.value)
            }
          />

<div>
  <label>Embassy Appointment</label>

  <input
    type="date"
    value={embassyAppointment}
    onChange={(e) => setEmbassyAppointment(e.target.value)}
  />
</div>

<div>
  <label>Passport Collection</label>

  <input
    type="date"
    value={passportCollection}
    onChange={(e) => setPassportCollection(e.target.value)}
  />
</div>

<div>
  <label>Travel Date</label>

  <input
    type="date"
    value={travelDate}
    onChange={(e) => setTravelDate(e.target.value)}
  />
</div>
          <textarea
  placeholder="Notes"
  value={notes}
  onChange={(e) => setNotes(e.target.value)}
  rows={4}
/>
<input
  type="number"
  placeholder="Visa Cost"
  value={cost}
  onChange={(e) => setCost(Number(e.target.value))}
 />

<input
  type="number"
  placeholder="Selling Price"
  value={selling}
  onChange={(e) => setSelling(Number(e.target.value))}
 />

<input
  type="number"
  placeholder="Profit"
  value={selling - cost}
  readOnly
/>
        </div>
<input
  type="number"
  placeholder="Visa Cost"
  value={cost}
  onChange={(e) => setCost(Number(e.target.value))}
 />

<input
  type="number"
  placeholder="Selling Price"
  value={selling}
  onChange={(e) => setSelling(Number(e.target.value))}
 />

<div className="profit-box">
  <strong>
    Profit :
    <span>
      {" "}
      PKR {(selling - cost).toLocaleString()}
    </span>
  </strong>
</div>
        <div className="form-footer">

          <button
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="save-btn"
            onClick={handleSave}
          >
            {visa ? "Update Visa" : "Save Visa"}
          </button>

        </div>

      </div>
    </div>
  );
}