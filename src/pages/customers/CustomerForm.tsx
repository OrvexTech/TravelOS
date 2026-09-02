import "./CustomerForm.css";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";

type CustomerStatus =
  | "Active"
  | "Pending"
  | "Inactive";

type Customer = {
  id: number;

  fullName: string;
  email: string;
  phone: string;
  country: string;
  status: CustomerStatus;

  photo?: string;

  gender?: string;
  dateOfBirth?: string;
  cnic?: string;
  city?: string;
  address?: string;

  passportNumber?: string;
  passportIssueDate?: string;
  passportExpiryDate?: string;

  visaType?: string;
  notes?: string;
};

type CustomerFormData = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  status: CustomerStatus;

  photo: string;

  gender: string;
  dateOfBirth: string;
  cnic: string;
  city: string;
  address: string;

  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;

  visaType: string;
  notes: string;
};

type Props = {
  onClose: () => void;

  onSave: (
    customer: CustomerFormData
  ) => void;

  customer: Customer | null;
};

const countryList = [
  "Pakistan",
  "UAE",
  "Saudi Arabia",
  "Qatar",
  "Oman",
  "Bahrain",
  "Kuwait",
  "Canada",
  "USA",
  "UK",
  "Australia",
  "Thailand",
  "Malaysia",
  "Singapore",
  "China",
  "Turkey",
  "Other",
];

const genderList = [
  "Male",
  "Female",
  "Other",
];

const visaTypeList = [
  "Visit Visa",
  "Tourist Visa",
  "Business Visa",
  "Work Visa",
  "Student Visa",
  "Transit Visa",
  "Family Visa",
  "Other",
];

