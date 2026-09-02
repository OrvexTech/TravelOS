import "./ClientDocuments.css";
import { useEffect, useMemo, useRef, useState } from "react";

type Customer = {
  id: number;
  customerId?: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  status?: string;
  cnic?: string;
  city?: string;
  address?: string;
  passportNumber?: string;
  visaType?: string;
};

type DocumentType =
  | "Passport"
  | "ID Card Front"
  | "ID Card Back"
  | "Visa"
  | "Ticket / E-Ticket"
  | "Visa Application"
  | "Travel Insurance"
  | "Hotel Booking"
  | "Flight Booking"
  | "Payment Receipt"
  | "Supporting Document"
  | "Other";

type ClientDocument = {
  [x: string]: any;
  id: string;
  customerId: number;
  customerCode: string;
  documentType: DocumentType;
  documentName: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  uploadedAt: string;
};

const CUSTOMER_STORAGE_KEY = "travelos_customers";
const DOCUMENT_STORAGE_KEY = "travelos_client_documents";

const DOCUMENT_TYPES: DocumentType[] = [
  "Passport",
  "ID Card Front",
  "ID Card Back",
  "Visa",
  "Ticket / E-Ticket",
  "Visa Application",
  "Travel Insurance",
  "Hotel Booking",
  "Flight Booking",
  "Payment Receipt",
  "Supporting Document",
  "Other",
];

function getCustomers(): Customer[] {
  try {
    const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map((customer: Customer) => ({
      ...customer,
      customerId:
        customer.customerId ||
        `CUS-${String(customer.id).padStart(4, "0")}`,
    }));
  } catch (error) {
    console.error("Client Documents: customer loading error:", error);
    return [];
  }
}

