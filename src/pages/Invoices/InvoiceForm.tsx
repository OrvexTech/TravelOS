import "./InvoiceForm.css";
import { useEffect, useState } from "react";

export type InvoiceItemType = "Ticket" | "Visa";

export type InvoiceItem = {
  id: number;
  type: InvoiceItemType;
  description: string;
  passengerName: string;
  reference: string;
  quantity: number;
  unitPrice: number;
  discount: number;

  ticketNumber?: string;
  pnr?: string;
  airline?: string;
  flightNumber?: string;
  from?: string;
  to?: string;
  departureDate?: string;
  departureTime?: string;
  arrivalDate?: string;
  arrivalTime?: string;
  travelClass?: string;
  baggage?: string;

  visaType?: string;
  visaCountry?: string;
  passportNumber?: string;
  applicationNumber?: string;
  visaNumber?: string;
  issueDate?: string;
  expiryDate?: string;
  stayDuration?: string;
};

export type InvoiceFormData = {
  id: number;
  invoiceNumber: string;
  customerName: string;
  customerId?: string;
  customerEmail: string;
  customerPhone: string;
  invoiceDate: string;
  dueDate: string;
  paymentStatus: "Unpaid" | "Partial Paid" | "Paid";
  paymentMethod:
    | "Cash"
    | "Bank Transfer"
    | "Online"
    | "Card"
    | "Other";
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  notes: string;
  items: InvoiceItem[];
};

type CustomerRecord = {
  id: number | string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  passportNumber?: string;
};

type VisaRecord = {
  id: number;
  visaId?: string;
  applicant?: string;
  passport?: string;
  country?: string;
  visaType?: string;
  selling?: number;
  cost?: number;
  status?: string;
};

type VisaInvoiceData = {
  customerId: string;
  customerName: string;
  visaId: string;
  country: string;
  visaType: string;
  selling: number;
};

type Props = {
  onClose: () => void;
  onSave: (invoice: InvoiceFormData) => void;
  invoice?: InvoiceFormData | null;
  customers?: CustomerRecord[];
  visaInvoiceData?: VisaInvoiceData | null;
};

const createEmptyItem = (): InvoiceItem => ({
  id: Date.now() + Math.random(),
  type: "Ticket",
  description: "",
  passengerName: "",
  reference: "",
  quantity: 1,
  unitPrice: 0,
  discount: 0,
});