export default function CustomerForm({
  onClose,
  onSave,
  customer,
}: Props) {
  /* =====================================================
     BASIC INFORMATION
  ===================================================== */

  const [fullName, setFullName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [country, setCountry] =
    useState("");

  /* =====================================================
     PERSONAL INFORMATION
  ===================================================== */

  const [gender, setGender] =
    useState("");

  const [dateOfBirth, setDateOfBirth] =
    useState("");

  const [cnic, setCnic] =
    useState("");

  /* =====================================================
     ADDRESS INFORMATION
  ===================================================== */

  const [city, setCity] =
    useState("");

  const [address, setAddress] =
    useState("");

  /* =====================================================
     TRAVEL INFORMATION
  ===================================================== */

const [passportNumber, setPassportNumber] =
  useState("");

const [passportIssueDate, setPassportIssueDate] =
  useState("");

const [passportExpiryDate, setPassportExpiryDate] =
  useState("");

const [visaType, setVisaType] =
  useState("");

  /* =====================================================
     OTHER
  ===================================================== */

  const [notes, setNotes] =
    useState("");

  const [status, setStatus] =
    useState<CustomerStatus>("Active");

  /* =====================================================
     PHOTO
  ===================================================== */

  const [, setPhoto] =
    useState<File | null>(null);

  const [photoPreview, setPhotoPreview] =
    useState<string>("");

  /* =====================================================
     VALIDATION
  ===================================================== */

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  /* =====================================================
     LOADING
  ===================================================== */

  const [isSaving, setIsSaving] =
    useState(false);

  /* =====================================================
     LOAD CUSTOMER FOR EDIT
  ===================================================== */

  useEffect(() => {
    if (customer) {
      setFullName(
        customer.fullName || ""
      );

      setEmail(
        customer.email || ""
      );

      setPhone(
        customer.phone || ""
      );

      setCountry(
        customer.country || ""
      );

      setGender(
        customer.gender || ""
      );

      setDateOfBirth(
        customer.dateOfBirth || ""
      );

      setCnic(
        customer.cnic || ""
      );

      setCity(
        customer.city || ""
      );

      setAddress(
        customer.address || ""
      );

      setPassportNumber(
        customer.passportNumber || ""
      );

      setVisaType(
        customer.visaType || ""
      );

setPassportExpiryDate(
  customer.passportExpiryDate || ""
);

      setPassportIssueDate(
        customer.passportIssueDate || ""
      );

      setPassportExpiryDate(
        customer.passportExpiryDate || ""
      );

      setNotes(
        customer.notes || ""
      );

      setStatus(
        customer.status || "Active"
      );
    } else {
      resetForm();
    }

    setErrors({});
    setPhoto(null);
    setPhotoPreview("");
  }, [customer]);

  /* =====================================================
     RESET FORM
  ===================================================== */

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setCountry("");

    setGender("");
    setDateOfBirth("");
    setCnic("");

    setCity("");
    setAddress("");

    setPassportNumber("");
    setPassportIssueDate("");
    setPassportExpiryDate("");

    setVisaType("");

    setNotes("");
    setStatus("Active");

    setPhoto(null);
    setPhotoPreview("");

    setErrors({});
  };

  /* =====================================================
     PHOTO CHANGE
  ===================================================== */

  const handlePhotoChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({
        ...current,
        photo:
          "Please select a valid image file.",
      }));

      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setErrors((current) => ({
        ...current,
        photo:
          "Image size must be less than 5 MB.",
      }));

      return;
    }

    setPhoto(file);

    const previewUrl =
      URL.createObjectURL(file);

    setPhotoPreview(previewUrl);

    setErrors((current) => {
      const updated = {
        ...current,
      };

      delete updated.photo;

      return updated;
    });
  };

  /* =====================================================
     REMOVE PHOTO
  ===================================================== */

  const handleRemovePhoto = () => {
    setPhoto(null);
    setPhotoPreview("");

    const fileInput =
      document.getElementById(
        "customer-photo"
      ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  };

  /* =====================================================
     PHONE CHANGE
  ===================================================== */

  const handlePhoneChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const value =
      event.target.value.replace(
        /\D/g,
        ""
      );

    setPhone(
      value.slice(0, 15)
    );
  };

  /* =====================================================
     CNIC CHANGE
  ===================================================== */

  const handleCnicChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const value =
      event.target.value.replace(
        /\D/g,
        ""
      );

    setCnic(
      value.slice(0, 13)
    );
  };

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateForm = () => {
    const newErrors: Record<
      string,
      string
    > = {};

    if (!fullName.trim()) {
      newErrors.fullName =
        "Full name is required.";
    }

    if (!email.trim()) {
      newErrors.email =
        "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {
      newErrors.email =
        "Please enter a valid email address.";
    }

    if (!phone.trim()) {
      newErrors.phone =
        "Phone number is required.";
    } else if (
      phone.trim().length < 7
    ) {
      newErrors.phone =
        "Please enter a valid phone number.";
    }

    if (!country.trim()) {
      newErrors.country =
        "Country is required.";
    }

    if (
      cnic.trim() &&
      cnic.trim().length !== 13
    ) {
      newErrors.cnic =
        "CNIC must contain 13 digits.";
    }

    setErrors(newErrors);

    return (
      Object.keys(newErrors)
        .length === 0
    );
  };

  /* =====================================================
     SAVE CUSTOMER
  ===================================================== */

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);

