import "./Invoices.css";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import InvoiceForm, { type InvoiceFormData } from "./InvoiceForm";

/* =========================================================
   TYPES
========================================================= */

type InvoiceStatus =
  | "Paid"
  | "Partial Paid"
  | "Unpaid"
  | "Cancelled";

type ServiceType =
  | "Ticket"
  | "Visa";

type InvoiceItem = {
  id: number;
  serviceType: ServiceType;

  passengerName: string;

  description: string;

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

  quantity: number;
  unitPrice: number;
  discount: number;
  serviceCharges: number;
};

type Invoice = {
  id: number;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCountry: string;
  customerPassport: string;
  invoiceDate: string;
  dueDate: string;

  items: InvoiceItem[];

  subtotal: number;
  totalDiscount: number;
  totalServiceCharges: number;
  grandTotal: number;

  amountPaid: number;
  balanceDue: number;

  status: InvoiceStatus;

  paymentMethod: string;

  notes: string;

  createdAt: string;
  updatedAt: string;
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

type VisaInvoiceData = {
  customerId: string;
  customerName: string;
  visaId: string;
  country: string;
  visaType: string;
  selling: number;
};

type SortField =
  | "invoiceNumber"
  | "customerName"
  | "invoiceDate"
  | "grandTotal"
  | "amountPaid"
  | "balanceDue"
  | "status";

type SortDirection =
  | "asc"
  | "desc";

/* =========================================================
   STORAGE
========================================================= */

const INVOICE_STORAGE_KEY =
  "travelos_invoices";

const CUSTOMER_STORAGE_KEYS = [
  "travelos_customers",
  "customers",
];

/* =========================================================
   HELPERS
========================================================= */

const formatCurrency = (
 amount: number
) => {
  return new Intl.NumberFormat(
    "en-PK",
    {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }
  ).format(amount || 0);
};

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getMonthValue = (date: string) => {
  return String(date || "").slice(0, 7);
};

const formatDateTime = (value: string, fallbackDate = "") => {
  const source = value || fallbackDate;
  if (!source) return "-";

  const parsed = new Date(source);
  if (Number.isNaN(parsed.getTime())) {
    return source;
  }

  return parsed.toLocaleString("en-PK", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const getInvoiceStatus = (
  total: number,
  paid: number
): InvoiceStatus => {
  if (total <= 0) {
    return "Unpaid";
  }

  if (paid >= total) {
    return "Paid";
  }

  if (paid > 0) {
    return "Partial Paid";
  }

  return "Unpaid";
};

const getNextInvoiceNumber = (
  invoices: Invoice[]
) => {
  let highestNumber = 0;

  invoices.forEach((invoice) => {
    const match =
      invoice.invoiceNumber.match(
        /(\d+)$/
      );

    if (match) {
      const number = Number(
        match[1]
      );

      if (
        number > highestNumber
      ) {
        highestNumber = number;
      }
    }
  });

  return `INV-${String(
    highestNumber + 1
  ).padStart(6, "0")}`;
};

const formatWhatsAppNumber = (phone: string) => {
  let number = String(phone || "").replace(/\D/g, "");

  // Pakistan number: 03001234567 → 923001234567
  if (number.startsWith("0")) {
    number = "92" + number.slice(1);
  }

  // Already 92
  if (!number.startsWith("92")) {
    number = "92" + number;
  }

  return number;
};

/* =========================================================
   DEFAULT DATA
========================================================= */

const DEFAULT_INVOICES: Invoice[] = [
  {
    id: 1,

    invoiceNumber:
      "INV-000001",

    customerId:
      "CUS-0001",

    customerName:
      "Ali Khan",

    customerEmail:
      "ali@gmail.com",

    customerPhone:
      "03001234567",

    customerCountry:
      "Canada",

    customerPassport:
      "PK1234567",

    invoiceDate:
      getToday(),

    dueDate:
      getToday(),

    items: [
      {
        id: 1,

        serviceType:
          "Ticket",

        passengerName:
          "Ali Khan",

        description:
          "Karachi to Dubai",

        ticketNumber:
          "ETK-10001",

        pnr:
          "ABC123",

        airline:
          "Emirates",

        flightNumber:
          "EK601",

        from:
          "Karachi",

        to:
          "Dubai",

        departureDate:
          getToday(),

        departureTime:
          "14:30",

        travelClass:
          "Economy",

        baggage:
          "30 KG",

        quantity: 1,

        unitPrice:
          150000,

        discount:
          5000,

        serviceCharges:
          0,
      },
    ],

    subtotal:
      150000,

    totalDiscount:
      5000,

    totalServiceCharges:
      0,

    grandTotal:
      145000,

    amountPaid:
      145000,

    balanceDue:
      0,

    status:
      "Paid",

    paymentMethod:
      "Bank Transfer",

    notes:
      "",

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  },

  {
    id: 2,

    invoiceNumber:
      "INV-000002",

    customerId:
      "CUS-0002",

    customerName:
      "Ahmed Ali",

    customerEmail:
      "ahmed@gmail.com",

    customerPhone:
      "03111234567",

    customerCountry:
      "UK",

    customerPassport:
      "PK7654321",

    invoiceDate:
      getToday(),

    dueDate:
      getToday(),

    items: [
      {
        id: 1,

        serviceType:
          "Visa",

        passengerName:
          "Ahmed Ali",

        description:
          "UAE Visit Visa",

        visaType:
          "30 Days Visit Visa",

        visaCountry:
          "UAE",

        passportNumber:
          "PK7654321",

        applicationNumber:
          "UAE-APP-001",

        stayDuration:
          "30 Days",

        quantity: 1,

        unitPrice:
          25000,

        discount:
          0,

        serviceCharges:
          0,
      },
    ],

    subtotal:
      25000,

    totalDiscount:
      0,

    totalServiceCharges:
      0,

    grandTotal:
      25000,

    amountPaid:
      10000,

    balanceDue:
      15000,

    status:
      "Partial Paid",

    paymentMethod:
      "Cash",

    notes:
      "",

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  },

  {
    id: 3,

    invoiceNumber:
      "INV-000003",

    customerId:
      "CUS-0003",

    customerName:
      "Usman",

    customerEmail:
      "usman@gmail.com",

    customerPhone:
      "03221234567",

    customerCountry:
      "UAE",

    customerPassport:
      "PK9876543",

    invoiceDate:
      getToday(),

    dueDate:
      getToday(),

    items: [
      {
        id: 1,

        serviceType:
          "Visa",

        passengerName:
          "Usman",

        description:
          "UAE Visit Visa",

        visaType:
          "60 Days Visit Visa",

        visaCountry:
          "UAE",

        passportNumber:
          "PK9876543",

        quantity: 1,

        unitPrice:
          35000,

        discount:
          0,

        serviceCharges:
          0,
      },
    ],

    subtotal:
      35000,

    totalDiscount:
      0,

    totalServiceCharges:
      0,

    grandTotal:
      35000,

    amountPaid:
      0,

    balanceDue:
      35000,

    status:
      "Unpaid",

    paymentMethod:
      "Not Paid",

    notes:
      "",

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function Invoices() {
  /* =======================================================
     INVOICE STATE
  ======================================================= */

  const [invoices, setInvoices] =
    useState<Invoice[]>(() => {
      try {
        const saved =
          localStorage.getItem(
            INVOICE_STORAGE_KEY
          );

        if (saved) {
          const parsed =
            JSON.parse(saved);

          if (
            Array.isArray(parsed)
          ) {
            return parsed;
          }
        }
      } catch (error) {
        console.error(
          "Unable to load invoices:",
          error
        );
      }

      return DEFAULT_INVOICES;
    });

  /* =======================================================
     CUSTOMER STATE
  ======================================================= */

  const [customers, setCustomers] =
  useState<CustomerRecord[]>([]);

  /* =======================================================
     SEARCH / FILTERS
  ======================================================= */

  const [search, setSearch] =
    useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState<
      "All" | InvoiceStatus
    >("All");

  const [
    serviceFilter,
    setServiceFilter,
  ] =
    useState<
      "All" | ServiceType
    >("All");

  const [
    customerFilter,
    setCustomerFilter,
  ] =
    useState("All");

  const [
    monthFilter,
    setMonthFilter,
  ] =
    useState("All");

  const [
    dateFrom,
    setDateFrom,
  ] =
    useState("");

  const [
    dateTo,
    setDateTo,
  ] =
    useState("");

  /* =======================================================
     SORT
  ======================================================= */

  const [
    sortField,
    setSortField,
  ] =
    useState<SortField>(
      "invoiceDate"
    );

  const [
    sortDirection,
    setSortDirection,
  ] =
    useState<SortDirection>(
      "desc"
    );

  /* =======================================================
     MODALS
  ======================================================= */

  const [
    showCreateForm,
    setShowCreateForm,
  ] =
    useState(false);

  const [
    editingInvoice,
    setEditingInvoice,
  ] =
    useState<Invoice | null>(
      null
    );

  const [
    selectedInvoice,
    setSelectedInvoice,
  ] =
    useState<Invoice | null>(
      null
    );

  const [
    paymentInvoice,
    setPaymentInvoice,
  ] =
    useState<Invoice | null>(
      null
    );

  const [
    cancelInvoice,
    setCancelInvoice,
  ] =
    useState<Invoice | null>(
      null
    );

  const [
    visaInvoiceData,
    setVisaInvoiceData,
  ] = useState<VisaInvoiceData | null>(null);

  /* =======================================================
     PAYMENT FORM
  ======================================================= */

  const [
    paymentAmount,
    setPaymentAmount,
  ] =
    useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] =
    useState("Cash");

  /* =======================================================
     LOAD CUSTOMERS
  ======================================================= */

  useEffect(() => {
    try {
      let foundCustomers: CustomerRecord[] =
        [];

      for (const key of CUSTOMER_STORAGE_KEYS) {
        const saved =
          localStorage.getItem(
            key
          );

        if (!saved) {
          continue;
        }

        try {
          const parsed =
            JSON.parse(saved);

          if (
            Array.isArray(parsed)
          ) {
            foundCustomers =
              parsed;

            break;
          }
        } catch {
          // Ignore invalid storage
        }
      }

      setCustomers(
        foundCustomers
      );
    } catch (error) {
      console.error(
        "Unable to load customers:",
        error
      );
    }
  }, []);

  /* =======================================================
     SAVE INVOICES
  ======================================================= */

  useEffect(() => {
    try {
      localStorage.setItem(
        INVOICE_STORAGE_KEY,
        JSON.stringify(
          invoices
        )
      );
    } catch (error) {
      console.error(
        "Unable to save invoices:",
        error
      );
    }
  }, [invoices]);

  /* =======================================================
     CUSTOMER OPTIONS
  ======================================================= */

  const customerOptions =
    useMemo(() => {
      const names: string[] = invoices
        .map((invoice) => invoice.customerName)
        .filter((name): name is string => Boolean(name));

      return Array.from(
        new Set(names)
      ).sort((a, b) =>
        a.localeCompare(b)
      );
    }, [invoices]);

  /* =======================================================
     MONTH OPTIONS
  ======================================================= */

  const monthOptions =
    useMemo(() => {
      const months: string[] = invoices.map((invoice) =>
        getMonthValue(invoice.invoiceDate)
      );

      return Array.from(
        new Set(months)
      ).sort(
        (a, b) =>
          b.localeCompare(a)
      );
    }, [invoices]);

  /* =======================================================
     MONTH LABEL
  ======================================================= */

  const formatMonthLabel = (
    month: string
  ) => {
    if (!month) {
      return "";
    }

    const date =
      new Date(
        `${month}-01T00:00:00`
      );

    return date.toLocaleDateString(
      "en-US",
      {
        month: "long",
        year: "numeric",
      }
    );
  };

  /* =======================================================
     TOTALS
  ======================================================= */

  const totalInvoices =
    invoices.length;

  const paidInvoices =
    invoices.filter(
      (invoice) =>
        invoice.status ===
        "Paid"
    ).length;

  const partialInvoices =
    invoices.filter(
      (invoice) =>
        invoice.status ===
        "Partial Paid"
    ).length;

  const unpaidInvoices =
    invoices.filter(
      (invoice) =>
        invoice.status ===
        "Unpaid"
    ).length;

  const cancelledInvoices =
    invoices.filter(
      (invoice) =>
        invoice.status ===
        "Cancelled"
    ).length;

  /* =======================================================
     CURRENT MONTH
  ======================================================= */

  const currentMonth =
    getMonthValue(
      getToday()
    );

  const thisMonthInvoices =
    invoices.filter(
      (invoice) =>
        getMonthValue(
          invoice.invoiceDate
        ) === currentMonth
    ).length;

  /* =======================================================
     FINANCIAL TOTALS
  ======================================================= */

  const totalSales =
    invoices
      .filter(
        (invoice) =>
          invoice.status !==
          "Cancelled"
      )
      .reduce(
        (total, invoice) =>
          total +
          Number(
            invoice.grandTotal ||
              0
          ),
        0
      );

  const totalReceived =
    invoices
      .filter(
        (invoice) =>
          invoice.status !==
          "Cancelled"
      )
      .reduce(
        (total, invoice) =>
          total +
          Number(
            invoice.amountPaid ||
              0
          ),
        0
      );

  const totalOutstanding =
    invoices
      .filter(
        (invoice) =>
          invoice.status !==
          "Cancelled"
      )
      .reduce(
        (total, invoice) =>
          total +
          Number(
            invoice.balanceDue ||
              0
          ),
        0
      );

  /* =======================================================
   FILTER + SORT
======================================================= */

const filteredInvoices =
  useMemo(() => {
    const searchText =
      search
        .trim()
        .toLowerCase();

    const filtered =
      invoices.filter(
        (invoice) => {
          const matchesSearch =
            !searchText ||
            invoice.invoiceNumber
              .toLowerCase()
              .includes(searchText) ||
            invoice.customerName
              .toLowerCase()
              .includes(searchText) ||
            invoice.customerEmail
              .toLowerCase()
              .includes(searchText) ||
            invoice.customerPhone
              .toLowerCase()
              .includes(searchText) ||
            invoice.customerPassport
              .toLowerCase()
              .includes(searchText) ||
            invoice.customerId
              .toLowerCase()
              .includes(searchText) ||
            invoice.items.some(
              (item) =>
                item.serviceType
                  .toLowerCase()
                  .includes(searchText) ||
                item.passengerName
                  .toLowerCase()
                  .includes(searchText) ||
                item.description
                  .toLowerCase()
                  .includes(searchText) ||
                item.pnr
                  ?.toLowerCase()
                  .includes(searchText) ||
                item.ticketNumber
                  ?.toLowerCase()
                  .includes(searchText) ||
                item.visaType
                  ?.toLowerCase()
                  .includes(searchText) ||
                item.passportNumber
                  ?.toLowerCase()
                  .includes(searchText)
            );

          const matchesStatus =
            statusFilter === "All" ||
            invoice.status === statusFilter;

          const matchesCustomer =
            customerFilter === "All" ||
            invoice.customerName === customerFilter;

          const matchesMonth =
            monthFilter === "All" ||
            getMonthValue(
              invoice.invoiceDate
            ) === monthFilter;

          const matchesService =
            serviceFilter === "All" ||
            invoice.items.some(
              (item) =>
                item.serviceType ===
                serviceFilter
            );

          const matchesFrom =
            !dateFrom ||
            invoice.invoiceDate >= dateFrom;

          const matchesTo =
            !dateTo ||
            invoice.invoiceDate <= dateTo;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesCustomer &&
            matchesMonth &&
            matchesService &&
            matchesFrom &&
            matchesTo
          );
        }
      );

    return [...filtered].sort(
      (a, b) => {
        let comparison = 0;

        switch (sortField) {
          case "invoiceNumber":
            comparison =
              a.invoiceNumber.localeCompare(
                b.invoiceNumber
              );
            break;

          case "customerName":
            comparison =
              a.customerName.localeCompare(
                b.customerName
              );
            break;

          case "invoiceDate":
            comparison =
              a.invoiceDate.localeCompare(
                b.invoiceDate
              );
            break;

          case "grandTotal":
            comparison =
              a.grandTotal -
              b.grandTotal;
            break;

          case "amountPaid":
            comparison =
              a.amountPaid -
              b.amountPaid;
            break;

          case "balanceDue":
            comparison =
              a.balanceDue -
              b.balanceDue;
            break;

          case "status":
            comparison =
              a.status.localeCompare(
                b.status
              );
            break;
        }

        return sortDirection === "asc"
          ? comparison
          : -comparison;
      }
    );
  }, [
    invoices,
    search,
    statusFilter,
    serviceFilter,
    customerFilter,
    monthFilter,
    dateFrom,
    dateTo,
    sortField,
    sortDirection,
  ]);


/* =======================================================
     VISA → INVOICE EVENT
  ======================================================= */

  useEffect(() => {
    const handleVisaInvoiceCreate = () => {
      const saved = localStorage.getItem(
        "travelos_create_invoice_from_visa"
      );

      if (!saved) {
        return;
      }

      try {
        const parsed = JSON.parse(saved) as Partial<VisaInvoiceData>;
        const data: VisaInvoiceData = {
          customerId: String(parsed.customerId || ""),
          customerName: String(parsed.customerName || ""),
          visaId: String(parsed.visaId || ""),
          country: String(parsed.country || ""),
          visaType: String(parsed.visaType || ""),
          selling: Number(parsed.selling || 0),
        };

        setVisaInvoiceData(data);
        setSelectedInvoice(null);
        setEditingInvoice(null);
        setShowCreateForm(true);
        localStorage.removeItem(
          "travelos_create_invoice_from_visa"
        );
      } catch (error) {
        console.error(
          "Unable to open Visa invoice form:",
          error
        );
      }
    };

    window.addEventListener(
      "visa-invoice-create",
      handleVisaInvoiceCreate
    );

    handleVisaInvoiceCreate();

    return () => {
      window.removeEventListener(
        "visa-invoice-create",
        handleVisaInvoiceCreate
      );
    };
  }, []);


/* =======================================================
   SORT HANDLER
======================================================= */

const handleSort = (
  field: SortField
) => {
  if (sortField === field) {
    setSortDirection(
      (current) =>
        current === "asc"
          ? "desc"
          : "asc"
    );

    return;
  }

  setSortField(field);
  setSortDirection("asc");
};

  /* =======================================================
     SORT ICON
  ======================================================= */

  const getSortIcon = (
    field: SortField
  ) => {
    if (
      sortField !== field
    ) {
      return "↕";
    }

    return sortDirection ===
      "asc"
      ? "↑"
      : "↓";
  };

  /* =======================================================
     CREATE INVOICE
  ======================================================= */

  const handleCreateInvoice = () => {
    setSelectedInvoice(null);
    setEditingInvoice(null);
    setVisaInvoiceData(null);
    setShowCreateForm(true);
  };

  /* =======================================================
     EDIT INVOICE
  ======================================================= */

  const handleEditInvoice = (
    invoice: Invoice
  ) => {
    setSelectedInvoice(
      null
    );

    setEditingInvoice(
      invoice
    );

    setShowCreateForm(
      true
    );
  };

  /* =======================================================
     CLOSE FORM
  ======================================================= */

  const handleCloseForm = () => {
    setShowCreateForm(false);
    setEditingInvoice(null);
    setVisaInvoiceData(null);
  };

  /* =======================================================
     SAVE INVOICE
  ======================================================= */
const handleSaveInvoice = (
    formData: InvoiceFormData
  ) => {
    const invoiceItems: InvoiceItem[] =
      formData.items.map((item) => ({
        id: item.id,
        serviceType: item.type,
        passengerName: String(item.passengerName || ""),
        description: String(item.description || ""),
        quantity: Math.max(1, Number(item.quantity) || 1),
        unitPrice: Math.max(0, Number(item.unitPrice) || 0),
        discount: Math.max(0, Number(item.discount) || 0),
        serviceCharges: 0,
        ticketNumber: item.ticketNumber || "",
        pnr: item.pnr || (item.type === "Ticket" ? item.reference || "" : ""),
        airline: item.airline || "",
        flightNumber: item.flightNumber || "",
        from: item.from || "",
        to: item.to || "",
        departureDate: item.departureDate || "",
        departureTime: item.departureTime || "",
        arrivalDate: item.arrivalDate || "",
        arrivalTime: item.arrivalTime || "",
        travelClass: item.travelClass || "",
        baggage: item.baggage || "",
        visaType: item.visaType || "",
        visaCountry: item.visaCountry || "",
        passportNumber: item.passportNumber || "",
        applicationNumber: item.applicationNumber || (item.type === "Visa" ? item.reference || "" : ""),
        visaNumber: item.visaNumber || "",
        issueDate: item.issueDate || "",
        expiryDate: item.expiryDate || "",
        stayDuration: item.stayDuration || "",
      }));

    const total = Math.max(0, Number(formData.total) || 0);
    const paid = Math.max(0, Number(formData.paidAmount) || 0);
    const safePaid = Math.min(paid, total);
    const balance = Math.max(total - safePaid, 0);
    const status = getInvoiceStatus(total, safePaid);

    const customer = customers.find(
      (item) =>
        String(item.id) ===
        String(formData.customerId || editingInvoice?.customerId || "")
    );

    const baseInvoice: Omit<
      Invoice,
      | "id"
      | "invoiceNumber"
      | "createdAt"
      | "updatedAt"
    > = {
      customerId: String(
        formData.customerId ||
        editingInvoice?.customerId ||
        `CUS-${Date.now()}`
      ),
      customerName: String(formData.customerName || "").trim(),
      customerEmail: String(formData.customerEmail || "").trim(),
      customerPhone: String(formData.customerPhone || "").trim(),
      customerCountry: customer?.country || editingInvoice?.customerCountry || "",
      customerPassport: customer?.passportNumber || editingInvoice?.customerPassport || "",
      invoiceDate: formData.invoiceDate,
      dueDate: formData.dueDate,
      items: invoiceItems,
      subtotal: Math.max(0, Number(formData.subtotal) || 0),
      totalDiscount: Math.max(0, Number(formData.discount) || 0),
      totalServiceCharges: 0,
      grandTotal: total,
      amountPaid: safePaid,
      balanceDue: balance,
      status,
      paymentMethod: formData.paymentMethod,
      notes: String(formData.notes || "").trim(),
    };

    if (editingInvoice) {
      setInvoices((current) =>
        current.map((existingInvoice) =>
          existingInvoice.id === editingInvoice.id
            ? {
                ...existingInvoice,
                ...baseInvoice,
                id: existingInvoice.id,
                invoiceNumber: existingInvoice.invoiceNumber,
                createdAt: existingInvoice.createdAt,
                updatedAt: new Date().toISOString(),
              }
            : existingInvoice
        )
      );
    } else {
      setInvoices((current) => {
        const nextId =
          current.length > 0
            ? Math.max(...current.map((item) => item.id)) + 1
            : 1;
        const now = new Date().toISOString();

        return [
          ...current,
          {
            ...baseInvoice,
            id: nextId,
            invoiceNumber: getNextInvoiceNumber(current),
            createdAt: now,
            updatedAt: now,
          },
        ];
      });
    }

    handleCloseForm();
  };

  /* =======================================================
     WHATSAPP INVOICE
  ======================================================= */

  const handleWhatsAppInvoice = (invoice: Invoice) => {
    const phone = formatWhatsAppNumber(
      invoice.customerPhone
    );

    if (!invoice.customerPhone) {
      alert(
        "Customer WhatsApp number is not available for this invoice."
      );
      return;
    }

    const services = invoice.items
      .map(
        (item) =>
          `• ${item.serviceType}: ${item.description || "-"}`
      )
      .join("\n");

    const message = `*Amyra Travel & Tours*
━━━━━━━━━━━━━━━━━━
*INVOICE*
━━━━━━━━━━━━━━━━━━

*Invoice No:* ${invoice.invoiceNumber}
*Invoice Date:* ${invoice.invoiceDate}
*Due Date:* ${invoice.dueDate || "-"}

*Customer:* ${invoice.customerName}
*Customer ID:* ${invoice.customerId}
*Passport:* ${invoice.customerPassport || "-"}

*Services*
${services}

━━━━━━━━━━━━━━━━━━
*Subtotal:* ${formatCurrency(invoice.subtotal)}
*Discount:* ${formatCurrency(invoice.totalDiscount)}
*Grand Total:* ${formatCurrency(invoice.grandTotal)}
*Amount Paid:* ${formatCurrency(invoice.amountPaid)}
*Balance Due:* ${formatCurrency(invoice.balanceDue)}

*Payment Status:* ${invoice.status}
*Payment Method:* ${invoice.paymentMethod || "-"}

${invoice.notes ? `*Notes:* ${invoice.notes}\n` : ""}
━━━━━━━━━━━━━━━━━━

Thank you for choosing *Amyra Travel & Tours*.

For any query, please contact our office.
`;

    const whatsappUrl =
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(
      whatsappUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* =======================================================
     PRINT / PDF
  ======================================================= */

const handlePrintInvoice = (invoice: Invoice) => {
  const formatPrintCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  const formatPrintDate = (date: string) => {
    if (!date) return "-";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const generatedDate = invoice.createdAt
    ? new Date(invoice.createdAt).toLocaleString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : formatPrintDate(invoice.invoiceDate);

  const statusClass =
    invoice.status === "Paid"
      ? "paid"
      : invoice.status === "Partial Paid"
      ? "partial"
      : invoice.status === "Cancelled"
      ? "cancelled"
      : "unpaid";

  const serviceRows = invoice.items
    .map((item) => {
      const quantity = Number(item.quantity) || 1;
      const unitPrice = Number(item.unitPrice) || 0;
      const discount = Number(item.discount) || 0;
      const serviceCharges = Number(item.serviceCharges) || 0;

      const itemSubtotal = quantity * unitPrice;

      const itemTotal = Math.max(
        0,
        itemSubtotal - discount + serviceCharges
      );

      let serviceDetails = "";

      if (item.serviceType === "Ticket") {
        serviceDetails = `
          <div class="details-grid">
            <div><span>Airline</span><strong>${item.airline || "-"}</strong></div>
            <div><span>Flight</span><strong>${item.flightNumber || "-"}</strong></div>
            <div><span>Ticket No</span><strong>${item.ticketNumber || "-"}</strong></div>
            <div><span>PNR</span><strong>${item.pnr || "-"}</strong></div>
            <div><span>Route</span><strong>${item.from || "-"} → ${item.to || "-"}</strong></div>
            <div><span>Class</span><strong>${item.travelClass || "-"}</strong></div>
            <div><span>Departure</span><strong>${item.departureDate || "-"} ${item.departureTime || ""}</strong></div>
            <div><span>Arrival</span><strong>${item.arrivalDate || "-"} ${item.arrivalTime || ""}</strong></div>
            <div><span>Baggage</span><strong>${item.baggage || "-"}</strong></div>
          </div>
        `;
      }

      if (item.serviceType === "Visa") {
        serviceDetails = `
          <div class="details-grid">
            <div><span>Country</span><strong>${item.visaCountry || "-"}</strong></div>
            <div><span>Visa Type</span><strong>${item.visaType || "-"}</strong></div>
            <div><span>Passport</span><strong>${item.passportNumber || "-"}</strong></div>
            <div><span>Application</span><strong>${item.applicationNumber || "-"}</strong></div>
            <div><span>Visa Number</span><strong>${item.visaNumber || "-"}</strong></div>
            <div><span>Duration</span><strong>${item.stayDuration || "-"}</strong></div>
            <div><span>Issue Date</span><strong>${item.issueDate || "-"}</strong></div>
            <div><span>Expiry Date</span><strong>${item.expiryDate || "-"}</strong></div>
          </div>
        `;
      }

      return `
        <div class="service-card">
          <div class="service-top">
            <div>
              <div class="service-badge ${item.serviceType.toLowerCase()}">
                ${item.serviceType === "Ticket" ? "✈ Ticket" : "▣ Visa"}
              </div>

              <h3>${item.passengerName || "Passenger"}</h3>

              <p class="service-description">
                ${item.description || "-"}
              </p>
            </div>

            <div class="service-price">
              <span>Amount</span>
              <strong>${formatPrintCurrency(itemTotal)}</strong>
            </div>
          </div>

          ${serviceDetails}

          <div class="service-bottom">
            <span>Qty: ${quantity}</span>
            <span>Unit Price: ${formatPrintCurrency(unitPrice)}</span>
            ${
              discount > 0
                ? `<span>Discount: -${formatPrintCurrency(discount)}</span>`
                : ""
            }
          </div>
        </div>
      `;
    })
    .join("");

  const printWindow = window.open(
    "",
    "_blank",
    "width=900,height=1100"
  );

  if (!printWindow) {
    alert(
      "Print window was blocked by your browser. Please allow pop-ups for TravelOS."
    );
    return;
  }

  printWindow.document.open();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />

      <title>${invoice.invoiceNumber} - Invoice</title>

      <style>

        @page {
          size: A4;
          margin: 10mm;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #ffffff;
          color: #172033;
          font-family:
            Arial,
            Helvetica,
            sans-serif;
          font-size: 11px;
        }

        body {
          width: 100%;
        }

        .invoice {
          width: 100%;
          max-width: 190mm;
          margin: 0 auto;
        }

        /* ================================
           HEADER
        ================================= */

        .company-header {
          border-bottom: 2px solid #1d5fe9;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }

        .company-name {
          font-size: 21px;
          font-weight: 800;
          color: #1557d6;
          margin-bottom: 4px;
        }

        .company-address {
          font-size: 9.5px;
          color: #596579;
          line-height: 1.45;
        }

        .company-contact {
          margin-top: 3px;
          font-size: 9px;
          color: #596579;
        }

        .company-license {
          margin-top: 3px;
          font-size: 8.5px;
          color: #687386;
        }

        /* ================================
           INVOICE TITLE
        ================================= */

        .invoice-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
        }

        .invoice-title {
          font-size: 19px;
          font-weight: 800;
          margin: 0;
          color: #172033;
        }

        .invoice-number {
          margin-top: 3px;
          font-size: 10px;
          color: #687386;
        }

        .status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 9px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 700;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
        }

        .status.paid {
          background: #eaf8ef;
          color: #148044;
        }

        .status.paid .status-dot {
          background: #16a05d;
        }

        .status.partial {
          background: #fff7e6;
          color: #b36a00;
        }

        .status.partial .status-dot {
          background: #e69b00;
        }

        .status.unpaid {
          background: #fff0f0;
          color: #c92828;
        }

        .status.unpaid .status-dot {
          background: #df3434;
        }

        .status.cancelled {
          background: #eef1f5;
          color: #687386;
        }

        .status.cancelled .status-dot {
          background: #7b8798;
        }

        /* ================================
           META
        ================================= */

        .meta-box {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 7px;
          margin-bottom: 9px;
        }

        .meta-item {
          background: #f7f9fc;
          border: 1px solid #e4e9f1;
          border-radius: 6px;
          padding: 7px 8px;
        }

        .meta-item span {
          display: block;
          font-size: 7.5px;
          color: #7a8495;
          margin-bottom: 3px;
          text-transform: uppercase;
          letter-spacing: .3px;
        }

        .meta-item strong {
          font-size: 9.5px;
          color: #202a3a;
        }

        /* ================================
           SECTION
        ================================= */

        .section {
          margin-top: 9px;
          page-break-inside: avoid;
        }

        .section-title {
          margin: 0 0 5px;
          font-size: 9.5px;
          font-weight: 800;
          color: #1d5fe9;
          text-transform: uppercase;
          letter-spacing: .5px;
        }

        /* ================================
           CUSTOMER
        ================================= */

        .customer-box {
          border: 1px solid #e1e6ee;
          border-radius: 7px;
          padding: 9px;
          display: flex;
          gap: 9px;
          background: #ffffff;
        }

        .customer-avatar {
          width: 31px;
          height: 31px;
          min-width: 31px;
          border-radius: 50%;
          background: #edf3ff;
          color: #1d5fe9;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
        }

        .customer-name {
          font-size: 11px;
          font-weight: 800;
          margin-bottom: 3px;
        }

        .customer-line {
          font-size: 8.5px;
          color: #697587;
          line-height: 1.45;
        }

        /* ================================
           SERVICE
        ================================= */

        .service-card {
          border: 1px solid #dfe5ee;
          border-radius: 7px;
          padding: 9px;
          margin-bottom: 7px;
          page-break-inside: avoid;
        }

        .service-top {
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .service-badge {
          display: inline-block;
          padding: 3px 7px;
          border-radius: 4px;
          font-size: 7.5px;
          font-weight: 800;
          margin-bottom: 4px;
        }

        .service-badge.ticket {
          background: #edf3ff;
          color: #1d5fe9;
        }

        .service-badge.visa {
          background: #effaf4;
          color: #148044;
        }

        .service-card h3 {
          margin: 0;
          font-size: 11px;
          font-weight: 800;
        }

        .service-description {
          margin: 3px 0 0;
          color: #687386;
          font-size: 8.5px;
        }

        .service-price {
          text-align: right;
          min-width: 100px;
        }

        .service-price span {
          display: block;
          color: #7c8797;
          font-size: 7.5px;
        }

        .service-price strong {
          display: block;
          margin-top: 2px;
          font-size: 11px;
          color: #172033;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 5px 10px;
          margin-top: 8px;
          padding-top: 7px;
          border-top: 1px solid #edf0f4;
        }

        .details-grid div span {
          display: block;
          color: #8791a0;
          font-size: 7px;
          margin-bottom: 2px;
        }

        .details-grid div strong {
          display: block;
          color: #2a3445;
          font-size: 8px;
          font-weight: 700;
          word-break: break-word;
        }

        .service-bottom {
          display: flex;
          gap: 14px;
          margin-top: 7px;
          padding-top: 6px;
          border-top: 1px solid #edf0f4;
          color: #788496;
          font-size: 7.5px;
        }

        /* ================================
           TOTALS
        ================================= */

        .totals-wrapper {
          display: flex;
          justify-content: flex-end;
          margin-top: 9px;
          page-break-inside: avoid;
        }

        .totals {
          width: 75mm;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 4px 0;
          color: #697587;
          font-size: 8.5px;
        }

        .total-row strong {
          color: #283346;
        }

        .grand-total {
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          padding: 7px 8px;
          background: #f1f5ff;
          border-radius: 5px;
          color: #1557d6;
          font-size: 10px;
          font-weight: 800;
        }

        .paid-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
          color: #16834a;
          font-size: 8.5px;
        }

        .balance-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          border-top: 1px solid #e5e9ef;
          color: #d22d2d;
          font-size: 9px;
          font-weight: 800;
        }

        /* ================================
           PAYMENT
        ================================= */

        .payment-box {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px;
          margin-top: 8px;
          page-break-inside: avoid;
        }

        .payment-item {
          background: #f7f9fc;
          border: 1px solid #e4e9f1;
          border-radius: 6px;
          padding: 7px 8px;
        }

        .payment-item span {
          display: block;
          color: #7b8696;
          font-size: 7.5px;
          margin-bottom: 2px;
        }

        .payment-item strong {
          font-size: 9px;
        }

        /* ================================
           NOTES
        ================================= */

        .notes-box {
          margin-top: 8px;
          border: 1px solid #e2e7ef;
          border-radius: 6px;
          padding: 8px;
          page-break-inside: avoid;
        }

        .notes-box h4 {
          margin: 0 0 3px;
          color: #1d5fe9;
          font-size: 8.5px;
        }

        .notes-box p {
          margin: 0;
          color: #697587;
          font-size: 8px;
          line-height: 1.45;
        }

        /* ================================
           REFUND POLICY
        ================================= */

        .refund-policy {
          margin-top: 8px;
          padding: 8px 9px;
          background: #f8faff;
          border: 1px solid #dbe6ff;
          border-left: 3px solid #1d5fe9;
          border-radius: 5px;
          page-break-inside: avoid;
        }

        .refund-policy h4 {
          margin: 0 0 3px;
          font-size: 8.5px;
          color: #1d5fe9;
        }

        .refund-policy p {
          margin: 0;
          font-size: 7.5px;
          color: #687386;
          line-height: 1.45;
        }

        /* ================================
           FOOTER
        ================================= */

        .footer {
          margin-top: 9px;
          padding-top: 7px;
          border-top: 1px solid #e3e7ed;
          text-align: center;
          color: #8791a0;
          font-size: 7.5px;
        }

        /* ================================
           PRINT
        ================================= */

        @media print {

          html,
          body {
            width: 100%;
            height: auto;
            background: white;
          }

          .invoice {
            max-width: none;
            width: 100%;
          }

          .no-print {
            display: none !important;
          }

          .section,
          .service-card,
          .totals-wrapper,
          .payment-box,
          .notes-box,
          .refund-policy {
            page-break-inside: avoid;
          }

        }

      </style>
    </head>

    <body>

      <div class="invoice">

        <!-- COMPANY -->

        <div class="company-header">

          <div class="company-name">
            Amyra Travel & Tours
          </div>

          <div class="company-address">
            Office # 04, 1st Floor, Plot # 176-C, Al-Muzza Commercial,
            Lane 39, Behind DHA Phase VIII, Karachi, Pakistan
          </div>

          <div class="company-contact">
            Phone: +92 21 35707876 &nbsp; | &nbsp;
            +92 21 35704876
          </div>

          <div class="company-license">
            LICENSE NO: 5020 &nbsp; | &nbsp;
            IATA CODE: 27347600 &nbsp; | &nbsp;
            NTN: 6506666-8
          </div>

        </div>

        <!-- TITLE -->

        <div class="invoice-title-row">

          <div>

            <h1 class="invoice-title">
              INVOICE
            </h1>

            <div class="invoice-number">
              ${invoice.invoiceNumber}
            </div>

          </div>

          <div class="status ${statusClass}">
            <span class="status-dot"></span>
            ${invoice.status}
          </div>

        </div>

        <!-- META -->

        <div class="meta-box">

          <div class="meta-item">
            <span>Invoice Date</span>
            <strong>
              ${formatPrintDate(invoice.invoiceDate)}
            </strong>
          </div>

          <div class="meta-item">
            <span>Due Date</span>
            <strong>
              ${formatPrintDate(invoice.dueDate)}
            </strong>
          </div>

          <div class="meta-item">
            <span>Generated</span>
            <strong>
              ${generatedDate}
            </strong>
          </div>

        </div>

        <!-- CUSTOMER -->

        <div class="section">

          <div class="section-title">
            Bill To
          </div>

          <div class="customer-box">

            <div class="customer-avatar">
              ${String(invoice.customerName || "?")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>

              <div class="customer-name">
                ${invoice.customerName || "-"}
              </div>

              <div class="customer-line">
                Customer ID: ${invoice.customerId || "-"}
              </div>

              <div class="customer-line">
                Phone: ${invoice.customerPhone || "-"}
                &nbsp; | &nbsp;
                Email: ${invoice.customerEmail || "-"}
              </div>

              <div class="customer-line">
                Country: ${invoice.customerCountry || "-"}
                &nbsp; | &nbsp;
                Passport: ${invoice.customerPassport || "-"}
              </div>

            </div>

          </div>

        </div>

        <!-- SERVICES -->

        <div class="section">

          <div class="section-title">
            Services
          </div>

          ${serviceRows}

        </div>

        <!-- TOTALS -->

        <div class="totals-wrapper">

          <div class="totals">

            <div class="total-row">
              <span>Subtotal</span>
              <strong>
                ${formatPrintCurrency(invoice.subtotal)}
              </strong>
            </div>

            <div class="total-row">
              <span>Discount</span>
              <strong>
                -${formatPrintCurrency(invoice.totalDiscount)}
              </strong>
            </div>

            <div class="total-row">
              <span>Service Charges</span>
              <strong>
                ${formatPrintCurrency(invoice.totalServiceCharges)}
              </strong>
            </div>

            <div class="grand-total">
              <span>Grand Total</span>
              <strong>
                ${formatPrintCurrency(invoice.grandTotal)}
              </strong>
            </div>

            <div class="paid-row">
              <span>Amount Paid</span>
              <strong>
                ${formatPrintCurrency(invoice.amountPaid)}
              </strong>
            </div>

            <div class="balance-row">
              <span>Balance Due</span>
              <strong>
                ${formatPrintCurrency(invoice.balanceDue)}
              </strong>
            </div>

          </div>

        </div>

        <!-- PAYMENT -->

        <div class="payment-box">

          <div class="payment-item">
            <span>Payment Status</span>
            <strong>
              ${invoice.status}
            </strong>
          </div>

          <div class="payment-item">
            <span>Payment Method</span>
            <strong>
              ${invoice.paymentMethod || "Not Paid"}
            </strong>
          </div>

        </div>

        <!-- NOTES -->

        ${
          invoice.notes
            ? `
              <div class="notes-box">
                <h4>Notes</h4>
                <p>${invoice.notes}</p>
              </div>
            `
            : ""
        }

        <!-- REFUND POLICY -->

        <div class="refund-policy">

          <h4>
            Refund Policy
          </h4>

          <p>
            Ticket refunds, where applicable, may take 45 to 90 days
            to be returned, depending on the airline.
            Visa refunds, where applicable, are subject to the
            relevant visa or service provider's refund policy.
          </p>

        </div>

        <!-- FOOTER -->

        <div class="footer">
          Thank you for choosing Amyra Travel & Tours.
          This invoice is system generated.
        </div>

      </div>

      <script>
        window.onload = function () {
          setTimeout(function () {
            window.focus();
            window.print();
          }, 500);
        };

        window.onafterprint = function () {
          setTimeout(function () {
            window.close();
          }, 300);
        };
      </script>

    </body>
    </html>
  `);

  printWindow.document.close();
};

  /* =======================================================
     CLOSE PAYMENT
  ======================================================= */

  const handleClosePayment =
    () => {
      setPaymentInvoice(
        null
      );

      setPaymentAmount("");
    };

  /* =======================================================
     ADD PAYMENT
  ======================================================= */

  const handleAddPayment =
    () => {
      if (
        !paymentInvoice
      ) {
        return;
      }

      const amount =
        Number(
          paymentAmount
        );

      if (
        !Number.isFinite(
          amount
        ) ||
        amount <= 0
      ) {
        alert(
          "Please enter a valid payment amount."
        );

        return;
      }

      const remaining =
        paymentInvoice.balanceDue;

      if (
        amount > remaining
      ) {
        alert(
          `Maximum payable balance is ${formatCurrency(
            remaining
          )}.`
        );

        return;
      }

      setInvoices(
        (current) =>
          current.map(
            (invoice) => {
              if (
                invoice.id !==
                paymentInvoice.id
              ) {
                return invoice;
              }

              const newPaid =
                invoice.amountPaid +
                amount;

              const newBalance =
                Math.max(
                  invoice.grandTotal -
                    newPaid,
                  0
                );

              return {
                ...invoice,

                amountPaid:
                  newPaid,

                balanceDue:
                  newBalance,

                status:
                  getInvoiceStatus(
                    invoice.grandTotal,
                    newPaid
                  ),

                paymentMethod,

                updatedAt:
                  new Date().toISOString(),
              };
            }
          )
      );

      handleClosePayment();
    };

/* =======================================================
   DELETE INVOICE
======================================================= */

const handleConfirmDelete = () => {
  if (!cancelInvoice) {
    return;
  }

  const invoiceId = cancelInvoice.id;

  setInvoices((current) =>
    current.filter(
      (invoice) => invoice.id !== invoiceId
    )
  );

  setSelectedInvoice((current) =>
    current?.id === invoiceId
      ? null
      : current
  );

  setCancelInvoice(null);
};

  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  const clearFilters = () => {
    setSearch("");
    setStatusFilter(
      "All"
    );
    setServiceFilter(
      "All"
    );
    setCustomerFilter(
      "All"
    );
    setMonthFilter(
      "All"
    );
    setDateFrom("");
    setDateTo("");
  };

  /* =======================================================
     SERVICE BADGE
  ======================================================= */

  const getServiceSummary =
    (invoice: Invoice) => {
      const services =
        Array.from(
          new Set(
            invoice.items.map(
              (item) =>
                item.serviceType
            )
          )
        );

      return services;
    };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="invoice-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="invoice-header">

        <div className="invoice-header-left">

          <div className="invoice-title-icon">
            🧾
          </div>

          <div>

            <h1>
              Invoices
            </h1>

            <p>
              Manage customer invoices,
              ticket sales, visa services
              and payments.
            </p>

          </div>

        </div>

        <button
          type="button"
          className="invoice-create-btn"
          onClick={
            handleCreateInvoice
          }
        >
          + Create Invoice
        </button>

      </div>

      {/* =================================================
          SUMMARY CARDS
      ================================================= */}

      <div className="invoice-stats">

        <div className="invoice-stat-card total">

          <div className="invoice-stat-icon">
            🧾
          </div>

          <div>

            <span>
              Total Invoices
            </span>

            <strong>
              {totalInvoices}
            </strong>

          </div>

        </div>

        <div className="invoice-stat-card month">

          <div className="invoice-stat-icon">
            📅
          </div>

          <div>

            <span>
              This Month
            </span>

            <strong>
              {thisMonthInvoices}
            </strong>

          </div>

        </div>

        <div className="invoice-stat-card paid">

          <div className="invoice-stat-icon">
            ✓
          </div>

          <div>

            <span>
              Paid
            </span>

            <strong>
              {paidInvoices}
            </strong>

          </div>

        </div>

        <div className="invoice-stat-card partial">

          <div className="invoice-stat-icon">
            ◐
          </div>

          <div>

            <span>
              Partial Paid
            </span>

            <strong>
              {partialInvoices}
            </strong>

          </div>

        </div>

        <div className="invoice-stat-card unpaid">

          <div className="invoice-stat-icon">
            !
          </div>

          <div>

            <span>
              Unpaid
            </span>

            <strong>
              {unpaidInvoices}
            </strong>

          </div>

        </div>

        <div className="invoice-stat-card cancelled">

          <div className="invoice-stat-icon">
            ×
          </div>

          <div>

            <span>
              Cancelled
            </span>

            <strong>
              {cancelledInvoices}
            </strong>

          </div>

        </div>

      </div>

      {/* =================================================
          FINANCIAL SUMMARY
      ================================================= */}

      <div className="invoice-financial-summary">

        <div className="invoice-financial-card">

          <span>
            Total Sales
          </span>

          <strong>
            {formatCurrency(
              totalSales
            )}
          </strong>

        </div>

        <div className="invoice-financial-card">

          <span>
            Total Received
          </span>

          <strong className="received">
            {formatCurrency(
              totalReceived
            )}
          </strong>

        </div>

        <div className="invoice-financial-card">

          <span>
            Outstanding
          </span>

          <strong className="outstanding">
            {formatCurrency(
              totalOutstanding
            )}
          </strong>

        </div>

      </div>

      {/* =================================================
          FILTER PANEL
      ================================================= */}

      <div className="invoice-filter-panel">

        <div className="invoice-search-wrapper">

          <span className="invoice-search-icon">
            🔍
          </span>

          <input
            type="text"
            className="invoice-search"
            placeholder="Search invoice, customer, phone, passport, PNR..."
            value={search}
            onChange={(
              event
            ) =>
              setSearch(
                event.target.value
              )
            }
          />

          {search && (
            <button
              type="button"
              className="invoice-clear-search"
              onClick={() =>
                setSearch("")
              }
            >
              ×
            </button>
          )}

        </div>

        <select
          className="invoice-filter-select"
          value={statusFilter}
          onChange={(
            event
          ) =>
            setStatusFilter(
              event.target
                .value as
                | "All"
                | InvoiceStatus
            )
          }
        >

          <option value="All">
            All Status
          </option>

          <option value="Paid">
            Paid
          </option>

          <option value="Partial Paid">
            Partial Paid
          </option>

          <option value="Unpaid">
            Unpaid
          </option>

          <option value="Cancelled">
            Cancelled
          </option>

        </select>

        <select
          className="invoice-filter-select"
          value={serviceFilter}
          onChange={(
            event
          ) =>
            setServiceFilter(
              event.target
                .value as
                | "All"
                | ServiceType
            )
          }
        >

          <option value="All">
            All Services
          </option>

          <option value="Ticket">
            ✈️ Ticket
          </option>

          <option value="Visa">
            🛂 Visa
          </option>

        </select>

        <select
          className="invoice-filter-select"
          value={customerFilter}
          onChange={(
            event
          ) =>
            setCustomerFilter(
              event.target.value
            )
          }
        >

          <option value="All">
            All Customers
          </option>

          {customerOptions.map(
            (customer) => (
              <option
                key={customer}
                value={customer}
              >
                {customer}
              </option>
            )
          )}

        </select>

        <select
          className="invoice-filter-select"
          value={monthFilter}
          onChange={(
            event
          ) =>
            setMonthFilter(
              event.target.value
            )
          }
        >

          <option value="All">
            All Months
          </option>

          {monthOptions.map(
            (month) => (
              <option
                key={month}
                value={month}
              >
                {formatMonthLabel(
                  month
                )}
              </option>
            )
          )}

        </select>

        <input
          type="date"
          className="invoice-date-input"
          value={dateFrom}
          onChange={(
            event
          ) =>
            setDateFrom(
              event.target.value
            )
          }
          title="From Date"
        />

        <input
          type="date"
          className="invoice-date-input"
          value={dateTo}
          onChange={(
            event
          ) =>
            setDateTo(
              event.target.value
            )
          }
          title="To Date"
        />

        <button
          type="button"
          className="invoice-clear-filters"
          onClick={
            clearFilters
          }
        >
          Clear
        </button>

      </div>

      {/* =================================================
          RESULTS BAR
      ================================================= */}

      <div className="invoice-results-bar">

        <div>

          Showing{" "}

          <strong>
            {filteredInvoices.length}
          </strong>

          {" "}of{" "}

          <strong>
            {invoices.length}
          </strong>

          {" "}invoices

        </div>

        <div className="invoice-results-right">

          {monthFilter !==
            "All" && (
            <span>
              📅{" "}
              {formatMonthLabel(
                monthFilter
              )}
            </span>
          )}

          {statusFilter !==
            "All" && (
            <span>
              {statusFilter}
            </span>
          )}

        </div>

      </div>

      {/* =================================================
          TABLE
      ================================================= */}

      <div className="invoice-table-wrapper">

        <table className="invoice-table invoice-table-fixed">

          <thead>

            <tr>

              <th
                onClick={() =>
                  handleSort(
                    "invoiceNumber"
                  )
                }
              >
                Invoice{" "}
                <span>
                  {getSortIcon(
                    "invoiceNumber"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "customerName"
                  )
                }
              >
                Customer{" "}
                <span>
                  {getSortIcon(
                    "customerName"
                  )}
                </span>
              </th>

              <th>
                Service
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "invoiceDate"
                  )
                }
              >
                Date{" "}
                <span>
                  {getSortIcon(
                    "invoiceDate"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "grandTotal"
                  )
                }
              >
                Total{" "}
                <span>
                  {getSortIcon(
                    "grandTotal"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "amountPaid"
                  )
                }
              >
                Paid{" "}
                <span>
                  {getSortIcon(
                    "amountPaid"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "balanceDue"
                  )
                }
              >
                Balance{" "}
                <span>
                  {getSortIcon(
                    "balanceDue"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "status"
                  )
                }
              >
                Status{" "}
                <span>
                  {getSortIcon(
                    "status"
                  )}
                </span>
              </th>

<th className="invoice-actions-header">
  Actions
</th>

            </tr>

          </thead>

          <tbody>

            {filteredInvoices.length ===
            0 ? (

              <tr>

                <td
                  colSpan={9}
                  className="invoice-empty"
                >

                  <div className="invoice-empty-content">

                    <div className="invoice-empty-icon">
                      🧾
                    </div>

                    <strong>
                      No Invoices Found
                    </strong>

                    <span>
                      Try changing your
                      filters or create
                      a new invoice.
                    </span>

                    <button
                      type="button"
                      className="invoice-empty-btn"
                      onClick={
                        handleCreateInvoice
                      }
                    >
                      + Create Invoice
                    </button>

                  </div>

                </td>

              </tr>

            ) : (

              filteredInvoices.map(
                (invoice) => {

                  const services =
                    getServiceSummary(
                      invoice
                    );

                  return (
                    <tr
                      key={
                        invoice.id
                      }
                    >

                      {/* INVOICE */}

                      <td>

                        <div className="invoice-number-cell">

                          <strong>
                            {
                              invoice.invoiceNumber
                            }
                          </strong>

                          <span>
                            {
                              invoice.customerId
                            }
                          </span>

                        </div>

                      </td>

                      {/* CUSTOMER */}

                      <td>

                        <div className="invoice-customer-cell">

                          <div className="invoice-customer-avatar">

                            {invoice.customerName
                              .charAt(
                                0
                              )
                              .toUpperCase()}

                          </div>

                          <div>

                            <strong>
                              {
                                invoice.customerName
                              }
                            </strong>

                            <span>
                              {
                                invoice.customerPhone ||
                                "-"
                              }
                            </span>

                          </div>

                        </div>

                      </td>

                      {/* SERVICE */}

                      <td>

                        <div className="invoice-service-badges">

                          {services.map(
                            (
                              service
                            ) => (
                              <span
                                key={
                                  service
                                }
                                className={
                                  service ===
                                  "Ticket"
                                    ? "invoice-service ticket"
                                    : "invoice-service visa"
                                }
                              >
                                {service ===
                                "Ticket"
                                  ? "✈️ Ticket"
                                  : "🛂 Visa"}
                              </span>
                            )
                          )}

                        </div>

                      </td>

                      {/* DATE */}

                      <td>

                        {new Date(
                          `${invoice.invoiceDate}T00:00:00`
                        ).toLocaleDateString(
                          "en-GB"
                        )}

                      </td>

                      {/* TOTAL */}

                      <td>

                        <strong>
                          {formatCurrency(
                            invoice.grandTotal
                          )}
                        </strong>

                      </td>

                      {/* PAID */}

                      <td>

                        <span className="invoice-paid-amount">
                          {formatCurrency(
                            invoice.amountPaid
                          )}
                        </span>

                      </td>

                      {/* BALANCE */}

                      <td>

                        <span
                          className={
                            invoice.balanceDue >
                            0
                              ? "invoice-balance-due"
                              : "invoice-balance-clear"
                          }
                        >
                          {formatCurrency(
                            invoice.balanceDue
                          )}
                        </span>

                      </td>

                      {/* STATUS */}

                      <td>

                        <span
                          className={`invoice-status ${
                            invoice.status
                              .toLowerCase()
                              .replace(
                                / /g,
                                "-"
                              )
                          }`}
                        >

                          <span className="invoice-status-dot" />

                          {
                            invoice.status
                          }

                        </span>

                      </td>

{/* ACTIONS */}
<td className="invoice-actions-cell">
  <div className="invoice-actions">

    {/* VIEW */}
    <button
      type="button"
      className="invoice-action view"
      title="View Invoice"
      onClick={() => setSelectedInvoice(invoice)}
    >
      👁
    </button>

    {/* WHATSAPP */}
<button
  type="button"
  className="invoice-action whatsapp"
  title="Send Invoice on WhatsApp"
  onClick={() => handleWhatsAppInvoice(invoice)}
>
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className="whatsapp-icon"
  >
    <path
      fill="currentColor"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.075-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982 1-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.89-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.002 5.45-4.437 9.884-9.889 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.89c0 2.096.547 4.142 1.588 5.945L.057 24l6.304-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.89a11.821 11.821 0 00-3.478-8.416"
    />
  </svg>
</button>

    {/* EDIT */}
    <button
      type="button"
      className="invoice-action edit"
      title="Edit Invoice"
      onClick={() => handleEditInvoice(invoice)}
    >
      ✏️
    </button>

    {/* PRINT */}
    <button
      type="button"
      className="invoice-action print"
      title="Print Invoice"
      onClick={() => handlePrintInvoice(invoice)}
    >
      🖨
    </button>

    {/* PDF */}
    <button
      type="button"
      className="invoice-action pdf"
      title="Save Invoice as PDF"
      onClick={() => handlePrintInvoice(invoice)}
    >
      📄
    </button>

    {/* PAYMENT */}
    {invoice.status !== "Paid" &&
      invoice.status !== "Cancelled" && (
        <button
          type="button"
          className="invoice-action payment"
          title="Add Payment"
          onClick={() => setPaymentInvoice(invoice)}
        >
          💰
        </button>
      )}

    {/* DELETE */}
    <button
      type="button"
      className="invoice-action delete"
      title="Delete Invoice"
      onClick={() => setCancelInvoice(invoice)}
    >
      🗑
    </button>

  </div>
</td>

                    </tr>
                  );
                }
              )

            )}

          </tbody>

        </table>

      </div>

      {/* =================================================
          CREATE / EDIT FORM
      ================================================= */}

{/* =================================================
    CREATE / EDIT FORM
================================================= */}

{showCreateForm && (
  <InvoiceForm
    invoice={
          editingInvoice
            ? {
                id: editingInvoice.id,
                invoiceNumber: editingInvoice.invoiceNumber,
                customerName: editingInvoice.customerName,
                customerId: String(editingInvoice.customerId || ""),
                customerEmail: editingInvoice.customerEmail,
                customerPhone: editingInvoice.customerPhone,
                invoiceDate: editingInvoice.invoiceDate,
                dueDate: editingInvoice.dueDate,
                paymentStatus:
                  editingInvoice.status === "Paid"
                    ? "Paid"
                    : editingInvoice.status === "Partial Paid"
                    ? "Partial Paid"
                    : "Unpaid",
                paymentMethod: editingInvoice.paymentMethod as
                  | "Cash"
                  | "Bank Transfer"
                  | "Online"
                  | "Card"
                  | "Other",
                subtotal: editingInvoice.subtotal,
                discount: editingInvoice.totalDiscount,
                total: editingInvoice.grandTotal,
                paidAmount: editingInvoice.amountPaid,
                remainingAmount: editingInvoice.balanceDue,
                notes: editingInvoice.notes,
                items: editingInvoice.items.map((item) => ({
                  id: item.id,
                  type: item.serviceType,
                  description: item.description || "",
                  passengerName: item.passengerName || "",
                  reference:
                    item.pnr ||
                    item.ticketNumber ||
                    item.applicationNumber ||
                    item.visaNumber ||
                    "",
                  quantity: Math.max(1, Number(item.quantity) || 1),
                  unitPrice: Math.max(0, Number(item.unitPrice) || 0),
                  discount: Math.max(0, Number(item.discount) || 0),
                  ticketNumber: item.ticketNumber,
                  pnr: item.pnr,
                  airline: item.airline,
                  flightNumber: item.flightNumber,
                  from: item.from,
                  to: item.to,
                  departureDate: item.departureDate,
                  departureTime: item.departureTime,
                  arrivalDate: item.arrivalDate,
                  arrivalTime: item.arrivalTime,
                  travelClass: item.travelClass,
                  baggage: item.baggage,
                  visaType: item.visaType,
                  visaCountry: item.visaCountry,
                  passportNumber: item.passportNumber,
                  applicationNumber: item.applicationNumber,
                  visaNumber: item.visaNumber,
                  issueDate: item.issueDate,
                  expiryDate: item.expiryDate,
                  stayDuration: item.stayDuration,
                })),
              }
            : null
        }

          customers={customers}

          visaInvoiceData={visaInvoiceData}

          onClose={handleCloseForm}

    onSave={handleSaveInvoice}
  />
)}
      
      {/* =================================================
          VIEW INVOICE MODAL
      ================================================= */}

      {selectedInvoice && (
        <div
          className="invoice-modal-overlay invoice-print-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedInvoice(
                null
              );
            }
          }}
        >

          <div className="invoice-view-modal">

            <div className="invoice-view-header">

<div className="invoice-view-header-actions">

  <button
    type="button"
    className="invoice-view-print-btn"
    onClick={() => {
      if (selectedInvoice) {
        handlePrintInvoice(selectedInvoice);
      }
    }}
  >
    🖨 Print
  </button>

  <button
    type="button"
    className="invoice-view-pdf-btn"
    onClick={() => {
      if (selectedInvoice) {
        handlePrintInvoice(selectedInvoice);
      }
    }}
  >
    📄 PDF
  </button>

  <button
    type="button"
    className="invoice-modal-close"
    onClick={() => setSelectedInvoice(null)}
  >
    ×
  </button>

</div>

            </div>

            <div className="invoice-view-body">

              <div className="invoice-company-header">
  <div className="invoice-company-name">
    Amyra Travel & Tours
  </div>

  <div className="invoice-company-address">
    Office # 04, 1st Floor, Plot # 176-C, Al-Muzza Commercial Lane 39,
    Behind DHA Phase VIII, Karachi, Pakistan
  </div>

  <div className="invoice-company-contact">
    Phone: +92 21 35707876 &nbsp; | &nbsp; +92 21 35704876
  </div>

  <div className="invoice-company-license">
    LICENSE NO: 5020 &nbsp; | &nbsp; IATA CODE: 27347600 &nbsp; | &nbsp; NTN: 6506666-8
  </div>
</div>

              {/* INVOICE META */}

              <div className="invoice-view-section">
                <h3>Invoice Details</h3>
                <div className="invoice-view-extra">
                  <span>Invoice No: <strong>{selectedInvoice.invoiceNumber}</strong></span>
                  <span>Generated: <strong>{formatDateTime(selectedInvoice.createdAt, selectedInvoice.invoiceDate)}</strong></span>
                  <span>Due Date: <strong>{selectedInvoice.dueDate || "-"}</strong></span>
                </div>
              </div>

              {/* CUSTOMER */}

              <div className="invoice-view-section">

                <h3>
                  Bill To
                </h3>

                <div className="invoice-customer-detail-box">

                  <div className="invoice-customer-large-avatar">

                    {String(
                      selectedInvoice.customerName ||
                        "?"
                    )
                      .charAt(0)
                      .toUpperCase()}

                  </div>

                  <div>

                    <strong>
                      {
                        selectedInvoice.customerName
                      }
                    </strong>

                    <span>
                      {
                        selectedInvoice.customerId
                      }
                    </span>

                    <span>
                      {
                        selectedInvoice.customerEmail ||
                        "-"
                      }
                    </span>

                    <span>
                      {
                        selectedInvoice.customerPhone ||
                        "-"
                      }
                    </span>

                    <span>
                      Country: {selectedInvoice.customerCountry || "-"}
                    </span>

                    <span>
                      Passport:{" "}
                      {
                        selectedInvoice.customerPassport ||
                        "-"
                      }
                    </span>

                  </div>

                </div>

              </div>

              {/* ITEMS */}

              <div className="invoice-view-section">

                <h3>
                  Services
                </h3>

                <div className="invoice-view-items">

                  {selectedInvoice.items.map(
                    (item) => {

                      const itemSubtotal =
                        (Number(item.quantity) || 0) *
                        (Number(item.unitPrice) || 0);

                      const itemTotal =
                        Math.max(
                          0,
                          itemSubtotal -
                            (Number(item.discount) || 0) +
                            (Number(item.serviceCharges) || 0)
                        );

                      return (
                        <div
                          key={
                            item.id
                          }
                          className="invoice-view-item"
                        >

                          <div className="invoice-view-item-main">

                            <span
                              className={
                                item.serviceType ===
                                "Ticket"
                                  ? "invoice-service ticket"
                                  : "invoice-service visa"
                              }
                            >
                              {item.serviceType ===
                              "Ticket"
                                ? "✈️ Ticket"
                                : "🛂 Visa"}
                            </span>

                            <strong>
                              {
                                item.passengerName
                              }
                            </strong>

                            <p>
                              {
                                item.description
                              }
                            </p>

                            {item.serviceType === "Ticket" && (
                              <div className="invoice-view-extra">
                                <span>Airline: {item.airline || "-"}</span>
                                <span>Flight: {item.flightNumber || "-"}</span>
                                <span>Ticket No: {item.ticketNumber || "-"}</span>
                                <span>PNR: {item.pnr || "-"}</span>
                                <span>Route: {item.from || "-"} → {item.to || "-"}</span>
                                <span>Departure: {item.departureDate || "-"} {item.departureTime || ""}</span>
                                <span>Arrival: {item.arrivalDate || "-"} {item.arrivalTime || ""}</span>
                                <span>Class: {item.travelClass || "-"}</span>
                                <span>Baggage: {item.baggage || "-"}</span>
                              </div>
                            )}

                            {item.serviceType === "Visa" && (
                              <div className="invoice-view-extra">
                                <span>Country: {item.visaCountry || "-"}</span>
                                <span>Visa Type: {item.visaType || "-"}</span>
                                <span>Passport: {item.passportNumber || "-"}</span>
                                <span>Application: {item.applicationNumber || "-"}</span>
                                <span>Visa Number: {item.visaNumber || "-"}</span>
                                <span>Duration: {item.stayDuration || "-"}</span>
                                <span>Issue Date: {item.issueDate || "-"}</span>
                                <span>Expiry Date: {item.expiryDate || "-"}</span>
                              </div>
                            )}

                          </div>

                          <div className="invoice-view-item-price">

                            <span>
                              Qty:{" "}
                              {
                                item.quantity
                              }
                            </span>

                            <strong>
                              {formatCurrency(
                                itemTotal
                              )}
                            </strong>

                          </div>

                        </div>
                      );
                    }
                  )}

                </div>

              </div>

              {/* TOTALS */}

              <div className="invoice-view-totals">

                <div>
                  <span>
                    Subtotal
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedInvoice.subtotal
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Discount
                  </span>

                  <strong>
                    -{" "}
                    {formatCurrency(
                      selectedInvoice.totalDiscount
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Service Charges
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedInvoice.totalServiceCharges
                    )}
                  </strong>
                </div>

                <div className="grand-total">

                  <span>
                    Grand Total
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedInvoice.grandTotal
                    )}
                  </strong>

                </div>

                <div className="paid-row">

                  <span>
                    Amount Paid
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedInvoice.amountPaid
                    )}
                  </strong>

                </div>

                <div className="balance-row">

                  <span>
                    Balance Due
                  </span>

                  <strong>
                    {formatCurrency(
                      selectedInvoice.balanceDue
                    )}
                  </strong>

                </div>

              </div>

              {/* STATUS */}

              <div className="invoice-view-status">

                <span>
                  Payment Status
                </span>

                <strong
                  className={`invoice-status ${
                    selectedInvoice.status
                      .toLowerCase()
                      .replace(
                        / /g,
                        "-"
                      )
                  }`}
                >
                  <span className="invoice-status-dot" />
                  {
                    selectedInvoice.status
                  }
                </strong>

              </div>

              <div className="invoice-view-status">
                <span>Payment Method</span>
                <strong>{selectedInvoice.paymentMethod || "Not Paid"}</strong>
              </div>

              {selectedInvoice.notes && (
                <div className="invoice-view-notes">
                  <h3>Notes</h3>
                  <p>{selectedInvoice.notes}</p>
                </div>
              )}

              <div className="invoice-view-notes invoice-refund-note">
                <h3>Refund Policy Note</h3>
                <p>
                  Ticket refunds, where applicable, may take 45 to 90 days to be returned, depending on the airline.
                  Visa refunds, where applicable, are subject to the relevant visa or service provider's refund policy.
                </p>
              </div>

            </div>

            <div className="invoice-view-footer">

              <button
                type="button"
                className="invoice-footer-btn"
                onClick={() =>
                  setSelectedInvoice(
                    null
                  )
                }
              >
                Close
              </button>

              {selectedInvoice.status !== "Paid" &&
                selectedInvoice.status !== "Cancelled" &&
                Number(selectedInvoice.balanceDue) > 0 && (
                  <button
                    type="button"
                    className="invoice-footer-payment"
                    onClick={() => {
                      setPaymentInvoice(
                        selectedInvoice
                      );
                    }}
                  >
                    💰 Add Payment
                  </button>
                )}

                

              <button
                type="button"
                className="invoice-footer-edit"
                onClick={() =>
                  handleEditInvoice(
                    selectedInvoice
                  )
                }
              >
                ✏️ Edit Invoice
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =================================================
          PAYMENT MODAL
      ================================================= */}

      {paymentInvoice && (
        <div
          className="invoice-modal-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              handleClosePayment();
            }
          }}
        >

          <div className="invoice-payment-modal">

            <div className="invoice-payment-header">

              <div>

                <span>
                  Add Payment
                </span>

                <h2>
                  {
                    paymentInvoice.invoiceNumber
                  }
                </h2>

              </div>

              <button
                type="button"
                className="invoice-modal-close"
                onClick={
                  handleClosePayment
                }
              >
                ×
              </button>

            </div>

            <div className="invoice-payment-body">

              <div className="payment-customer">

                <strong>
                  {
                    paymentInvoice.customerName
                  }
                </strong>

                <span>
                  Current Balance:{" "}
                  <b>
                    {formatCurrency(
                      paymentInvoice.balanceDue
                    )}
                  </b>
                </span>

              </div>

              <div className="payment-field">

                <label>
                  Payment Amount
                </label>

                <input
                  type="number"
                  min="1"
                  max={
                    paymentInvoice.balanceDue
                  }
                  value={
                    paymentAmount
                  }
                  placeholder="Enter amount"
                  onChange={(
                    event
                  ) =>
                    setPaymentAmount(
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="payment-field">

                <label>
                  Payment Method
                </label>

                <select
                  value={
                    paymentMethod
                  }
                  onChange={(
                    event
                  ) =>
                    setPaymentMethod(
                      event.target.value
                    )
                  }
                >

                  <option value="Cash">
                    Cash
                  </option>

                  <option value="Bank Transfer">
                    Bank Transfer
                  </option>

                  <option value="Card">
                    Card
                  </option>

                  <option value="Online">
                    Online
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </div>

            </div>

            <div className="invoice-payment-footer">

              <button
                type="button"
                className="invoice-footer-btn"
                onClick={
                  handleClosePayment
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="invoice-footer-payment"
                onClick={
                  handleAddPayment
                }
              >
                Add Payment
              </button>

            </div>

          </div>

        </div>
      )}

{/* DELETE INVOICE MODAL */}
{cancelInvoice && (
  <div
    className="invoice-modal-overlay"
    onClick={(event) => {
      if (event.target === event.currentTarget) {
        setCancelInvoice(null);
      }
    }}
  >
    <div className="invoice-delete-modal">

      <div className="invoice-delete-icon">
        🗑
      </div>

      <h2>
        Delete Invoice?
      </h2>

      <p>
        Are you sure you want to permanently delete{" "}
        <strong>
          {cancelInvoice.invoiceNumber}
        </strong>
        ?
      </p>

      <span className="invoice-delete-warning">
        This action cannot be undone.
      </span>

      <div className="invoice-delete-actions">

        <button
          type="button"
          className="invoice-delete-cancel"
          onClick={() => setCancelInvoice(null)}
        >
          Keep Invoice
        </button>

        <button
          type="button"
          className="invoice-delete-confirm"
          onClick={handleConfirmDelete}
        >
          Delete Invoice
        </button>

      </div>

    </div>
  </div>
)}
    </div>
  );
}