import "./PassportForm.css";

import {
  useEffect,
  useRef,
  useState,
} from "react";

type CustomerLookup = { 
id: number;
customerId?: string; 
fullName: string; 
email: string; 
phone: string; 
country: string; 
cnic?: string; 
gender?: string; 
dateOfBirth?: string; /* CUSTOMER → PASSPORT DATA */ passportNumber?: string; 
passportIssueDate?: string; 
passportExpiryDate?: string; 
};

import type {
  ChangeEvent,
  DragEvent,
  FormEvent,
} from "react";

import type { PassportRecord } from "./Passport";

import { scanPassport } from "./passportOCR";

type Props = {
  passport: PassportRecord | null;

  onClose: () => void;

  onSave: (
    data: Omit<
      PassportRecord,
      | "id"
      | "passportId"
      | "expiryStatus"
      | "createdDate"
      | "updatedDate"
    >
  ) => void;
};

type FormData = Omit<
  PassportRecord,
  | "id"
  | "passportId"
  | "expiryStatus"
  | "createdDate"
  | "updatedDate"
>;

const emptyForm: FormData = {
  customerId: "",

  customerName: "",

  passportNumber: "",
  nationality: "",
  gender: "",
  dateOfBirth: "",
  issueDate: "",
  expiryDate: "",

  cnic: "",
  mobile: "",
  email: "",

  passportScan: "",
};