onSave({
  fullName: fullName.trim(),
  email: email.trim(),
  phone: phone.trim(),
  country: country.trim(),

  status,

  photo: photoPreview || "",

  gender: gender.trim(),
  dateOfBirth,
  cnic: cnic.trim(),

  city: city.trim(),
  address: address.trim(),

  passportNumber:
    passportNumber.trim(),

  passportIssueDate: "",

  passportExpiryDate: "",

  visaType: visaType.trim(),
  notes: notes.trim(),
});

    setIsSaving(false);

    onClose();
  };

  /* =====================================================
     ESCAPE KEY
  ===================================================== */

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (
        event.key === "Escape"
      ) {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose]);

  /* =====================================================
     CLEAN PHOTO URL
  ===================================================== */

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(
          photoPreview
        );
      }
    };
  }, [photoPreview]);

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className="customer-form-overlay"
      onClick={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div
        className="customer-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-form-title"
      >

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="customer-form-header">

          <div className="customer-form-heading">

            <div className="customer-form-heading-icon">
              {customer
                ? "✏️"
                : "👤"}
            </div>

            <div>

              <h2 id="customer-form-title">
                {customer
                  ? "Edit Customer"
                  : "Add New Customer"}
              </h2>

              <p>
                {customer
                  ? "Update customer information and records."
                  : "Create a new customer record."}
              </p>

            </div>

          </div>

          <button
            type="button"
            className="customer-form-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>

        </div>

        {/* =================================================
            BODY
        ================================================= */}

        <div className="customer-form-body">

          {/* =================================================
              PROFILE SECTION
          ================================================= */}

          <div className="customer-form-section">

            <div className="customer-form-section-title">

              <span>
                👤
              </span>

              <div>

                <h3>
                  Customer Profile
                </h3>

                <p>
                  Add customer photo and
                  basic identification details.
                </p>

              </div>

            </div>

            <div className="customer-profile-upload">

              <div className="customer-photo-preview">

                {photoPreview ? (
                  <img
                    src={
                      photoPreview
                    }
                    alt="Customer preview"
                  />
                ) : (
                  <div className="customer-photo-placeholder">
                    <span>
                      👤
                    </span>
                  </div>
                )}

              </div>

              <div className="customer-photo-content">

                <strong>
                  Customer Photo
                </strong>

                <span>
                  JPG, PNG or WEBP.
                  Maximum 5 MB.
                </span>

                <div className="customer-photo-actions">

                  <label
                    htmlFor="customer-photo"
                    className="customer-upload-btn"
                  >
                    📷{" "}
                    {photoPreview
                      ? "Change Photo"
                      : "Upload Photo"}
                  </label>

                  {photoPreview && (
                    <button
                      type="button"
                      className="customer-remove-photo-btn"
                      onClick={
                        handleRemovePhoto
                      }
                    >
                      Remove
                    </button>
                  )}

                </div>

                <input
                  id="customer-photo"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="customer-hidden-file"
                  onChange={
                    handlePhotoChange
                  }
                />

                {errors.photo && (
                  <small className="customer-field-error">
                    {errors.photo}
                  </small>
                )}

              </div>

            </div>

          </div>

          {/* =================================================
              BASIC INFORMATION
          ================================================= */}

          <div className="customer-form-section">

            <div className="customer-form-section-title">

              <span>
                📋
              </span>

              <div>

                <h3>
                  Basic Information
                </h3>

                <p>
                  Required customer information.
                </p>

              </div>

            </div>

            <div className="customer-form-grid">

              <div className="customer-field">

                <label htmlFor="fullName">
                  Full Name
                  <span>*</span>
                </label>

                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter full name"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(
                      event.target.value
                    )
                  }
                  className={
                    errors.fullName
                      ? "customer-input-error"
                      : ""
                  }
                />

                {errors.fullName && (
                  <small className="customer-field-error">
                    {errors.fullName}
                  </small>
                )}

              </div>

              <div className="customer-field">

                <label htmlFor="email">
                  Email Address
                  <span>*</span>
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  className={
                    errors.email
                      ? "customer-input-error"
                      : ""
                  }
                />

                {errors.email && (
                  <small className="customer-field-error">
                    {errors.email}
                  </small>
                )}

              </div>

              <div className="customer-field">

                <label htmlFor="phone">
                  Phone Number
                  <span>*</span>
                </label>

                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="03001234567"
                  value={phone}
                  maxLength={15}
                  onChange={
                    handlePhoneChange
                  }
                  className={
                    errors.phone
                      ? "customer-input-error"
                      : ""
                  }
                />

                {errors.phone && (
                  <small className="customer-field-error">
                    {errors.phone}
                  </small>
                )}

              </div>

              <div className="customer-field">

                <label htmlFor="country">
                  Country
                  <span>*</span>
                </label>

                <select
                  id="country"
                  value={country}
                  onChange={(event) =>
                    setCountry(
                      event.target.value
                    )
                  }
                  className={
                    errors.country
                      ? "customer-input-error"
                      : ""
                  }
                >

                  <option value="">
                    Select country
                  </option>

                  {countryList.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    )
                  )}

                </select>

                {errors.country && (
                  <small className="customer-field-error">
                    {errors.country}
                  </small>
                )}

              </div>

            </div>

          </div>

          {/* =================================================
              PERSONAL INFORMATION
          ================================================= */}

          <div className="customer-form-section">

            <div className="customer-form-section-title">

              <span>
                🪪
              </span>

              <div>

                <h3>
                  Personal Information
                </h3>

                <p>
                  Additional identification details.
                </p>

              </div>

            </div>

            <div className="customer-form-grid">

              <div className="customer-field">

                <label htmlFor="gender">
                  Gender
                </label>

                <select
                  id="gender"
                  value={gender}
                  onChange={(event) =>
                    setGender(
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    Select gender
                  </option>

                  {genderList.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    )
                  )}

                </select>

              </div>

              <div className="customer-field">

                <label htmlFor="dateOfBirth">
                  Date of Birth
                </label>

                <input
                  id="dateOfBirth"
                  type="date"
                  value={
                    dateOfBirth
                  }
                  onChange={(event) =>
                    setDateOfBirth(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="customer-field">

                <label htmlFor="cnic">
                  CNIC
                </label>

                <input
                  id="cnic"
                  type="text"
                  inputMode="numeric"
                  placeholder="4210112345671"
                  value={cnic}
                  maxLength={13}
                  onChange={
                    handleCnicChange
                  }
                  className={
                    errors.cnic
                      ? "customer-input-error"
                      : ""
                  }
                />

                {errors.cnic && (
                  <small className="customer-field-error">
                    {errors.cnic}
                  </small>
                )}

              </div>

            </div>

          </div>

          {/* =================================================
              ADDRESS
          ================================================= */}

          <div className="customer-form-section">

            <div className="customer-form-section-title">

              <span>
                📍
              </span>

              <div>

                <h3>
                  Address Information
                </h3>

                <p>
                  Customer location and address.
                </p>

              </div>

            </div>

            <div className="customer-form-grid">

              <div className="customer-field">

                <label htmlFor="city">
                  City
                </label>

                <input
                  id="city"
                  type="text"
                  placeholder="Karachi"
                  value={city}
                  onChange={(event) =>
                    setCity(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="customer-field customer-field-full">

                <label htmlFor="address">
                  Address
                </label>

                <textarea
                  id="address"
                  rows={3}
                  placeholder="Enter complete address"
                  value={address}
                  onChange={(event) =>
                    setAddress(
                      event.target.value
                    )
                  }
                />

              </div>

            </div>

          </div>

          {/* =================================================
              TRAVEL INFORMATION
          ================================================= */}

          <div className="customer-form-section">

            <div className="customer-form-section-title">

              <span>
                ✈️
              </span>

              <div>

                <h3>
                  Travel Information
                </h3>

                <p>
                  Passport and visa related information.
                </p>

              </div>

            </div>

            <div className="customer-form-grid">

              {/* PASSPORT NUMBER */}

              {/* PASSPORT ISSUE DATE */}

<div className="customer-field">

  <label htmlFor="passportIssueDate">
    Passport Issue Date
  </label>

  <input
    id="passportIssueDate"
    type="date"
    value={passportIssueDate}
    onChange={(event) =>
      setPassportIssueDate(
        event.target.value
      )
    }
  />

</div>


{/* PASSPORT EXPIRY DATE */}

<div className="customer-field">

  <label htmlFor="passportExpiryDate">
    Passport Expiry Date
  </label>

  <input
    id="passportExpiryDate"
    type="date"
    value={passportExpiryDate}
    onChange={(event) =>
      setPassportExpiryDate(
        event.target.value
      )
    }
  />

</div>

              <div className="customer-field">

                <label htmlFor="passportNumber">
                  Passport Number
                </label>

                <input
                  id="passportNumber"
                  type="text"
                  placeholder="Passport number"
                  value={
                    passportNumber
                  }
                  onChange={(event) =>
                    setPassportNumber(
                      event.target.value
                        .toUpperCase()
                    )
                  }
                />

                <div className="customer-field">

  <label htmlFor="passportIssueDate">
    Passport Issue Date
  </label>

  <input
    id="passportIssueDate"
    type="date"
    value={passportIssueDate}
    onChange={(event) =>
      setPassportIssueDate(
        event.target.value
      )
    }
  />

</div>

<div className="customer-field">

  <label htmlFor="passportExpiryDate">
    Passport Expiry Date
  </label>

  <input
    id="passportExpiryDate"
    type="date"
    value={passportExpiryDate}
    onChange={(event) =>
      setPassportExpiryDate(
        event.target.value
      )
    }
  />

</div>

              </div>

              {/* PASSPORT ISSUE DATE */}

              <div className="customer-field">

                <label htmlFor="passportIssueDate">
                  Passport Issue Date
                </label>

                <input
                  id="passportIssueDate"
                  type="date"
                  value={
                    passportIssueDate
                  }
                  onChange={(event) =>
                    setPassportIssueDate(
                      event.target.value
                    )
                  }
                />

              </div>

              {/* PASSPORT EXPIRY DATE */}

              <div className="customer-field">

                <label htmlFor="passportExpiryDate">
                  Passport Expiry Date
                </label>

                <input
                  id="passportExpiryDate"
                  type="date"
                  value={
                    passportExpiryDate
                  }
                  onChange={(event) =>
                    setPassportExpiryDate(
                      event.target.value
                    )
                  }
                />

              </div>

              {/* VISA TYPE */}

              <div className="customer-field">

                <label htmlFor="visaType">
                  Visa Type
                </label>

                <select
                  id="visaType"
                  value={visaType}
                  onChange={(event) =>
                    setVisaType(
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    Select visa type
                  </option>

                  {visaTypeList.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    )
                  )}

                </select>

              </div>

              {/* STATUS */}

              <div className="customer-field">

                <label htmlFor="status">
                  Customer Status
                </label>

                <select
                  id="status"
                  value={status}
                  onChange={(event) =>
                    setStatus(
                      event.target
                        .value as CustomerStatus
                    )
                  }
                >

                  <option value="Active">
                    Active
                  </option>

                  <option value="Pending">
                    Pending
                  </option>

                  <option value="Inactive">
                    Inactive
                  </option>

                </select>

              </div>

            </div>

          </div>

          {/* =================================================
              NOTES
          ================================================= */}

          <div className="customer-form-section">

            <div className="customer-form-section-title">

              <span>
                📝
              </span>

              <div>

                <h3>
                  Notes
                </h3>

                <p>
                  Optional internal notes.
                </p>

              </div>

            </div>

            <div className="customer-field customer-field-full">

              <textarea
                id="notes"
                rows={4}
                placeholder="Add any additional notes about this customer..."
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value
                  )
                }
              />

            </div>

          </div>

        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="customer-form-footer">

          <button
            type="button"
            className="customer-cancel-btn"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </button>

          <button
            type="button"
            className="customer-save-btn"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving
              ? "Saving..."
              : customer
              ? "✓ Update Customer"
              : "✓ Save Customer"}
          </button>

        </div>

      </div>
    </div>
  );
}