function getDocuments(): ClientDocument[] {
  try {
    const saved = localStorage.getItem(DOCUMENT_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Client Documents: document loading error:", error);
    return [];
  }
}

export default function ClientDocuments() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [documents, setDocuments] = useState<ClientDocument[]>([]);

  const [selectedCustomerId, setSelectedCustomerId] =
    useState<string>("");

  const [documentType, setDocumentType] =
    useState<DocumentType>("Passport");

  const [documentName, setDocumentName] =
    useState("");

  const [search, setSearch] = useState("");

  const [viewDocument, setViewDocument] =
    useState<ClientDocument | null>(null);

  const [showUploadPanel, setShowUploadPanel] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCustomers(getCustomers());
    setDocuments(getDocuments());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        DOCUMENT_STORAGE_KEY,
        JSON.stringify(documents)
      );
    } catch (error) {
      console.error(
        "Client Documents: document saving error:",
        error
      );
      alert(
        "Document could not be saved. Browser storage may be full."
      );
    }
  }, [documents]);

  const selectedCustomer = useMemo(() => {
    if (!selectedCustomerId) {
      return null;
    }

    return (
      customers.find(
        (customer) =>
          String(customer.id) === selectedCustomerId
      ) || null
    );
  }, [customers, selectedCustomerId]);

  const filteredCustomers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return customers;
    }

    return customers.filter((customer) => {
      return (
        customer.fullName
          .toLowerCase()
          .includes(keyword) ||
        String(customer.customerId || "")
          .toLowerCase()
          .includes(keyword) ||
        String(customer.cnic || "")
          .toLowerCase()
          .includes(keyword) ||
        customer.phone
          .toLowerCase()
          .includes(keyword)
      );
    });
  }, [customers, search]);

  const getCustomerDocuments = (
    customerId: number
  ) => {
    return documents.filter(
      (document) =>
        document.customerId === customerId
    );
  };

  const getDocumentsByType = (
    customerId: number,
    type: DocumentType
  ) => {
    return documents.filter(
      (document) =>
        document.customerId === customerId &&
        document.documentType === type
    );
  };

  const handleOpenUpload = (
    customer: Customer,
    type: DocumentType
  ) => {
    setSelectedCustomerId(String(customer.id));
    setDocumentType(type);
    setDocumentName("");
    setShowUploadPanel(true);

    window.setTimeout(() => {
      fileInputRef.current?.click();
    }, 100);
  };

  const handleFileSelected = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file || !selectedCustomer) {
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert(
        "Only PDF, JPG, PNG and WEBP files are allowed."
      );
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(
        "File size must be 5 MB or less."
      );
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const newDocument: ClientDocument = {
        id:
          typeof crypto !== "undefined" &&
          typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`,

        customerId: selectedCustomer.id,

        customerCode:
          selectedCustomer.customerId ||
          `CUS-${String(selectedCustomer.id).padStart(
            4,
            "0"
          )}`,

        documentType,

        documentName:
          documentName.trim() ||
          file.name.replace(/\.[^/.]+$/, ""),

        fileName: file.name,

        mimeType: file.type,

        dataUrl: String(reader.result || ""),

        uploadedAt:
          new Date().toISOString(),
      };

      setDocuments((current) => [
        newDocument,
        ...current,
      ]);

      setShowUploadPanel(false);
      setDocumentName("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      alert("Document uploaded successfully.");
    };

    reader.onerror = () => {
      alert("Unable to read the selected file.");
    };

    reader.readAsDataURL(file);
  };

const handleDownload = (
  clientDocument: ClientDocument
) => {
  const link = window.document.createElement("a");

  link.href = clientDocument.dataUrl;
  link.download = clientDocument.fileName;

  window.document.body.appendChild(link);
  link.click();
  window.document.body.removeChild(link);
};

  const handleDelete = (
    documentId: string
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) {
      return;
    }

    setDocuments((current) =>
      current.filter(
        (document) =>
          document.id !== documentId
      )
    );

    setViewDocument(null);
  };

  const totalDocuments =
    documents.length;

  const customersWithDocuments =
    customers.filter(
      (customer) =>
        getCustomerDocuments(customer.id).length > 0
    ).length;

  const missingDocuments =
    customers.filter(
      (customer) =>
        getCustomerDocuments(customer.id).length === 0
    ).length;

  return (
    <div className="client-documents-page">

      <div className="client-documents-header">

        <div>
          <span className="client-documents-eyebrow">
            DOCUMENT MANAGEMENT
          </span>

          <h1>
            📁 Client Documents
          </h1>

          <p>
            Manage passports, visas, ID cards,
            tickets and all customer documents
            from one place.
          </p>
        </div>

        <button
          type="button"
          className="client-documents-upload-main"
          onClick={() => {
            setShowUploadPanel(true);
            setSelectedCustomerId("");
            setDocumentType("Passport");
            setDocumentName("");
          }}
        >
          + Upload Document
        </button>

      </div>

      <div className="client-documents-stats">

        <div className="client-document-stat">
          <span>👥</span>
          <div>
            <strong>
              {customers.length}
            </strong>
            <small>Total Clients</small>
          </div>
        </div>

        <div className="client-document-stat">
          <span>📄</span>
          <div>
            <strong>
              {totalDocuments}
            </strong>
            <small>Total Documents</small>
          </div>
        </div>

        <div className="client-document-stat">
          <span>✅</span>
          <div>
            <strong>
              {customersWithDocuments}
            </strong>
            <small>Clients With Documents</small>
          </div>
        </div>

        <div className="client-document-stat warning">
          <span>⚠️</span>
          <div>
            <strong>
              {missingDocuments}
            </strong>
            <small>No Documents</small>
          </div>
        </div>

      </div>

      <div className="client-documents-toolbar">

        <input
          type="text"
          value={search}
          placeholder="🔍 Search client, Customer ID, CNIC or phone..."
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        <span>
          Showing{" "}
          <strong>
            {filteredCustomers.length}
          </strong>{" "}
          clients
        </span>

      </div>

      <div className="client-documents-table-card">

        <div className="client-documents-table-wrapper">

          <table className="client-documents-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Customer ID</th>
                <th>CNIC / ID</th>
                <th>Phone</th>
                <th>Documents</th>
              </tr>
            </thead>

            <tbody>

              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="client-documents-empty"
                  >
                    No customers found.
                  </td>
                </tr>
              )}

              {filteredCustomers.map(
                (customer, index) => {

                  const customerDocuments =
                    getCustomerDocuments(
                      customer.id
                    );

                  return (
                    <tr key={customer.id}>

                      <td>
                        {index + 1}
                      </td>

                      <td>
                        <div className="client-document-client">

                          <div className="client-document-avatar">
                            {customer.fullName
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {customer.fullName}
                            </strong>

                            <small>
                              {customer.email || "-"}
                            </small>
                          </div>

                        </div>
                      </td>

                      <td>
                        <span className="customer-id-badge">
                          {customer.customerId ||
                            `CUS-${String(
                              customer.id
                            ).padStart(4, "0")}`}
                        </span>
                      </td>

                      <td>
                        {customer.cnic || "-"}
                      </td>

                      <td>
                        {customer.phone || "-"}
                      </td>

                      <td>

                        <div className="document-buttons">

                          {DOCUMENT_TYPES.slice(
                            0,
                            6
                          ).map((type) => {

                            const count =
                              getDocumentsByType(
                                customer.id,
                                type
                              ).length;

                            return (
                              <button
                                key={type}
                                type="button"
                                className={
                                  count > 0
                                    ? "document-action available"
                                    : "document-action"
                                }
                                onClick={() => {
                                  const existing =
                                    getDocumentsByType(
                                      customer.id,
                                      type
                                    );

                                  if (
                                    existing.length > 0
                                  ) {
                                    setViewDocument(
                                      existing[0]
                                    );
                                  } else {
                                    handleOpenUpload(
                                      customer,
                                      type
                                    );
                                  }
                                }}
                                title={
                                  count > 0
                                    ? `${type} - View`
                                    : `${type} - Upload`
                                }
                              >
                                {type === "Passport" &&
                                  "🛂 Passport"}

                                {type ===
                                  "ID Card Front" &&
                                  "🪪 ID Front"}

                                {type ===
                                  "ID Card Back" &&
                                  "🪪 ID Back"}

                                {type === "Visa" &&
                                  "🛃 Visa"}

                                {type ===
                                  "Ticket / E-Ticket" &&
                                  "✈️ Ticket"}

                                {type ===
                                  "Visa Application" &&
                                  "📋 Application"}

                                {count > 0 && (
                                  <b>
                                    {count}
                                  </b>
                                )}
                              </button>
                            );
                          })}

                          <button
                            type="button"
                            className="document-action other"
                            onClick={() => {
                              setSelectedCustomerId(
                                String(customer.id)
                              );
                              setDocumentType(
                                "Other"
                              );
                              setDocumentName("");
                              setShowUploadPanel(
                                true
                              );
                            }}
                          >
                            + Other
                          </button>

                        </div>

                        {customerDocuments.length > 0 && (
                          <span className="document-count">
                            {customerDocuments.length} document
                            {customerDocuments.length !== 1
                              ? "s"
                              : ""}
                          </span>
                        )}

                      </td>

                    </tr>
                  );
                }
              )}

            </tbody>

          </table>

        </div>

      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        style={{ display: "none" }}
        onChange={handleFileSelected}
      />

      {showUploadPanel && (
        <div
          className="client-documents-modal-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setShowUploadPanel(false);
            }
          }}
        >

          <div className="client-documents-modal">

            <div className="client-documents-modal-header">

              <div>
                <span>
                  DOCUMENT UPLOAD
                </span>

                <h2>
                  Upload Client Document
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowUploadPanel(false)
                }
              >
                ×
              </button>

            </div>

            <div className="client-documents-modal-body">

              <label>
                Select Customer
              </label>

              <select
                value={selectedCustomerId}
                onChange={(event) =>
                  setSelectedCustomerId(
                    event.target.value
                  )
                }
              >
                <option value="">
                  Select customer
                </option>

                {customers.map(
                  (customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.fullName} —{" "}
                      {customer.customerId ||
                        `CUS-${String(
                          customer.id
                        ).padStart(4, "0")}`}
                    </option>
                  )
                )}
              </select>

              {selectedCustomer && (
                <div className="selected-client-preview">

                  <strong>
                    {selectedCustomer.fullName}
                  </strong>

                  <span>
                    Customer ID:{" "}
                    {selectedCustomer.customerId ||
                      `CUS-${String(
                        selectedCustomer.id
                      ).padStart(4, "0")}`}
                  </span>

                  <span>
                    CNIC:{" "}
                    {selectedCustomer.cnic ||
                      "-"}
                  </span>

                  <span>
                    Phone:{" "}
                    {selectedCustomer.phone ||
                      "-"}
                  </span>

                </div>
              )}

              <label>
                Document Type
              </label>

              <select
                value={documentType}
                onChange={(event) =>
                  setDocumentType(
                    event.target.value as DocumentType
                  )
                }
              >
                {DOCUMENT_TYPES.map(
                  (type) => (
                    <option
                      key={type}
                      value={type}
                    >
                      {type}
                    </option>
                  )
                )}
              </select>

              <label>
                Document Name
              </label>

              <input
                type="text"
                value={documentName}
                placeholder="Example: Passport Front Page"
                onChange={(event) =>
                  setDocumentName(
                    event.target.value
                  )
                }
              />

              <div className="document-upload-box">

                <div>
                  <span>📎</span>
                  <strong>
                    Choose Document
                  </strong>
                  <small>
                    PDF, JPG, PNG or WEBP — Max 5 MB
                  </small>
                </div>

                <button
                  type="button"
                  disabled={!selectedCustomer}
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                >
                  Select File
                </button>

              </div>

            </div>

            <div className="client-documents-modal-footer">

              <button
                type="button"
                onClick={() =>
                  setShowUploadPanel(false)
                }
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!selectedCustomer}
                onClick={() =>
                  fileInputRef.current?.click()
                }
              >
                Upload Document
              </button>

            </div>

          </div>

        </div>
      )}

      {viewDocument && (
        <div
          className="client-documents-modal-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setViewDocument(null);
            }
          }}
        >

          <div className="client-document-view-modal">

            <div className="client-documents-modal-header">

              <div>
                <span>
                  {viewDocument.documentType}
                </span>

                <h2>
                  {viewDocument.documentName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setViewDocument(null)
                }
              >
                ×
              </button>

            </div>

            <div className="client-document-view-body">

              {viewDocument.mimeType.startsWith(
                "image/"
              ) ? (
                <img
                  src={viewDocument.dataUrl}
                  alt={
                    viewDocument.documentName
                  }
                />
              ) : (
                <iframe
                  src={viewDocument.dataUrl}
                  title={
                    viewDocument.documentName
                  }
                />
              )}

            </div>

            <div className="client-documents-modal-footer">

              <button
                type="button"
                onClick={() =>
                  setViewDocument(null)
                }
              >
                Close
              </button>

              <button
                type="button"
                onClick={() =>
                  handleDownload(
                    viewDocument
                  )
                }
              >
                ⬇ Download
              </button>

              <button
                type="button"
                className="delete-document-button"
                onClick={() =>
                  handleDelete(
                    viewDocument.id
                  )
                }
              >
                🗑 Delete
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}