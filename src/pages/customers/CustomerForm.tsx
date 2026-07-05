import "./CustomerForm.css";
import { useState } from "react";

type Props = {
  onClose: () => void;
};

export default function CustomerForm({ onClose }: Props) {

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");

  const handleSave = () => {

    console.log({
      fullName,
      email,
      phone,
      country,
    });

    alert("Customer Ready!");

    onClose();

  };

  return (
    <div className="form-overlay">

      <div className="form-modal">

        <div className="form-header">

          <h2>👤 Add New Customer</h2>

          <button
            className="close-btn"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        <div className="form-body">

          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            type="text"
            placeholder="Country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />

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
              Save Customer
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}