export default function InvoiceForm({
  onClose,
  onSave,
  invoice,
  customers = [],
  visaInvoiceData = null,
}: Props) {
  /* =====================================================
     FORM STATE
  ===================================================== */

  const [customerName, setCustomerName] =
    useState("");

  const [customerEmail, setCustomerEmail] =
    useState("");

  const [customerPhone, setCustomerPhone] =
    useState("");

  const [customerId, setCustomerId] =
    useState("");

  const [invoiceDate, setInvoiceDate] =
    useState("");

  const [dueDate, setDueDate] =
    useState("");

  const [paymentStatus, setPaymentStatus] =
    useState<
      "Unpaid" | "Partial Paid" | "Paid"
    >("Unpaid");

  const [paymentMethod, setPaymentMethod] =
    useState<
      | "Cash"
      | "Bank Transfer"
      | "Online"
      | "Card"
      | "Other"
    >("Cash");

  const [notes, setNotes] =
    useState("");

  const [items, setItems] =
    useState<InvoiceItem[]>([
      createEmptyItem(),
    ]);

  const [paidAmount, setPaidAmount] =
    useState(0);

  /* =====================================================
     VISA STATE
  ===================================================== */

  const [savedVisas, setSavedVisas] =
    useState<VisaRecord[]>([]);

  const [selectedVisaIds, setSelectedVisaIds] =
    useState<Record<number, string>>({});

  /* =====================================================
     LOAD SAVED VISAS
  ===================================================== */

  const loadSavedVisas = () => {
    try {
      const saved =
        localStorage.getItem(
          "travelos_visas_v2"
        );

      if (!saved) {
        setSavedVisas([]);
        return;
      }

      const parsed =
        JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setSavedVisas(parsed);
      } else {
        setSavedVisas([]);
      }
    } catch (error) {
      console.error(
        "Unable to load saved visas:",
        error
      );

      setSavedVisas([]);
    }
  };

  useEffect(() => {
    loadSavedVisas();
  }, []);

  /* =====================================================
     DEFAULT DATE
  ===================================================== */

  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  /* =====================================================
     LOAD EDIT INVOICE
  ===================================================== */

  useEffect(() => {
    if (invoice) {
      setCustomerName(
        invoice.customerName || ""
      );
      

      setCustomerEmail(
        invoice.customerEmail || ""
      );

      setCustomerPhone(
        invoice.customerPhone || ""
      );

      setCustomerId(
        invoice.customerId || ""
      );

      setInvoiceDate(
        invoice.invoiceDate || getToday()
      );

      setDueDate(
        invoice.dueDate || ""
      );

      setPaymentStatus(
        invoice.paymentStatus ||
          "Unpaid"
      );

      setPaymentMethod(
        invoice.paymentMethod ||
          "Cash"
      );

      setNotes(
        invoice.notes || ""
      );

      setItems(
        invoice.items?.length
          ? invoice.items.map((item, index) => ({
              ...item,
              id: Number(item.id) || Date.now() + index,
              quantity: Math.max(1, Number(item.quantity) || 1),
              unitPrice: Number(item.unitPrice) || 0,
              discount: Number(item.discount) || 0,
            }))
          : [createEmptyItem()]
      );

      setPaidAmount(
        invoice.paidAmount || 0
      );

      const visaSelections: Record<
        number,
        string
      > = {};

      invoice.items?.forEach((item) => {
        if (item.type === "Visa") {
          const matchingVisa =
            savedVisas.find(
              (visa) =>
                visa.visaId ===
                item.reference
            );

          if (matchingVisa) {
            visaSelections[item.id] =
              String(
                matchingVisa.id
              );
          }
        }
      });

      setSelectedVisaIds(
        visaSelections
      );
    } else {
      const visaCustomerId =
        visaInvoiceData?.customerId || "";

      const visaCustomer = customers.find(
        (customer) =>
          String(customer.id) ===
          String(visaCustomerId)
      );

      const visaCustomerName =
        visaInvoiceData?.customerName ||
        visaCustomer?.fullName ||
        visaCustomer?.name ||
        "";

      setCustomerId(visaCustomerId);
      setCustomerName(visaCustomerName);
      setCustomerEmail(visaCustomer?.email || "");
      setCustomerPhone(visaCustomer?.phone || "");
      setInvoiceDate(getToday());
      setDueDate("");
      setPaymentStatus("Unpaid");
      setPaymentMethod("Cash");
      setNotes("");
      setItems([
        visaInvoiceData
          ? {
              ...createEmptyItem(),
              type: "Visa",
              description: [
                visaInvoiceData.country,
                visaInvoiceData.visaType,
              ]
                .filter(Boolean)
                .join(" "),
              passengerName: visaInvoiceData.customerName,
              reference: visaInvoiceData.visaId,
              unitPrice: Number(visaInvoiceData.selling) || 0,
              visaType: visaInvoiceData.visaType,
              visaCountry: visaInvoiceData.country,
              visaNumber: visaInvoiceData.visaId,
            }
          : createEmptyItem(),
      ]);
      setPaidAmount(0);
      setSelectedVisaIds({});
    }
  }, [invoice, savedVisas, visaInvoiceData, customers]);


  /* =====================================================
     CUSTOMER CHANGE
  ===================================================== */

  const handleCustomerChange = (
    value: string
  ) => {
    setCustomerId(value);

    const customer =
      customers.find(
        (item) =>
          String(item.id) === value
      );

    if (!customer) {
      return;
    }

    const name =
      customer.fullName ||
      customer.name ||
      "";

    setCustomerName(name);

    setCustomerEmail(
      customer.email || ""
    );

    setCustomerPhone(
      customer.phone || ""
    );

    setItems((currentItems) =>
      currentItems.map(
        (item, index) =>
          index === 0
            ? {
                ...item,
                passengerName:
                  name,
              }
            : item
      )
    );
  };

  /* =====================================================
     VISA SELECTION
  ===================================================== */

  const handleVisaSelection = (
    itemId: number,
    visaId: string
  ) => {
    setSelectedVisaIds(
      (current) => ({
        ...current,
        [itemId]: visaId,
      })
    );

    if (!visaId) {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === itemId
            ? {
                ...item,
                reference: "",
                visaType: "",
                visaCountry: "",
                passportNumber: "",
                visaNumber: "",
              }
            : item
        )
      );
      return;
    }

    const selectedVisa =
      savedVisas.find(
        (visa) =>
          String(visa.id) ===
          visaId
      );

    if (!selectedVisa) {
      return;
    }

    const applicant =
      selectedVisa.applicant || "";

    const visaName =
      selectedVisa.visaType ||
      "Visa Service";

    const country =
      selectedVisa.country || "";

    const description =
      country
        ? `${country} ${visaName}`
        : visaName;

    const sellingPrice =
      Number(
        selectedVisa.selling
      ) || 0;

    setItems(
      (currentItems) =>
        currentItems.map(
          (item) =>
            item.id === itemId
              ? {
                  ...item,

                  type: "Visa",

                  description,

                  passengerName:
                    applicant,

                  reference:
                    selectedVisa.visaId ||
                    "",

                  quantity: 1,

                  unitPrice:
                    sellingPrice,

                  visaType:
                    selectedVisa.visaType ||
                    "",

                  visaCountry:
                    selectedVisa.country ||
                    "",

                  passportNumber:
                    selectedVisa.passport ||
                    "",

                  visaNumber:
                    selectedVisa.visaId ||
                    "",
                }
              : item
        )
    );
  };

  /* =====================================================
     ITEM UPDATE
  ===================================================== */

  const updateItem = (
    itemId: number,
    field: keyof InvoiceItem,
    value: string | number
  ) => {
    setItems(
      (currentItems) =>
        currentItems.map(
          (item) =>
            item.id === itemId
              ? {
                  ...item,
                  [field]: value,
                }
              : item
        )
    );
  };

  /* =====================================================
     CHANGE SERVICE TYPE
  ===================================================== */

  const handleServiceTypeChange = (
    itemId: number,
    value: InvoiceItemType
  ) => {
    updateItem(
      itemId,
      "type",
      value
    );

    if (value === "Ticket") {
      setSelectedVisaIds(
        (current) => {
          const updated = {
            ...current,
          };

          delete updated[itemId];

          return updated;
        }
      );
    }
  };

  /* =====================================================
     ADD ITEM
  ===================================================== */

  const handleAddItem = () => {
    setItems(
      (currentItems) => [
        ...currentItems,
        createEmptyItem(),
      ]
    );
  };

  /* =====================================================
     REMOVE ITEM
  ===================================================== */

  const handleRemoveItem = (
    itemId: number
  ) => {
    if (items.length === 1) {
      return;
    }

    setItems(
      (currentItems) =>
        currentItems.filter(
          (item) =>
            item.id !== itemId
        )
    );

    setSelectedVisaIds(
      (current) => {
        const updated = {
          ...current,
        };

        delete updated[itemId];

        return updated;
      }
    );
  };

  /* =====================================================
     CALCULATIONS
  ===================================================== */

  const getItemSubtotal = (
    item: InvoiceItem
  ) => {
    const quantity =
      Number(item.quantity) || 0;

    const unitPrice =
      Number(item.unitPrice) || 0;

    const discount =
      Number(item.discount) || 0;

    return Math.max(
      0,
      quantity * unitPrice -
        discount
    );
  };

  const grossSubtotal =
    items.reduce(
      (sum, item) =>
        sum +
        (Number(
          item.quantity
        ) || 0) *
          (Number(
            item.unitPrice
          ) || 0),
      0
    );

  const totalDiscount =
    items.reduce(
      (sum, item) =>
        sum +
        (Number(
          item.discount
        ) || 0),
      0
    );

  const subtotal =
    Math.max(
      0,
      grossSubtotal
    );

  const total =
    Math.max(
      0,
      grossSubtotal -
        totalDiscount
    );

  const safePaidAmount =
    Math.min(
      Math.max(
        Number(
          paidAmount
        ) || 0,
        0
      ),
      total
    );

  const remainingAmount =
    Math.max(
      0,
      total -
        safePaidAmount
    );

  /* =====================================================
     PAYMENT STATUS AUTO CONTROL
  ===================================================== */

  useEffect(() => {
    if (safePaidAmount <= 0) {
      setPaymentStatus(
        "Unpaid"
      );
    } else if (
      safePaidAmount >=
        total &&
      total > 0
    ) {
      setPaymentStatus(
        "Paid"
      );
    } else {
      setPaymentStatus(
        "Partial Paid"
      );
    }
  }, [
    safePaidAmount,
    total,
  ]);

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateForm = () => {
    if (
      customerName.trim() === ""
    ) {
      alert(
        "Please select or enter customer name."
      );
      return false;
    }

    const normalizedEmail =
      customerEmail.trim();

    if (normalizedEmail === "") {
      alert("Please enter customer email.");
      return false;
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      alert("Please enter a valid customer email.");
      return false;
    }

    if (
      customerPhone.trim() === ""
    ) {
      alert(
        "Please enter customer phone."
      );
      return false;
    }

    if (!dueDate) {
      alert("Please select an invoice due date.");
      return false;
    }

    if (items.length === 0) {
      alert(
        "Please add at least one invoice item."
      );
      return false;
    }

    const invalidItem =
      items.some(
        (item) =>
          item.description.trim() === ""
      );

    if (invalidItem) {
      alert(
        "Please enter description for every invoice item."
      );
      return false;
    }

    if (total <= 0) {
      alert(
        "Invoice total must be greater than 0."
      );
      return false;
    }

    return true;
  };

  /* =====================================================
     INVOICE NUMBER
  ===================================================== */

  const generateInvoiceNumber = () => {
    if (
      invoice?.invoiceNumber
    ) {
      return invoice.invoiceNumber;
    }

    const existingInvoices =
      localStorage.getItem(
        "travelos_invoices"
      );

    let nextNumber = 1;

    if (existingInvoices) {
      try {
        const parsed =
          JSON.parse(
            existingInvoices
          );

        if (
          Array.isArray(
            parsed
          ) &&
          parsed.length > 0
        ) {
          const numbers =
            parsed
              .map(
                (
                  item: InvoiceFormData
                ) => {
                  const match =
                    item.invoiceNumber?.match(
                      /INV-(\d+)/
                    );

                  return match
                    ? Number(
                        match[1]
                      )
                    : 0;
                }
              )
              .filter(
                (
                  number: number
                ) =>
                  number > 0
              );

          if (
            numbers.length > 0
          ) {
            nextNumber =
              Math.max(
                ...numbers
              ) + 1;
          }
        }
      } catch {
        nextNumber = 1;
      }
    }

    return `INV-${String(
      nextNumber
    ).padStart(5, "0")}`;
  };

  /* =====================================================
     SAVE
  ===================================================== */

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    const invoiceData: InvoiceFormData = {
      id:
        invoice?.id ??
        Date.now(),

      invoiceNumber:
        generateInvoiceNumber(),

      customerId,

      customerName:
        customerName.trim(),

      customerEmail:
        customerEmail.trim(),

      customerPhone:
        customerPhone.trim(),

      invoiceDate,

      dueDate,

      paymentStatus,

      paymentMethod,

      subtotal,

      discount:
        totalDiscount,

      total,

      paidAmount:
        safePaidAmount,

      remainingAmount,

      notes:
        notes.trim(),

              items: items.map((item) => ({
          ...item,
          id: Number(item.id),
          type: item.type,
          description: item.description.trim(),
          passengerName: item.passengerName.trim(),
          reference: item.reference.trim(),
          quantity: Math.max(1, Number(item.quantity) || 1),
          unitPrice: Math.max(0, Number(item.unitPrice) || 0),
          discount: Math.max(0, Number(item.discount) || 0),
          ticketNumber: item.ticketNumber?.trim() || "",
          pnr: item.pnr?.trim() || (item.type === "Ticket" ? item.reference.trim() : ""),
          airline: item.airline?.trim() || "",
          flightNumber: item.flightNumber?.trim() || "",
          from: item.from?.trim() || "",
          to: item.to?.trim() || "",
          departureDate: item.departureDate || "",
          departureTime: item.departureTime || "",
          arrivalDate: item.arrivalDate || "",
          arrivalTime: item.arrivalTime || "",
          travelClass: item.travelClass?.trim() || "",
          baggage: item.baggage?.trim() || "",
          visaType: item.visaType?.trim() || "",
          visaCountry: item.visaCountry?.trim() || "",
          passportNumber: item.passportNumber?.trim() || "",
          applicationNumber: item.applicationNumber?.trim() || (item.type === "Visa" ? item.reference.trim() : ""),
          visaNumber: item.visaNumber?.trim() || "",
          issueDate: item.issueDate || "",
          expiryDate: item.expiryDate || "",
          stayDuration: item.stayDuration?.trim() || "",
        })),
    };

    onSave(invoiceData);
  };

  /* =====================================================
     FORMAT CURRENCY
  ===================================================== */

  const formatCurrency = (
    amount: number
  ) => {
    return `PKR ${Number(
      amount || 0
    ).toLocaleString(
      "en-PK"
    )}`;
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className="invoice-overlay"
      onClick={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="invoice-form-modal">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="invoice-form-header">

          <div>
            <h2>
              {invoice
                ? "✏️ Edit Invoice"
                : "🧾 Create New Invoice"}
            </h2>

            <p>
              {invoice
                ? "Update invoice details and payment information."
                : "Create a professional invoice for ticket or visa services."}
            </p>
          </div>

          <button
            type="button"
            className="invoice-close-btn"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        {/* =================================================
            BODY
        ================================================= */}

        <div className="invoice-form-body">

          {/* =================================================
              CUSTOMER INFORMATION
          ================================================= */}

          <div className="invoice-section">

            <div className="invoice-section-title">

              <div>
                <h3>
                  Customer Information
                </h3>

                <p>
                  Enter the customer details for this invoice.
                </p>
              </div>

            </div>

            <div className="invoice-form-grid">

              <div className="invoice-form-group">

                <label>
                  Customer Name *
                </label>

                <select
                  value={customerId}
                  onChange={(event) =>
                    handleCustomerChange(
                      event.target
                        .value
                    )
                  }
                >
                  <option value="">
                    Select Customer
                  </option>

                  {customers.map(
                    (
                      customer
                    ) => (
                      <option
                        key={
                          customer.id
                        }
                        value={
                          customer.id
                        }
                      >
                        {customer.fullName ||
                          customer.name ||
                          "Unnamed Customer"}
                      </option>
                    )
                  )}
                </select>

              </div>

              <div className="invoice-form-group">

                <label>
                  Email *
                </label>

                <input
                  type="email"
                  placeholder="customer@email.com"
                  value={
                    customerEmail
                  }
                  onChange={(event) =>
                    setCustomerEmail(
                      event.target
                        .value
                    )
                  }
                />

              </div>

              <div className="invoice-form-group">

                <label>
                  Phone *
                </label>

                <input
                  type="text"
                  placeholder="03XXXXXXXXX"
                  maxLength={11}
                  value={
                    customerPhone
                  }
                  onChange={(event) => {
                    const value =
                      event.target.value.replace(
                        /\D/g,
                        ""
                      );

                    setCustomerPhone(
                      value
                    );
                  }}
                />

              </div>

              <div className="invoice-form-group">

                <label>
                  Invoice Date
                </label>

                <input
                  type="date"
                  value={
                    invoiceDate
                  }
                  onChange={(event) =>
                    setInvoiceDate(
                      event.target
                        .value
                    )
                  }
                />

              </div>

              <div className="invoice-form-group">

                <label>
                  Due Date *
                </label>

                <input
                  type="date"
                  value={
                    dueDate
                  }
                  onChange={(event) =>
                    setDueDate(
                      event.target
                        .value
                    )
                  }
                />

              </div>

            </div>

          </div>

          {/* =================================================
              SERVICES
          ================================================= */}

          <div className="invoice-section">

            <div className="invoice-section-header">

              <div>
                <h3>
                  Invoice Items
                </h3>

                <p>
                  Add ticket, visa or multiple services for this customer.
                </p>
              </div>

              <button
                type="button"
                className="invoice-add-item-btn"
                onClick={
                  handleAddItem
                }
              >
                + Add Item
              </button>

            </div>

            <div className="invoice-items">

              {items.map(
                (
                  item,
                  index
                ) => (
                  <div
                    className="invoice-item-card"
                    key={
                      item.id
                    }
                  >

                    <div className="invoice-item-header">

                      <strong>
                        Item #
                        {index +
                          1}
                      </strong>

                      {items.length >
                        1 && (
                        <button
                          type="button"
                          className="invoice-remove-item-btn"
                          onClick={() =>
                            handleRemoveItem(
                              item.id
                            )
                          }
                        >
                          🗑 Remove
                        </button>
                      )}

                    </div>

                    <div className="invoice-form-grid">

                      {/* =================================================
                          SERVICE TYPE
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          Service Type *
                        </label>

                        <select
                          value={
                            item.type
                          }
                          onChange={(
                            event
                          ) =>
                            handleServiceTypeChange(
                              item.id,
                              event
                                .target
                                .value as InvoiceItemType
                            )
                          }
                        >

                          <option value="Ticket">
                            ✈️ Ticket
                          </option>

                          <option value="Visa">
                            🛂 Visa
                          </option>

                        </select>

                      </div>

                      {/* =================================================
                          VISA SELECT
                      ================================================= */}

                      {item.type ===
                        "Visa" && (
                        <div className="invoice-form-group invoice-form-wide">

                          <label>
                            Select Visa
                          </label>

                          <select
                            value={
                              selectedVisaIds[
                                item.id
                              ] || ""
                            }
                            onChange={(
                              event
                            ) =>
                              handleVisaSelection(
                                item.id,
                                event
                                  .target
                                  .value
                              )
                            }
                          >

                            <option value="">
                              Select Saved Visa
                            </option>

                            {savedVisas.map(
                              (
                                visa
                              ) => (
                                <option
                                  key={
                                    visa.id
                                  }
                                  value={
                                    String(
                                      visa.id
                                    )
                                  }
                                >
                                  {visa.visaId ||
                                    "No ID"}{" "}
                                  —{" "}
                                  {visa.applicant ||
                                    "Unknown Applicant"}{" "}
                                  —{" "}
                                  {visa.country ||
                                    "No Country"}{" "}
                                  —{" "}
                                  {visa.visaType ||
                                    "Visa"}
                                </option>
                              )
                            )}

                          </select>

                          {savedVisas.length ===
                            0 && (
                            <small>
                              No saved visa records found.
                              Create a visa first.
                            </small>
                          )}

                        </div>
                      )}

                      {/* =================================================
                          DESCRIPTION
                      ================================================= */}

                      <div className="invoice-form-group invoice-form-wide">

                        <label>
                          Description *
                        </label>

                        <input
                          type="text"
                          placeholder={
                            item.type ===
                            "Ticket"
                              ? "e.g. Karachi → Dubai Air Ticket"
                              : "e.g. UAE Visit Visa"
                          }
                          value={
                            item.description
                          }
                          onChange={(
                            event
                          ) =>
                            updateItem(
                              item.id,
                              "description",
                              event
                                .target
                                .value
                            )
                          }
                        />

                      </div>

                      {/* =================================================
                          PASSENGER / APPLICANT
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          Passenger / Applicant
                        </label>

                        <input
                          type="text"
                          placeholder="Passenger / Applicant name"
                          value={
                            item.passengerName
                          }
                          onChange={(
                            event
                          ) =>
                            updateItem(
                              item.id,
                              "passengerName",
                              event
                                .target
                                .value
                            )
                          }
                        />

                      </div>

                      {/* =================================================
                          REFERENCE
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          {item.type ===
                          "Ticket"
                            ? "Ticket / PNR"
                            : "Visa Reference"}
                        </label>

                        <input
                          type="text"
                          placeholder={
                            item.type ===
                            "Ticket"
                              ? "PNR / Ticket No."
                              : "Visa ID / Reference"
                          }
                          value={
                            item.reference
                          }
                          onChange={(
                            event
                          ) =>
                            updateItem(
                              item.id,
                              "reference",
                              event
                                .target
                                .value
                            )
                          }
                        />

                      </div>

                      {item.type === "Ticket" && (
                        <>
                          <div className="invoice-form-group">
                            <label>Airline</label>
                            <input
                              type="text"
                              placeholder="e.g. Emirates"
                              value={item.airline || ""}
                              onChange={(event) =>
                                updateItem(item.id, "airline", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Flight Number</label>
                            <input
                              type="text"
                              placeholder="e.g. EK603"
                              value={item.flightNumber || ""}
                              onChange={(event) =>
                                updateItem(item.id, "flightNumber", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Ticket Number</label>
                            <input
                              type="text"
                              placeholder="Ticket number"
                              value={item.ticketNumber || ""}
                              onChange={(event) =>
                                updateItem(item.id, "ticketNumber", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>PNR</label>
                            <input
                              type="text"
                              placeholder="PNR"
                              value={item.pnr || ""}
                              onChange={(event) =>
                                updateItem(item.id, "pnr", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>From</label>
                            <input
                              type="text"
                              placeholder="Departure city / airport"
                              value={item.from || ""}
                              onChange={(event) =>
                                updateItem(item.id, "from", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>To</label>
                            <input
                              type="text"
                              placeholder="Destination city / airport"
                              value={item.to || ""}
                              onChange={(event) =>
                                updateItem(item.id, "to", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Departure Date</label>
                            <input
                              type="date"
                              value={item.departureDate || ""}
                              onChange={(event) =>
                                updateItem(item.id, "departureDate", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Departure Time</label>
                            <input
                              type="time"
                              value={item.departureTime || ""}
                              onChange={(event) =>
                                updateItem(item.id, "departureTime", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Arrival Date</label>
                            <input
                              type="date"
                              value={item.arrivalDate || ""}
                              onChange={(event) =>
                                updateItem(item.id, "arrivalDate", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Arrival Time</label>
                            <input
                              type="time"
                              value={item.arrivalTime || ""}
                              onChange={(event) =>
                                updateItem(item.id, "arrivalTime", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Travel Class</label>
                            <select
                              value={item.travelClass || "Economy"}
                              onChange={(event) =>
                                updateItem(item.id, "travelClass", event.target.value)
                              }
                            >
                              <option value="Economy">Economy</option>
                              <option value="Premium Economy">Premium Economy</option>
                              <option value="Business">Business</option>
                              <option value="First">First</option>
                            </select>
                          </div>

                          <div className="invoice-form-group">
                            <label>Baggage</label>
                            <input
                              type="text"
                              placeholder="e.g. 30 KG + 7 KG cabin"
                              value={item.baggage || ""}
                              onChange={(event) =>
                                updateItem(item.id, "baggage", event.target.value)
                              }
                            />
                          </div>
                        </>
                      )}

                      {item.type === "Visa" && (
                        <>
                          <div className="invoice-form-group">
                            <label>Visa Country</label>
                            <input
                              type="text"
                              placeholder="e.g. UAE"
                              value={item.visaCountry || ""}
                              onChange={(event) =>
                                updateItem(item.id, "visaCountry", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Visa Type</label>
                            <input
                              type="text"
                              placeholder="e.g. Visit Visa"
                              value={item.visaType || ""}
                              onChange={(event) =>
                                updateItem(item.id, "visaType", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Passport Number</label>
                            <input
                              type="text"
                              placeholder="Passport number"
                              value={item.passportNumber || ""}
                              onChange={(event) =>
                                updateItem(item.id, "passportNumber", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Application Number</label>
                            <input
                              type="text"
                              placeholder="Application number"
                              value={item.applicationNumber || ""}
                              onChange={(event) =>
                                updateItem(item.id, "applicationNumber", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Visa Number</label>
                            <input
                              type="text"
                              placeholder="Visa number"
                              value={item.visaNumber || ""}
                              onChange={(event) =>
                                updateItem(item.id, "visaNumber", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Stay Duration</label>
                            <input
                              type="text"
                              placeholder="e.g. 30 Days"
                              value={item.stayDuration || ""}
                              onChange={(event) =>
                                updateItem(item.id, "stayDuration", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Issue Date</label>
                            <input
                              type="date"
                              value={item.issueDate || ""}
                              onChange={(event) =>
                                updateItem(item.id, "issueDate", event.target.value)
                              }
                            />
                          </div>

                          <div className="invoice-form-group">
                            <label>Expiry Date</label>
                            <input
                              type="date"
                              value={item.expiryDate || ""}
                              onChange={(event) =>
                                updateItem(item.id, "expiryDate", event.target.value)
                              }
                            />
                          </div>
                        </>
                      )}

                      {/* =================================================
                          QUANTITY
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          Quantity
                        </label>

                        <input
                          type="number"
                          min={1}
                          value={
                            item.quantity
                          }
                          onChange={(
                            event
                          ) =>
                            updateItem(
                              item.id,
                              "quantity",
                              Math.max(
                                1,
                                Number(
                                  event
                                    .target
                                    .value
                                ) || 1
                              )
                            )
                          }
                        />

                      </div>

                      {/* =================================================
                          UNIT PRICE
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          Unit Price
                        </label>

                        <input
                          type="number"
                          min={0}
                          value={
                            item.unitPrice
                          }
                          onChange={(
                            event
                          ) =>
                            updateItem(
                              item.id,
                              "unitPrice",
                              Math.max(
                                0,
                                Number(
                                  event
                                    .target
                                    .value
                                ) || 0
                              )
                            )
                          }
                        />

                      </div>

                      {/* =================================================
                          DISCOUNT
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          Discount
                        </label>

                        <input
                          type="number"
                          min={0}
                          value={
                            item.discount
                          }
                          onChange={(
                            event
                          ) =>
                            updateItem(
                              item.id,
                              "discount",
                              Math.max(
                                0,
                                Number(
                                  event
                                    .target
                                    .value
                                ) || 0
                              )
                            )
                          }
                        />

                      </div>

                      {/* =================================================
                          ITEM TOTAL
                      ================================================= */}

                      <div className="invoice-form-group">

                        <label>
                          Item Total
                        </label>

                        <div className="invoice-calculated-value">
                          {formatCurrency(
                            getItemSubtotal(
                              item
                            )
                          )}
                        </div>

                      </div>

                    </div>

                  </div>
                )
              )}

            </div>

          </div>

          {/* =================================================
              PAYMENT
          ================================================= */}

          <div className="invoice-section">

            <div className="invoice-section-title">

              <div>
                <h3>
                  Payment Information
                </h3>

                <p>
                  Track payment status and received amount.
                </p>
              </div>

            </div>

            <div className="invoice-form-grid">

              <div className="invoice-form-group">

                <label>
                  Payment Status
                </label>

                <select
                  value={
                    paymentStatus
                  }
                  onChange={(event) =>
                    setPaymentStatus(
                      event.target
                        .value as
                        | "Unpaid"
                        | "Partial Paid"
                        | "Paid"
                    )
                  }
                >

                  <option value="Unpaid">
                    Unpaid
                  </option>

                  <option value="Partial Paid">
                    Partial Paid
                  </option>

                  <option value="Paid">
                    Paid
                  </option>

                </select>

              </div>

              <div className="invoice-form-group">

                <label>
                  Payment Method
                </label>

                <select
                  value={
                    paymentMethod
                  }
                  onChange={(event) =>
                    setPaymentMethod(
                      event.target
                        .value as
                        | "Cash"
                        | "Bank Transfer"
                        | "Online"
                        | "Card"
                        | "Other"
                    )
                  }
                >

                  <option value="Cash">
                    Cash
                  </option>

                  <option value="Bank Transfer">
                    Bank Transfer
                  </option>

                  <option value="Online">
                    Online
                  </option>

                  <option value="Card">
                    Card
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>

              <div className="invoice-form-group">

                <label>
                  Total Amount
                </label>

                <div className="invoice-total-input">
                  {formatCurrency(
                    total
                  )}
                </div>

              </div>

              <div className="invoice-form-group">

                <label>
                  Paid Amount
                </label>

                <input
                  type="number"
                  min={0}
                  max={total}
                  value={
                    paidAmount
                  }
                  onChange={(event) =>
                    setPaidAmount(
                      Math.min(
                        Math.max(
                          0,
                          Number(
                            event
                              .target
                              .value
                          ) || 0
                        ),
                        total
                      )
                    )
                  }
                />

              </div>

              <div className="invoice-form-group">

                <label>
                  Remaining Amount
                </label>

                <div className="invoice-remaining-input">
                  {formatCurrency(
                    remainingAmount
                  )}
                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              SUMMARY
          ================================================= */}

          <div className="invoice-summary">

            <div className="invoice-summary-row">

              <span>
                Subtotal
              </span>

              <strong>
                {formatCurrency(
                  subtotal
                )}
              </strong>

            </div>

            <div className="invoice-summary-row">

              <span>
                Total Discount
              </span>

              <strong>
                -{" "}
                {formatCurrency(
                  totalDiscount
                )}
              </strong>

            </div>

            <div className="invoice-summary-divider" />

            <div className="invoice-summary-total">

              <span>
                Grand Total
              </span>

              <strong>
                {formatCurrency(
                  total
                )}
              </strong>

            </div>

          </div>

          {/* =================================================
              NOTES
          ================================================= */}

          <div className="invoice-section">

            <div className="invoice-form-group">

              <label>
                Notes
              </label>

              <textarea
                placeholder="Add any additional notes for this invoice..."
                value={
                  notes
                }
                onChange={(event) =>
                  setNotes(
                    event.target
                      .value
                  )
                }
                rows={5}
              />

            </div>

          </div>

        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="invoice-form-footer">

          <button
            type="button"
            className="invoice-cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="invoice-save-btn"
            onClick={handleSave}
          >
            {invoice
              ? "Update Invoice"
              : "Create Invoice"}
          </button>

        </div>

      </div>
    </div>
  );
}