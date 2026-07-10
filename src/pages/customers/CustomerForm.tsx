import "./CustomerForm.css";
import { useEffect, useState } from "react";
type Customer = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  status: string;
};
type Props = {
  onClose: () => void;

  onSave: (customer: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
  }) => void;

  customer: Customer | null;
};

export default function CustomerForm({
  onClose,
  onSave,
  customer,
}: Props) {

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
const [photo, setPhoto] = useState<File | null>(null);
useEffect(() => {

  if (customer) {

    setFullName(customer.fullName);
    setEmail(customer.email);
    setPhone(customer.phone);
    setCountry(customer.country);

  } else {

    setFullName("");
    setEmail("");
    setPhone("");
    setCountry("");

  }

}, [customer]);
  const handleSave = () => {

    if (
      fullName.trim() === "" ||
      email.trim() === "" ||
      phone.trim() === "" ||
      country.trim() === ""
    ) {
      alert("Please fill all fields.");
      return;
    }

    onSave({
      fullName,
      email,
      phone,
      country,
    });

    onClose();
  };

  return (
    <div className="form-overlay">

      <div className="form-modal">

        <div className="form-header">

          <h2>
  {customer
    ? "✏️ Edit Customer"
    : "👤 Add New Customer"}
</h2>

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
  maxLength={11}
  onChange={(e) => {

    const value = e.target.value.replace(/\D/g, "");

    setPhone(value);

  }}
/>

          <input
            type="text"
            placeholder="Country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
<input
  type="file"
  accept="image/*"
  onChange={(e) => {
    if (e.target.files && e.target.files.length > 0) {
      setPhoto(e.target.files[0]);
    }
  }}
/>
          {photo && (
  <div
    style={{
      textAlign: "center",
      marginTop: "15px",
      marginBottom: "15px",
    }}
  >
    <img
      src={URL.createObjectURL(photo)}
      alt="Preview"
      style={{
        width: "100px",
        height: "100px",
        borderRadius: "50%",
        objectFit: "cover",
        border: "3px solid #2563eb",
      }}
    />
  </div>
)}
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
  {customer
    ? "Update Customer"
    : "Save Customer"}
</button>

          </div>

        </div>

      </div>

    </div>
  );
}