export default function PassportForm({
  passport,
  onClose,
  onSave,
}: Props) {
  const [form, setForm] =
    useState<FormData>(emptyForm);

      const [customers, setCustomers] =
    useState<CustomerLookup[]>([]);

      useEffect(() => {
    try {
      const saved =
        localStorage.getItem(
          "travelos_customers"
        );

      if (!saved) {
        setCustomers([]);
        return;
      }

      const parsed =
        JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        setCustomers([]);
        return;
      }

      const normalized =
        parsed.map(
          (customer: CustomerLookup) => ({
            ...customer,

            customerId:
              customer.customerId ||
              `CUS-${String(
                customer.id
              ).padStart(4, "0")}`,
          })
        );

      setCustomers(normalized);
    } catch (error) {
      console.error(
        "Failed to load customers:",
        error
      );

      setCustomers([]);
    }
  }, []);

  const [dragActive, setDragActive] =
    useState(false);

  const [ocrLoading, setOcrLoading] =
    useState(false);

  const [ocrMessage, setOcrMessage] =
    useState("");

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

    /*
   =========================================================
   LOAD EXISTING PASSPORT WHEN EDITING
   =========================================================
  */

  useEffect(() => {
    if (!passport) {
      setForm(emptyForm);
      return;
    }

    setForm({
  customerId:
    passport.customerId || "",

  customerName:
    passport.customerName || "",

  passportNumber:
    passport.passportNumber || "",

  nationality:
    passport.nationality || "",

  gender:
    passport.gender || "",

  dateOfBirth:
    passport.dateOfBirth || "",

  issueDate:
    passport.issueDate || "",

  expiryDate:
    passport.expiryDate || "",

  cnic:
    passport.cnic || "",

  mobile:
    passport.mobile || "",

  email:
    passport.email || "",

  passportScan:
    passport.passportScan || "",
});
  }, [passport]);

  /*
   =========================================================
   PREVENT BROWSER FROM OPENING DROPPED FILE
   =========================================================
  */

  useEffect(() => {
    const preventBrowserFileOpen = (
      event: Event
    ) => {
      event.preventDefault();
    };

    document.addEventListener(
      "dragover",
      preventBrowserFileOpen
    );

    document.addEventListener(
      "drop",
      preventBrowserFileOpen
    );

    return () => {
      document.removeEventListener(
        "dragover",
        preventBrowserFileOpen
      );

      document.removeEventListener(
        "drop",
        preventBrowserFileOpen
      );
    };
  }, []);

  /*
   =========================================================
   PREVENT BROWSER FROM OPENING DROPPED FILE
   =========================================================

   IMPORTANT:
   Without this, dropping an image outside the upload
   element can make Chrome open the image in a new tab.
  */

  useEffect(() => {
    const preventBrowserFileOpen = (
      event: Event
    ) => {
      event.preventDefault();
    };

    document.addEventListener(
      "dragover",
      preventBrowserFileOpen
    );

    document.addEventListener(
      "drop",
      preventBrowserFileOpen
    );

    return () => {
      document.removeEventListener(
        "dragover",
        preventBrowserFileOpen
      );

      document.removeEventListener(
        "drop",
        preventBrowserFileOpen
      );
    };
  }, []);

  /*
   =========================================================
   UPDATE FIELD
   =========================================================
  */

  const updateField = (
    field: keyof FormData,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  

  /*
   =========================================================
   PROCESS PASSPORT FILE
   =========================================================
  */

  const processPassportFile = async (
    file: File
  ) => {
    if (!file) {
      return;
    }

    /*
     Only image files are supported by the current OCR
     implementation.
    */

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    const isImage =
      allowedTypes.includes(
        file.type.toLowerCase()
      );

    if (!isImage) {
      setOcrMessage(
        "⚠ Please upload a JPG, PNG or WEBP passport image."
      );

      return;
    }

    /*
     Save file name.
    */

    updateField(
      "passportScan",
      file.name
    );

    /*
     Start OCR.
    */

    setOcrLoading(true);

    setOcrMessage(
      "🔍 Reading passport information..."
    );

    try {
      const result =
        await scanPassport(file);

      /*
       OCR failed.
      */

      if (!result) {
        setOcrMessage(
          "⚠ Passport information could not be detected. Please check the passport image and enter the details manually."
        );

        return;
      }

      /*
       Fill detected information.
      */

      setForm((current) => ({
        ...current,

        customerName:
  current.customerName,

        passportNumber:
          result.passportNumber ||
          current.passportNumber,

        nationality:
          result.nationality ||
          current.nationality,

        gender:
          result.gender ||
          current.gender,

        dateOfBirth:
          result.dateOfBirth ||
          current.dateOfBirth,

        issueDate:
          result.issueDate ||
          current.issueDate,

        expiryDate:
          result.expiryDate ||
          current.expiryDate,

        passportScan:
          file.name,
      }));

      setOcrMessage(
        "✅ Passport information detected. Please review the fields before saving."
      );
    } catch (error) {
      console.error(
        "Passport OCR failed:",
        error
      );

      setOcrMessage(
        "⚠ OCR failed. Please enter the passport details manually."
      );
    } finally {
      setOcrLoading(false);
    }
  };

  /*
   =========================================================
   BROWSE FILE
   =========================================================
  */

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    processPassportFile(file);

    /*
     Allow selecting the same file again.
    */

    event.target.value = "";
  };

  /*
   =========================================================
   DRAG OVER
   =========================================================
  */

  const handleDragOver = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(true);
  };

  /*
   =========================================================
   DRAG ENTER
   =========================================================
  */

  const handleDragEnter = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(true);
  };

  /*
   =========================================================
   DRAG LEAVE
   =========================================================
  */

  const handleDragLeave = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    /*
     Avoid flickering when moving between children.
    */

    if (
      event.currentTarget.contains(
        event.relatedTarget as Node
      )
    ) {
      return;
    }

    setDragActive(false);
  };

  /*
   =========================================================
   DROP ANYWHERE
   =========================================================
  */

  const handleDrop = (
    event: DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setDragActive(false);

    const files =
      event.dataTransfer.files;

    if (!files || files.length === 0) {
      return;
    }

    /*
     Pick the first file.
    */

    const file = files[0];

    processPassportFile(file);
  };

  /*
   =========================================================
   SUBMIT
   =========================================================
  */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    onSave(form);
  };

  /*
   =========================================================
   OPEN FILE BROWSER
   =========================================================
  */

  const openFileBrowser = () => {
    if (ocrLoading) {
      return;
    }

    fileInputRef.current?.click();
  };

  const handleCancel = () => {
    onClose();
  };

  /*
   =========================================================
   RENDER
   =========================================================
  */

  return (
    <div
      className={`form-overlay ${
        dragActive
          ? "passport-global-drag-active"
          : ""
      }`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
     <div
  className={`form-modal ${
    dragActive ? "modal-drag-active" : ""
  }`}
  onDragEnter={handleDragEnter}
  onDragOver={handleDragOver}
  onDragLeave={handleDragLeave}
  onDrop={handleDrop}
>
  
        {dragActive && (
          <div className="passport-drop-overlay">
            <div className="passport-drop-message">
              <div className="passport-drop-icon">
                ↑
              </div>

              <strong>
                Drop Passport Here
              </strong>

              <span>
                Release to automatically
                read passport information
              </span>
            </div>
          </div>
        )}

        <div className="form-header">
          <div>
            <h2>
              {passport
                ? "Edit Passport"
                : "New Passport"}
            </h2>

            <p>
              Passport Information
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

       <form
  className="form-body"
  onSubmit={handleSubmit}
  style={{
    width: "100%",
    maxWidth: "none",
    boxSizing: "border-box",
  }}
>
  <div
    className="section-title"
    style={{
      width: "100%",
      boxSizing: "border-box",
    }}
  >
    Passport Information
  </div>

  <div
    className="form-grid"
    style={{
      width: "100%",
      maxWidth: "none",
      display: "grid",
      gridTemplateColumns:
        "minmax(0, 1fr) minmax(0, 1fr)",
      gap: "20px",
      boxSizing: "border-box",
    }}
  >
    
<div className="form-group">
  <label>Customer</label>

  <select
    value={form.customerId}
    onChange={(event) => {
      const selectedId =
        event.target.value;

      if (!selectedId) {
        setForm((current) => ({
          ...current,
          customerId: "",
          customerName: "",
          passportNumber: "",
          nationality: "",
          gender: "",
          dateOfBirth: "",
          issueDate: "",
          expiryDate: "",
          cnic: "",
          mobile: "",
          email: "",
        }));

        return;
      }

      const selectedCustomer =
        customers.find(
          (customer) =>
            String(customer.id) ===
            selectedId
        );

      if (!selectedCustomer) {
        return;
      }

      setForm((current) => ({
        ...current,

        /* CUSTOMER */
        customerId:
          selectedCustomer.customerId ||
          `CUS-${String(
            selectedCustomer.id
          ).padStart(4, "0")}`,

        customerName:
          selectedCustomer.fullName || "",

        nationality:
          selectedCustomer.country || "",

        gender:
          selectedCustomer.gender || "",

        dateOfBirth:
          selectedCustomer.dateOfBirth || "",

        cnic:
          selectedCustomer.cnic || "",

        mobile:
          selectedCustomer.phone || "",

        email:
          selectedCustomer.email || "",

        /* CUSTOMER → PASSPORT */
        passportNumber:
          selectedCustomer.passportNumber || "",

        issueDate:
          selectedCustomer.passportIssueDate || "",

        expiryDate:
          selectedCustomer.passportExpiryDate || "",
      }));
    }}
  >
    <option value="">
      Select Customer
    </option>

    {customers.map((customer) => (
      <option
        key={customer.id}
        value={String(customer.id)}
      >
        {customer.fullName} —{" "}
        {customer.customerId ||
          `CUS-${String(
            customer.id
          ).padStart(4, "0")}`}
      </option>
    ))}
  </select>
</div>

    {/* Customer Name */}
<div className="form-group">
  <label>Customer Name</label>

  <input
    type="text"
    value={form.customerName}
    readOnly
    placeholder="Customer name"
  />
</div>

{/* Passport Number */}
<div className="form-group">
  <label>Passport Number</label>

  <input
    type="text"
    value={form.passportNumber}
    onChange={(event) =>
      updateField(
        "passportNumber",
        event.target.value
      )
    }
    placeholder="Enter passport number"
  />
</div>

    <div className="form-group">
      <label>Nationality</label>

      <input
        type="text"
        value={form.nationality}
        onChange={(event) =>
          updateField(
            "nationality",
            event.target.value
          )
        }
        placeholder="Enter nationality"
      />
    </div>

    <div className="form-group">
      <label>Gender</label>

      <select
        value={form.gender}
        onChange={(event) =>
          updateField(
            "gender",
            event.target.value
          )
        }
      >
        <option value="">
          Select gender
        </option>

        <option value="Male">
          Male
        </option>

        <option value="Female">
          Female
        </option>
      </select>
    </div>

    <div className="form-group">
      <label>Date of Birth</label>

      <input
        type="date"
        value={form.dateOfBirth}
        onChange={(event) =>
          updateField(
            "dateOfBirth",
            event.target.value
          )
        }
      />
    </div>

    <div className="form-group">
      <label>Issue Date</label>

      <input
        type="date"
        value={form.issueDate}
        onChange={(event) =>
          updateField(
            "issueDate",
            event.target.value
          )
        }
      />
    </div>

    <div className="form-group">
      <label>Expiry Date</label>

      <input
        type="date"
        value={form.expiryDate}
        onChange={(event) =>
          updateField(
            "expiryDate",
            event.target.value
          )
        }
      />
    </div>

    <div className="form-group">
      <label>CNIC</label>

<input
  type="text"
  value={form.cnic}
  readOnly
  placeholder="Customer CNIC"
/>
    </div>
  </div>

  <div
    className="section-title"
    style={{
      width: "100%",
      boxSizing: "border-box",
    }}
  >
    Customer Contact
  </div>

  <div
    className="form-grid"
    style={{
      width: "100%",
      maxWidth: "none",
      display: "grid",
      gridTemplateColumns:
        "minmax(0, 1fr) minmax(0, 1fr)",
      gap: "20px",
      boxSizing: "border-box",
    }}
  >
    <div className="form-group">
      <label>Mobile</label>

<input
  type="tel"
  value={form.mobile}
  readOnly
  placeholder="Customer mobile"
/>
    </div>

    <div className="form-group">
      <label>Email</label>

      <input
        type="email"
        value={form.email}
        onChange={(event) =>
          updateField(
            "email",
            event.target.value
          )
        }
        placeholder="Enter email"
      />
    </div>
  </div>

  <div
    className="section-title"
    style={{
      width: "100%",
      boxSizing: "border-box",
    }}
  >
    Passport Document
  </div>

  <div
    className={`passport-upload-box ${
      dragActive ? "drag-active" : ""
    }`}
    style={{
      width: "100%",
      maxWidth: "none",
      boxSizing: "border-box",
    }}
    onDragEnter={handleDragEnter}
    onDragOver={handleDragOver}
    onDragLeave={handleDragLeave}
    onDrop={handleDrop}
    onClick={openFileBrowser}
  >
    <div className="passport-upload-icon">
      ↑
    </div>

    <label>
      Drag & Drop Passport
    </label>

    <p>
      Drop passport image anywhere
      in this form
    </p>

    <button
      type="button"
      className="passport-browse-btn"
      onClick={(event) => {
        event.stopPropagation();
        openFileBrowser();
      }}
      disabled={ocrLoading}
    >
      Browse File
    </button>

    <input
      ref={fileInputRef}
      type="file"
      accept="image/jpeg,image/jpg,image/png,image/webp"
      onChange={handleFileChange}
      onClick={(event) =>
        event.stopPropagation()
      }
      style={{
        display: "none",
      }}
    />

    {form.passportScan && (
      <div className="passport-selected-file">
        📄 {form.passportScan}
      </div>
    )}

    {ocrLoading && (
      <div className="passport-ocr-loading">
        🔄 Reading passport information...
      </div>
    )}

    {ocrMessage && !ocrLoading && (
      <div className="passport-ocr-message">
        {ocrMessage}
      </div>
    )}
  </div>

  <div
    style={{
      width: "100%",
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      gap: "12px",
      marginTop: "20px",
      boxSizing: "border-box",
    }}
  >
    <button
      type="button"
      onClick={handleCancel}
      className="cancel-btn"
    >
      Cancel
    </button>

    <button
      type="submit"
      className="save-btn"
      disabled={ocrLoading}
    >
      {passport
        ? "Update Passport"
        : "Save Passport"}
    </button>
  </div>
</form>

     </div>
    </div>
  );
}