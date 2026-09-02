import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  BarChart,
  Bar,
} from "recharts";

import "./Reports.css";
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* =========================================================
   TYPES
========================================================= */

type ReportRecord = {
  id: string;
  type: "Visa" | "Ticket" | "Invoice";

  reference: string;
  customer: string;
  email: string;
  phone: string;

  status: string;
  country: string;
  service: string;

  date: string;

  revenue: number;
  cost: number;
  profit: number;

  paid: number;
  balance: number;

  paymentMethod: string;

  airline: string;
  pnr: string;
  ticketNumber: string;

  from: string;
  to: string;

  baggage: string;
  travelClass: string;

  visaType: string;
  passport: string;

  officer: string;

  description: string;
};

/* =========================================================
   HELPERS
========================================================= */

const numberValue = (...values: any[]): number => {
  for (const value of values) {
    const number = Number(value);

    if (Number.isFinite(number)) {
      return number;
    }
  }

  return 0;
};

const textValue = (...values: any[]): string => {
  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return String(value);
    }
  }

  return "";
};

const safeDate = (value: any): Date | null => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
};

const dateToInput = (value: any): string => {
  const date = safeDate(value);

  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (value: any): string => {
  const date = safeDate(value);

  if (!date) return "-";

  return date.toLocaleDateString();
};

const formatDateTime = (value: any): string => {
  const date = safeDate(value);

  if (!date) return "-";

  return date.toLocaleString();
};

const money = (value: any): string => {
  return `PKR ${numberValue(value).toLocaleString()}`;
};

const getStoredArray = (keys: string[]): any[] => {
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);

      if (!raw) continue;

      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      // Ignore malformed storage and continue.
    }
  }

  return [];
};

/* =========================================================
   NORMALIZE VISA
========================================================= */

const normalizeVisa = (visa: any, index: number): ReportRecord => {
  const revenue = numberValue(
    visa.selling,
    visa.sellingPrice,
    visa.salePrice,
    visa.total,
    visa.amount
  );

  const cost = numberValue(
    visa.cost,
    visa.purchasePrice,
    visa.vendorCost
  );

  const profit = numberValue(
    visa.profit,
    revenue - cost
  );

  return {
    id: textValue(visa.id, `visa-${index}`),

    type: "Visa",

    reference: textValue(
      visa.visaId,
      visa.reference,
      visa.applicationNumber,
      `VISA-${index + 1}`
    ),

    customer: textValue(
      visa.applicant,
      visa.customerName,
      visa.clientName,
      visa.name,
      "-"
    ),

    email: textValue(
      visa.email,
      visa.customerEmail,
      "-"
    ),

    phone: textValue(
      visa.phone,
      visa.mobile,
      visa.customerPhone,
      "-"
    ),

    status: textValue(visa.status, "Pending"),

    country: textValue(
      visa.country,
      visa.visaCountry,
      "-"
    ),

    service: textValue(
      visa.visaType,
      "Visa"
    ),

    date: textValue(
      visa.createdDate,
      visa.createdAt,
      visa.submissionDate,
      visa.applicationDate
    ),

    revenue,
    cost,
    profit,

    paid: numberValue(
      visa.amountPaid,
      visa.paid
    ),

    balance: numberValue(
      visa.balanceDue,
      visa.balance
    ),

    paymentMethod: textValue(
      visa.paymentMethod,
      "-"
    ),

    airline: "",

    pnr: "",

    ticketNumber: "",

    from: "",

    to: "",

    baggage: "",

    travelClass: "",

    visaType: textValue(
      visa.visaType,
      "-"
    ),

    passport: textValue(
      visa.passportNumber,
      visa.passport,
      "-"
    ),

    officer: textValue(
      visa.officer,
      visa.assignedOfficer,
      "-"
    ),

    description: textValue(
      visa.description,
      "-"
    ),
  };
};

/* =========================================================
   NORMALIZE TICKET
========================================================= */

const normalizeTicket = (
  ticket: any,
  index: number
): ReportRecord => {
  const revenue = numberValue(
    ticket.selling,
    ticket.sellingPrice,
    ticket.salePrice,
    ticket.total,
    ticket.grandTotal,
    ticket.amount
  );

  const cost = numberValue(
    ticket.cost,
    ticket.purchasePrice,
    ticket.vendorCost,
    ticket.buyingPrice
  );

  const explicitProfit = numberValue(ticket.profit);

  const profit =
    explicitProfit !== 0
      ? explicitProfit
      : revenue - cost;

  return {
    id: textValue(
      ticket.id,
      `ticket-${index}`
    ),

    type: "Ticket",

    reference: textValue(
      ticket.ticketNumber,
      ticket.ticketNo,
      ticket.reference,
      ticket.ticketId,
      `TKT-${index + 1}`
    ),

    customer: textValue(
      ticket.passengerName,
      ticket.customerName,
      ticket.clientName,
      ticket.passenger,
      ticket.name,
      "-"
    ),

    email: textValue(
      ticket.email,
      ticket.customerEmail,
      "-"
    ),

    phone: textValue(
      ticket.phone,
      ticket.mobile,
      ticket.customerPhone,
      "-"
    ),

    status: textValue(
      ticket.status,
      "Booked"
    ),

    country: textValue(
      ticket.country,
      ticket.destinationCountry,
      "-"
    ),

    service: "Airline Ticket",

    date: textValue(
      ticket.createdDate,
      ticket.createdAt,
      ticket.bookingDate,
      ticket.issueDate,
      ticket.travelDate
    ),

    revenue,
    cost,
    profit,

    paid: numberValue(
      ticket.amountPaid,
      ticket.paid,
      ticket.paymentReceived
    ),

    balance: numberValue(
      ticket.balanceDue,
      ticket.balance,
      ticket.remaining
    ),

    paymentMethod: textValue(
      ticket.paymentMethod,
      "-"
    ),

    airline: textValue(
      ticket.airline,
      ticket.airlineName,
      "-"
    ),

    pnr: textValue(
      ticket.pnr,
      ticket.PNR,
      ticket.bookingReference,
      "-"
    ),

    ticketNumber: textValue(
      ticket.ticketNumber,
      ticket.ticketNo,
      "-"
    ),

    from: textValue(
      ticket.from,
      ticket.origin,
      ticket.departure,
      ticket.fromCity,
      "-"
    ),

    to: textValue(
      ticket.to,
      ticket.destination,
      ticket.arrival,
      ticket.toCity,
      "-"
    ),

    baggage: textValue(
      ticket.baggage,
      ticket.baggageAllowance,
      ticket.luggage,
      "-"
    ),

    travelClass: textValue(
      ticket.travelClass,
      ticket.class,
      ticket.cabinClass,
      "-"
    ),

    visaType: "",

    passport: textValue(
      ticket.passportNumber,
      ticket.passport,
      "-"
    ),

    officer: textValue(
      ticket.officer,
      ticket.assignedOfficer,
      "-"
    ),

    description: textValue(
      ticket.description,
      "-"
    ),
  };
};

/* =========================================================
   NORMALIZE INVOICE
========================================================= */

const normalizeInvoice = (
  invoice: any,
  index: number
): ReportRecord[] => {
  const invoiceNumber = textValue(
    invoice.invoiceNumber,
    invoice.reference,
    invoice.invoiceNo,
    `INV-${String(index + 1).padStart(6, "0")}`
  );

  const customer = textValue(
    invoice.customerName,
    invoice.clientName,
    invoice.customer,
    "-"
  );

  const email = textValue(
    invoice.customerEmail,
    invoice.email,
    "-"
  );

  const phone = textValue(
    invoice.customerPhone,
    invoice.phone,
    invoice.mobile,
    "-"
  );

  const invoiceDate = textValue(
    invoice.createdAt,
    invoice.invoiceDate,
    invoice.createdDate
  );

  const total = numberValue(
    invoice.grandTotal,
    invoice.total,
    invoice.amount
  );

  const paid = numberValue(
    invoice.amountPaid,
    invoice.paid
  );

  const balance = numberValue(
    invoice.balanceDue,
    invoice.balance,
    Math.max(0, total - paid)
  );

  const invoiceItems = Array.isArray(invoice.items)
    ? invoice.items
    : [];

  if (invoiceItems.length === 0) {
    return [
      {
        id: textValue(
          invoice.id,
          `invoice-${index}`
        ),

        type: "Invoice",

        reference: invoiceNumber,

        customer,

        email,

        phone,

        status: textValue(
          invoice.status,
          balance > 0 ? "Partial Paid" : "Paid"
        ),

        country: textValue(
          invoice.customerCountry,
          "-"
        ),

        service: "Invoice",

        date: invoiceDate,

        revenue: total,

        cost: 0,

        profit: total,

        paid,

        balance,

        paymentMethod: textValue(
          invoice.paymentMethod,
          "-"
        ),

        airline: "",

        pnr: "",

        ticketNumber: "",

        from: "",

        to: "",

        baggage: "",

        travelClass: "",

        visaType: "",

        passport: textValue(
          invoice.customerPassport,
          "-"
        ),

        officer: "",

        description: "Invoice",
      },
    ];
  }

  return invoiceItems.map(
    (item: any, itemIndex: number) => {
      const quantity = numberValue(
        item.quantity,
        1
      );

      const unitPrice = numberValue(
        item.unitPrice,
        item.price,
        item.sellingPrice
      );

      const subtotal =
        quantity * unitPrice;

      const discount = numberValue(
        item.discount
      );

      const serviceCharges = numberValue(
        item.serviceCharges
      );

      const itemTotal = Math.max(
        0,
        subtotal -
          discount +
          serviceCharges
      );

      const serviceType = textValue(
        item.serviceType,
        item.type,
        "Service"
      );

      const isTicket =
        serviceType.toLowerCase() ===
        "ticket";

      const isVisa =
        serviceType.toLowerCase() ===
        "visa";

      return {
        id: `${textValue(
          invoice.id,
          `invoice-${index}`
        )}-${itemIndex}`,

        type: "Invoice",

        reference: invoiceNumber,

        customer: textValue(
          item.passengerName,
          customer
        ),

        email,

        phone,

        status: textValue(
          invoice.status,
          balance > 0
            ? "Partial Paid"
            : "Paid"
        ),

        country: textValue(
          item.visaCountry,
          invoice.customerCountry,
          "-"
        ),

        service: serviceType,

        date: invoiceDate,

        revenue: itemTotal,

        cost: numberValue(
          item.cost,
          0
        ),

        profit:
          itemTotal -
          numberValue(item.cost, 0),

        paid,

        balance,

        paymentMethod: textValue(
          invoice.paymentMethod,
          "-"
        ),

        airline: isTicket
          ? textValue(
              item.airline,
              "-"
            )
          : "",

        pnr: isTicket
          ? textValue(
              item.pnr,
              "-"
            )
          : "",

        ticketNumber: isTicket
          ? textValue(
              item.ticketNumber,
              "-"
            )
          : "",

        from: isTicket
          ? textValue(
              item.from,
              "-"
            )
          : "",

        to: isTicket
          ? textValue(
              item.to,
              "-"
            )
          : "",

        baggage: isTicket
          ? textValue(
              item.baggage,
              "-"
            )
          : "",

        travelClass: isTicket
          ? textValue(
              item.travelClass,
              "-"
            )
          : "",

        visaType: isVisa
          ? textValue(
              item.visaType,
              "-"
            )
          : "",

        passport: textValue(
          item.passportNumber,
          invoice.customerPassport,
          "-"
        ),

        officer: "",

        description: textValue(
          item.description,
          "-"
        ),
      };
    }
  );
};

/* =========================================================
   COMPONENT
========================================================= */

export default function Reports() {
  const [visas, setVisas] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);

  const [period, setPeriod] =
    useState("All");

  const [country, setCountry] =
    useState("All Countries");

  const [status, setStatus] =
    useState("All Status");

  const [serviceType, setServiceType] =
    useState("All Services");

  const [paymentMethod, setPaymentMethod] =
    useState("All Payment Methods");

  const [airline, setAirline] =
    useState("All Airlines");

  const [search, setSearch] =
    useState("");

  const [fromDate, setFromDate] =
    useState("");

  const [toDate, setToDate] =
    useState("");

  const [sortBy, setSortBy] =
    useState("Newest");

  /* =======================================================
     LOAD DATA
  ======================================================= */

  const loadReports = () => {
    const visaData = getStoredArray([
      "travelos_visas_v2",
      "travelos_visas",
      "visas",
    ]);

    const ticketData = getStoredArray([
      "travelos_tickets_v2",
      "travelos_tickets",
      "tickets",
    ]);

    const invoiceData = getStoredArray([
      "travelos_invoices_v2",
      "travelos_invoices",
      "invoices",
    ]);

    setVisas(visaData);
    setTickets(ticketData);
    setInvoices(invoiceData);
  };

  useEffect(() => {
    loadReports();

    const handleStorage = () => {
      loadReports();
    };

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);

  /* =======================================================
     NORMALIZED DATA
  ======================================================= */

  const visaRecords = useMemo(
    () =>
      visas.map((visa, index) =>
        normalizeVisa(
          visa,
          index
        )
      ),
    [visas]
  );

  const ticketRecords = useMemo(
    () =>
      tickets.map((ticket, index) =>
        normalizeTicket(
          ticket,
          index
        )
      ),
    [tickets]
  );

  const invoiceRecords = useMemo(
    () =>
      invoices.flatMap(
        (invoice, index) =>
          normalizeInvoice(
            invoice,
            index
          )
      ),
    [invoices]
  );

  const allRecords = useMemo(
    () => [
      ...visaRecords,
      ...ticketRecords,
      ...invoiceRecords,
    ],
    [
      visaRecords,
      ticketRecords,
      invoiceRecords,
    ]
  );

  /* =======================================================
     FILTER OPTIONS
  ======================================================= */

  const countries = useMemo(() => {
    const values = allRecords
      .map((item) => item.country)
      .filter(Boolean);

    return [
      "All Countries",
      ...Array.from(
        new Set(values)
      ),
    ];
  }, [allRecords]);

  const statuses = useMemo(() => {
    const values = allRecords
      .map((item) => item.status)
      .filter(Boolean);

    return [
      "All Status",
      ...Array.from(
        new Set(values)
      ),
    ];
  }, [allRecords]);

  const services = useMemo(() => {
    const values = allRecords
      .map((item) => item.service)
      .filter(Boolean);

    return [
      "All Services",
      ...Array.from(
        new Set(values)
      ),
    ];
  }, [allRecords]);

  const paymentMethods =
    useMemo(() => {
      const values = allRecords
        .map(
          (item) =>
            item.paymentMethod
        )
        .filter(Boolean);

      return [
        "All Payment Methods",
        ...Array.from(
          new Set(values)
        ),
      ];
    }, [allRecords]);

  const airlines = useMemo(() => {
    const values = ticketRecords
      .map((item) => item.airline)
      .filter(Boolean);

    return [
      "All Airlines",
      ...Array.from(
        new Set(values)
      ),
    ];
  }, [ticketRecords]);

  /* =======================================================
     FILTER DATA
  ======================================================= */

  const filteredRecords =
    useMemo(() => {
      const now = new Date();

      return allRecords.filter(
        (item) => {
          const itemDate =
            safeDate(item.date);

          const countryMatch =
            country ===
              "All Countries" ||
            item.country === country;

          const statusMatch =
            status === "All Status" ||
            item.status === status;

          const serviceMatch =
            serviceType ===
              "All Services" ||
            item.service ===
              serviceType;

          const paymentMatch =
            paymentMethod ===
              "All Payment Methods" ||
            item.paymentMethod ===
              paymentMethod;

          const airlineMatch =
            airline === "All Airlines" ||
            item.airline === airline;

          const searchText =
            search
              .trim()
              .toLowerCase();

          const searchMatch =
            searchText === "" ||
            [
              item.reference,
              item.customer,
              item.email,
              item.phone,
              item.airline,
              item.pnr,
              item.ticketNumber,
              item.from,
              item.to,
              item.country,
              item.service,
            ]
              .join(" ")
              .toLowerCase()
              .includes(searchText);

          let periodMatch = true;

          if (
            period !== "All" &&
            itemDate
          ) {
            if (
              period === "Today"
            ) {
              periodMatch =
                itemDate.toDateString() ===
                now.toDateString();
            }

            if (
              period === "This Week"
            ) {
              const start =
                new Date(now);

              const day =
                start.getDay();

              const diff =
                day === 0
                  ? 6
                  : day - 1;

              start.setDate(
                start.getDate() -
                  diff
              );

              start.setHours(
                0,
                0,
                0,
                0
              );

              periodMatch =
                itemDate >= start &&
                itemDate <= now;
            }

            if (
              period === "This Month"
            ) {
              periodMatch =
                itemDate.getMonth() ===
                  now.getMonth() &&
                itemDate.getFullYear() ===
                  now.getFullYear();
            }

            if (
              period === "Last Month"
            ) {
              const lastMonth =
                new Date(
                  now.getFullYear(),
                  now.getMonth() -
                    1,
                  1
                );

              const nextMonth =
                new Date(
                  now.getFullYear(),
                  now.getMonth(),
                  1
                );

              periodMatch =
                itemDate >=
                  lastMonth &&
                itemDate <
                  nextMonth;
            }

            if (
              period === "This Year"
            ) {
              periodMatch =
                itemDate.getFullYear() ===
                now.getFullYear();
            }
          }

          const itemInputDate =
            dateToInput(item.date);

          const fromMatch =
            !fromDate ||
            itemInputDate >=
              fromDate;

          const toMatch =
            !toDate ||
            itemInputDate <=
              toDate;

          return (
            countryMatch &&
            statusMatch &&
            serviceMatch &&
            paymentMatch &&
            airlineMatch &&
            searchMatch &&
            periodMatch &&
            fromMatch &&
            toMatch
          );
        }
      );
    }, [
      allRecords,
      country,
      status,
      serviceType,
      paymentMethod,
      airline,
      search,
      period,
      fromDate,
      toDate,
    ]);

  /* =======================================================
     SORT
  ======================================================= */

  const sortedRecords =
    useMemo(() => {
      const data = [
        ...filteredRecords,
      ];

      switch (sortBy) {
        case "Revenue High":
          return data.sort(
            (a, b) =>
              b.revenue -
              a.revenue
          );

        case "Revenue Low":
          return data.sort(
            (a, b) =>
              a.revenue -
              b.revenue
          );

        case "Profit High":
          return data.sort(
            (a, b) =>
              b.profit -
              a.profit
          );

        case "Profit Low":
          return data.sort(
            (a, b) =>
              a.profit -
              b.profit
          );

        case "Oldest":
          return data.sort(
            (a, b) =>
              (safeDate(
                a.date
              )?.getTime() || 0) -
              (safeDate(
                b.date
              )?.getTime() || 0)
          );

        default:
          return data.sort(
            (a, b) =>
              (safeDate(
                b.date
              )?.getTime() || 0) -
              (safeDate(
                a.date
              )?.getTime() || 0)
          );
      }
    }, [
      filteredRecords,
      sortBy,
    ]);

  /* =======================================================
     OVERALL KPIs
  ======================================================= */

  const totalRecords =
    filteredRecords.length;

  const visaCount =
    filteredRecords.filter(
      (item) =>
        item.type === "Visa"
    ).length;

  const ticketCount =
    filteredRecords.filter(
      (item) =>
        item.type === "Ticket"
    ).length;

  const invoiceCount =
    filteredRecords.filter(
      (item) =>
        item.type === "Invoice"
    ).length;

  const totalRevenue =
    filteredRecords.reduce(
      (sum, item) =>
        sum + item.revenue,
      0
    );

  const totalCost =
    filteredRecords.reduce(
      (sum, item) =>
        sum + item.cost,
      0
    );

  const totalProfit =
    filteredRecords.reduce(
      (sum, item) =>
        sum + item.profit,
      0
    );

  const totalPaid =
    filteredRecords.reduce(
      (sum, item) =>
        sum + item.paid,
      0
    );

  const totalOutstanding =
    filteredRecords.reduce(
      (sum, item) =>
        sum + item.balance,
      0
    );

  const averageProfit =
    totalRecords === 0
      ? 0
      : totalProfit /
        totalRecords;

  /* =======================================================
     STATUS DATA
  ======================================================= */

  const statusChartData =
    useMemo(() => {
      const map: Record<
        string,
        number
      > = {};

      filteredRecords.forEach(
        (item) => {
          const key =
            item.status ||
            "Unknown";

          map[key] =
            (map[key] || 0) + 1;
        }
      );

      return Object.entries(
        map
      ).map(
        ([name, value]) => ({
          name,
          value,
        })
      );
    }, [filteredRecords]);

  /* =======================================================
     SERVICE DATA
  ======================================================= */

  const serviceChartData =
    useMemo(() => {
      return [
        {
          name: "Visa",
          value: visaCount,
        },
        {
          name: "Ticket",
          value: ticketCount,
        },
        {
          name: "Invoice",
          value: invoiceCount,
        },
      ];
    }, [
      visaCount,
      ticketCount,
      invoiceCount,
    ]);

  /* =======================================================
     MONTHLY REVENUE
  ======================================================= */

  const monthlyData =
    useMemo(() => {
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];

      const data =
        months.map(
          (month) => ({
            month,
            revenue: 0,
            profit: 0,
          })
        );

      filteredRecords.forEach(
        (item) => {
          const date =
            safeDate(item.date);

          if (!date) return;

          const index =
            date.getMonth();

          data[index].revenue +=
            item.revenue;

          data[index].profit +=
            item.profit;
        }
      );

      return data;
    }, [filteredRecords]);

  /* =======================================================
     COUNTRY DATA
  ======================================================= */

  const countryChart =
    useMemo(() => {
      const map: Record<
        string,
        number
      > = {};

      filteredRecords.forEach(
        (item) => {
          const key =
            item.country ||
            "Unknown";

          map[key] =
            (map[key] || 0) + 1;
        }
      );

      return Object.entries(
        map
      )
        .map(
          ([country, count]) => ({
            country,
            count,
          })
        )
        .sort(
          (a, b) =>
            b.count -
            a.count
        );
    }, [filteredRecords]);

  /* =======================================================
     AIRLINE DATA
  ======================================================= */

  const airlineChart =
    useMemo(() => {
      const map: Record<
        string,
        number
      > = {};

      ticketRecords
        .filter((ticket) =>
          filteredRecords.some(
            (record) =>
              record.id ===
              ticket.id
          )
        )
        .forEach(
          (ticket) => {
            const key =
              ticket.airline ||
              "Unknown";

            map[key] =
              (map[key] || 0) + 1;
          }
        );

      return Object.entries(
        map
      )
        .map(
          ([airline, count]) => ({
            airline,
            count,
          })
        )
        .sort(
          (a, b) =>
            b.count -
            a.count
        );
    }, [
      ticketRecords,
      filteredRecords,
    ]);

  /* =======================================================
     PAYMENT METHOD DATA
  ======================================================= */

  const paymentChartData =
    useMemo(() => {
      const map: Record<
        string,
        number
      > = {};

      filteredRecords.forEach(
        (item) => {
          const key =
            item.paymentMethod ||
            "Not Paid";

          map[key] =
            (map[key] || 0) +
            item.paid;
        }
      );

      return Object.entries(
        map
      ).map(
        ([name, value]) => ({
          name,
          value,
        })
      );
    }, [filteredRecords]);

  /* =======================================================
     COLORS
  ======================================================= */

  const COLORS = [
    "#F59E0B",
    "#2563EB",
    "#22C55E",
    "#7C3AED",
    "#EF4444",
    "#06B6D4",
    "#EC4899",
  ];

  /* =======================================================
     EXPORT EXCEL
  ======================================================= */

  const exportExcel = () => {
    const data =
      sortedRecords.map(
        (item) => ({
          "Record Type":
            item.type,

          Reference:
            item.reference,

          Customer:
            item.customer,

          Email:
            item.email,

          Phone:
            item.phone,

          Service:
            item.service,

          Status:
            item.status,

          Country:
            item.country,

          Date:
            formatDateTime(
              item.date
            ),

          Airline:
            item.airline,

          PNR:
            item.pnr,

          "Ticket Number":
            item.ticketNumber,

          From:
            item.from,

          To:
            item.to,

          Baggage:
            item.baggage,

          Class:
            item.travelClass,

          "Visa Type":
            item.visaType,

          Passport:
            item.passport,

          Officer:
            item.officer,

          "Payment Method":
            item.paymentMethod,

          Revenue:
            item.revenue,

          Cost:
            item.cost,

          Profit:
            item.profit,

          "Amount Paid":
            item.paid,

          "Balance Due":
            item.balance,

          Description:
            item.description,
        })
      );

    const worksheet =
      XLSX.utils.json_to_sheet(
        data
      );

    worksheet["!cols"] = [
      { wch: 14 },
      { wch: 18 },
      { wch: 25 },
      { wch: 28 },
      { wch: 18 },
      { wch: 20 },
      { wch: 16 },
      { wch: 18 },
      { wch: 24 },
      { wch: 20 },
      { wch: 16 },
      { wch: 20 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 14 },
      { wch: 18 },
      { wch: 18 },
      { wch: 20 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 18 },
      { wch: 35 },
    ];

    const workbook =
      XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Overall Report"
    );

    const visaSheet =
      XLSX.utils.json_to_sheet(
        visaRecords.map(
          (item) => ({
            "Visa ID":
              item.reference,
            Customer:
              item.customer,
            Email:
              item.email,
            Phone:
              item.phone,
            Country:
              item.country,
            "Visa Type":
              item.visaType,
            Passport:
              item.passport,
            Status:
              item.status,
            Officer:
              item.officer,
            Date:
              formatDateTime(
                item.date
              ),
            Revenue:
              item.revenue,
            Cost:
              item.cost,
            Profit:
              item.profit,
            Paid:
              item.paid,
            Balance:
              item.balance,
          })
        )
      );

    XLSX.utils.book_append_sheet(
      workbook,
      visaSheet,
      "Visa Report"
    );

    const ticketSheet =
      XLSX.utils.json_to_sheet(
        ticketRecords.map(
          (item) => ({
            "Ticket Number":
              item.ticketNumber ||
              item.reference,

            Passenger:
              item.customer,

            Email:
              item.email,

            Phone:
              item.phone,

            Airline:
              item.airline,

            PNR:
              item.pnr,

            From:
              item.from,

            To:
              item.to,

            Baggage:
              item.baggage,

            Class:
              item.travelClass,

            Status:
              item.status,

            Date:
              formatDateTime(
                item.date
              ),

            Revenue:
              item.revenue,

            Cost:
              item.cost,

            Profit:
              item.profit,

            "Amount Paid":
              item.paid,

            "Balance Due":
              item.balance,

            "Payment Method":
              item.paymentMethod,
          })
        )
      );

    XLSX.utils.book_append_sheet(
      workbook,
      ticketSheet,
      "Ticket Report"
    );

    const invoiceSheet =
      XLSX.utils.json_to_sheet(
        invoiceRecords.map(
          (item) => ({
            "Invoice Number":
              item.reference,

            Customer:
              item.customer,

            Email:
              item.email,

            Phone:
              item.phone,

            Service:
              item.service,

            Status:
              item.status,

            Date:
              formatDateTime(
                item.date
              ),

            Revenue:
              item.revenue,

            Paid:
              item.paid,

            "Balance Due":
              item.balance,

            "Payment Method":
              item.paymentMethod,
          })
        )
      );

    XLSX.utils.book_append_sheet(
      workbook,
      invoiceSheet,
      "Invoice Report"
    );

    const excelBuffer =
      XLSX.write(
        workbook,
        {
          bookType: "xlsx",
          type: "array",
        }
      );

    const file =
      new Blob(
        [excelBuffer],
        {
          type:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }
      );

    saveAs(
      file,
      `TravelOS_Full_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`
    );
  };

  /* =======================================================
     EXPORT PDF
  ======================================================= */

  const exportPDF = () => {
    const doc =
      new jsPDF(
        "landscape",
        "mm",
        "a4"
      );

    const pageWidth =
      doc.internal.pageSize
        .getWidth();

    doc.setFillColor(
      37,
      99,
      235
    );

    doc.rect(
      0,
      0,
      pageWidth,
      28,
      "F"
    );

    doc.setTextColor(
      255,
      255,
      255
    );

    doc.setFontSize(20);

    doc.text(
      "TravelOS",
      14,
      12
    );

    doc.setFontSize(10);

    doc.text(
      "Professional Travel Management & Reporting System",
      14,
      20
    );

    doc.setTextColor(
      0,
      0,
      0
    );

    doc.setFontSize(17);

    doc.text(
      "Complete Business Report",
      14,
      40
    );

    doc.setFontSize(9);

    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      14,
      47
    );

    doc.text(
      `Total Records: ${totalRecords}`,
      14,
      54
    );

    doc.text(
      `Visa: ${visaCount}`,
      14,
      61
    );

    doc.text(
      `Tickets: ${ticketCount}`,
      14,
      68
    );

    doc.text(
      `Invoices: ${invoiceCount}`,
      14,
      75
    );

    doc.text(
      `Revenue: ${money(
        totalRevenue
      )}`,
      75,
      54
    );

    doc.text(
      `Cost: ${money(
        totalCost
      )}`,
      75,
      61
    );

    doc.text(
      `Profit: ${money(
        totalProfit
      )}`,
      75,
      68
    );

    doc.text(
      `Outstanding: ${money(
        totalOutstanding
      )}`,
      75,
      75
    );

    autoTable(doc, {
      startY: 84,

      head: [
        [
          "Type",
          "Reference",
          "Customer",
          "Service",
          "Status",
          "Date",
          "Airline",
          "PNR",
          "Route",
          "Revenue",
          "Paid",
          "Balance",
        ],
      ],

      body:
        sortedRecords.map(
          (item) => [
            item.type,

            item.reference,

            item.customer,

            item.service,

            item.status,

            formatDate(
              item.date
            ),

            item.airline ||
              "-",

            item.pnr ||
              "-",

            item.from &&
            item.to
              ? `${item.from} → ${item.to}`
              : "-",

            money(
              item.revenue
            ),

            money(
              item.paid
            ),

            money(
              item.balance
            ),
          ]
        ),

      styles: {
        fontSize: 7,
        cellPadding: 2,
      },

      headStyles: {
        fillColor: [
          37,
          99,
          235,
        ],
      },

      margin: {
        left: 10,
        right: 10,
      },
    });

    const pageCount =
      doc.getNumberOfPages();

    for (
      let page = 1;
      page <= pageCount;
      page++
    ) {
      doc.setPage(page);

      const pageHeight =
        doc.internal.pageSize
          .getHeight();

      doc.setFontSize(8);

      doc.setTextColor(
        100,
        100,
        100
      );

      doc.text(
        "Generated by TravelOS",
        10,
        pageHeight - 7
      );

      doc.text(
        `Page ${page} of ${pageCount}`,
        pageWidth - 35,
        pageHeight - 7
      );
    }

    doc.save(
      `TravelOS_Full_Report_${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="reports-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="reports-header">

        <div>
          <h2>
            📊 Reports
          </h2>

          <p>
            Complete TravelOS Business Analytics
          </p>
        </div>

        <div className="report-buttons">

          <button
            className="excel-btn"
            onClick={
              exportExcel
            }
          >
            📗 Export Excel
          </button>

          <button
            className="pdf-btn"
            onClick={
              exportPDF
            }
          >
            📄 Export PDF
          </button>

        </div>

      </div>

      {/* =================================================
          FILTERS
      ================================================= */}

      <div className="filter-box">

        <input
          type="text"
          placeholder="🔍 Search customer, ticket, PNR, invoice, visa..."
          value={search}
          onChange={(event) =>
            setSearch(
              event.target.value
            )
          }
          className="search-box"
        />

        <select
          value={period}
          onChange={(event) =>
            setPeriod(
              event.target.value
            )
          }
        >
          <option>
            Today
          </option>

          <option>
            This Week
          </option>

          <option>
            This Month
          </option>

          <option>
            Last Month
          </option>

          <option>
            This Year
          </option>

          <option>
            All
          </option>
        </select>

        <select
          value={country}
          onChange={(event) =>
            setCountry(
              event.target.value
            )
          }
        >
          {countries.map(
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

        <select
          value={serviceType}
          onChange={(event) =>
            setServiceType(
              event.target.value
            )
          }
        >
          {services.map(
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

        <select
          value={status}
          onChange={(event) =>
            setStatus(
              event.target.value
            )
          }
        >
          {statuses.map(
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

        <select
          value={paymentMethod}
          onChange={(event) =>
            setPaymentMethod(
              event.target.value
            )
          }
        >
          {paymentMethods.map(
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

        <select
          value={airline}
          onChange={(event) =>
            setAirline(
              event.target.value
            )
          }
        >
          {airlines.map(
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

        <select
          value={sortBy}
          onChange={(event) =>
            setSortBy(
              event.target.value
            )
          }
        >
          <option>
            Newest
          </option>

          <option>
            Oldest
          </option>

          <option>
            Revenue High
          </option>

          <option>
            Revenue Low
          </option>

          <option>
            Profit High
          </option>

          <option>
            Profit Low
          </option>
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(event) =>
            setFromDate(
              event.target.value
            )
          }
          className="date-input"
        />

        <input
          type="date"
          value={toDate}
          onChange={(event) =>
            setToDate(
              event.target.value
            )
          }
          className="date-input"
        />

      </div>

      {/* =================================================
          MAIN KPI CARDS
      ================================================= */}

      <div className="dashboard-grid">

        <div className="dashboard-card">
          <h3>
            {totalRecords}
          </h3>

          <span>
            Total Records
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {visaCount}
          </h3>

          <span>
            Visa Records
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {ticketCount}
          </h3>

          <span>
            Ticket Records
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {invoiceCount}
          </h3>

          <span>
            Invoice Records
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {money(
              totalRevenue
            )}
          </h3>

          <span>
            Total Revenue
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {money(
              totalCost
            )}
          </h3>

          <span>
            Total Cost
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {money(
              totalProfit
            )}
          </h3>

          <span>
            Total Profit
          </span>
        </div>

        <div className="dashboard-card">
          <h3>
            {money(
              totalOutstanding
            )}
          </h3>

          <span>
            Outstanding
          </span>
        </div>

      </div>

      {/* =================================================
          FINANCIAL SUMMARY
      ================================================= */}

      <div className="report-summary">

        <div className="summary-box">
          <strong>
            Total Revenue
          </strong>

          <h2>
            {money(
              totalRevenue
            )}
          </h2>
        </div>

        <div className="summary-box">
          <strong>
            Amount Received
          </strong>

          <h2>
            {money(
              totalPaid
            )}
          </h2>
        </div>

        <div className="summary-box">
          <strong>
            Total Profit
          </strong>

          <h2>
            {money(
              totalProfit
            )}
          </h2>
        </div>

        <div className="summary-box">
          <strong>
            Average Profit
          </strong>

          <h2>
            {money(
              averageProfit
            )}
          </h2>
        </div>

      </div>

      {/* =================================================
          SERVICE OVERVIEW
      ================================================= */}

      <div className="chart-box">

        <h3>
          Service Overview
        </h3>

        <ResponsiveContainer
          width="100%"
          height={350}
        >
          <PieChart>

            <Pie
              data={
                serviceChartData
              }
              dataKey="value"
              nameKey="name"
              outerRadius={120}
              label
            >
              {serviceChartData.map(
                (_, index) => (
                  <Cell
                    key={index}
                    fill={
                      COLORS[
                        index %
                          COLORS.length
                      ]
                    }
                  />
                )
              )}
            </Pie>

            <Tooltip />

            <Legend />

          </PieChart>
        </ResponsiveContainer>

      </div>

      {/* =================================================
          STATUS OVERVIEW
      ================================================= */}

      <div className="chart-box">

        <h3>
          Status Overview
        </h3>

        <ResponsiveContainer
          width="100%"
          height={350}
        >
          <PieChart>

            <Pie
              data={
                statusChartData
              }
              dataKey="value"
              nameKey="name"
              outerRadius={120}
              label
            >
              {statusChartData.map(
                (_, index) => (
                  <Cell
                    key={index}
                    fill={
                      COLORS[
                        index %
                          COLORS.length
                      ]
                    }
                  />
                )
              )}
            </Pie>

            <Tooltip />

            <Legend />

          </PieChart>
        </ResponsiveContainer>

      </div>

      {/* =================================================
          MONTHLY REVENUE
      ================================================= */}

      <div className="chart-box">

        <h3>
          Monthly Revenue & Profit
        </h3>

        <ResponsiveContainer
          width="100%"
          height={350}
        >
          <LineChart
            data={
              monthlyData
            }
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
            />

            <YAxis />

            <Tooltip />

            <Legend />

            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#2563EB"
              strokeWidth={3}
              name="Revenue"
            />

            <Line
              type="monotone"
              dataKey="profit"
              stroke="#22C55E"
              strokeWidth={3}
              name="Profit"
            />

          </LineChart>
        </ResponsiveContainer>

      </div>

      {/* =================================================
          COUNTRY REPORT
      ================================================= */}

      <div className="chart-box">

        <h3>
          Country Wise Applications
        </h3>

        <ResponsiveContainer
          width="100%"
          height={350}
        >
          <BarChart
            data={
              countryChart
            }
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="country"
            />

            <YAxis />

            <Tooltip />

            <Bar
              dataKey="count"
              fill="#2563EB"
              radius={[
                8,
                8,
                0,
                0,
              ]}
            />

          </BarChart>
        </ResponsiveContainer>

      </div>

      {/* =================================================
          AIRLINE REPORT
      ================================================= */}

      {ticketCount > 0 && (
        <div className="chart-box">

          <h3>
            Airline Wise Tickets
          </h3>

          <ResponsiveContainer
            width="100%"
            height={350}
          >
            <BarChart
              data={
                airlineChart
              }
            >

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="airline"
              />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="count"
                fill="#22C55E"
                radius={[
                  8,
                  8,
                  0,
                  0,
                ]}
              />

            </BarChart>
          </ResponsiveContainer>

        </div>
      )}

      {/* =================================================
          PAYMENT REPORT
      ================================================= */}

      <div className="chart-box">

        <h3>
          Payment Method Collection
        </h3>

        <ResponsiveContainer
          width="100%"
          height={350}
        >
          <BarChart
            data={
              paymentChartData
            }
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="name"
            />

            <YAxis />

            <Tooltip />

            <Bar
              dataKey="value"
              fill="#7C3AED"
              radius={[
                8,
                8,
                0,
                0,
              ]}
            />

          </BarChart>
        </ResponsiveContainer>

      </div>

      {/* =================================================
          TOP COUNTRIES
      ================================================= */}

      <div className="summary-box">

        <h3>
          🌍 Top Countries
        </h3>

        <table className="mini-table">

          <thead>
            <tr>
              <th>
                Country
              </th>

              <th>
                Cases
              </th>
            </tr>
          </thead>

          <tbody>

            {countryChart
              .slice(0, 5)
              .map(
                (item) => (
                  <tr
                    key={
                      item.country
                    }
                  >
                    <td>
                      {
                        item.country
                      }
                    </td>

                    <td>
                      {
                        item.count
                      }
                    </td>
                  </tr>
                )
              )}

          </tbody>

        </table>

      </div>

      {/* =================================================
          VISA REPORT
      ================================================= */}

      <div className="report-table">

        <h3>
          🛂 Visa Report
        </h3>

        <table className="customer-table">

          <thead>
            <tr>
              <th>
                Visa ID
              </th>

              <th>
                Customer
              </th>

              <th>
                Country
              </th>

              <th>
                Visa Type
              </th>

              <th>
                Passport
              </th>

              <th>
                Status
              </th>

              <th>
                Revenue
              </th>

              <th>
                Paid
              </th>

              <th>
                Balance
              </th>

              <th>
                Officer
              </th>
            </tr>
          </thead>

          <tbody>

            {sortedRecords
              .filter(
                (item) =>
                  item.type ===
                  "Visa"
              )
              .map(
                (item) => (
                  <tr
                    key={
                      item.id
                    }
                  >

                    <td>
                      {
                        item.reference
                      }
                    </td>

                    <td>
                      {
                        item.customer
                      }
                    </td>

                    <td>
                      {
                        item.country
                      }
                    </td>

                    <td>
                      {
                        item.visaType ||
                        "-"
                      }
                    </td>

                    <td>
                      {
                        item.passport ||
                        "-"
                      }
                    </td>

                    <td>
                      <span
                        className={`status-badge ${item.status
                          .toLowerCase()
                          .replace(
                            /\s+/g,
                            "-"
                          )}`}
                      >
                        {
                          item.status
                        }
                      </span>
                    </td>

                    <td>
                      {money(
                        item.revenue
                      )}
                    </td>

                    <td>
                      {money(
                        item.paid
                      )}
                    </td>

                    <td>
                      {money(
                        item.balance
                      )}
                    </td>

                    <td>
                      {
                        item.officer ||
                        "-"
                      }
                    </td>

                  </tr>
                )
              )}

            {sortedRecords.filter(
              (item) =>
                item.type ===
                "Visa"
            ).length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  style={{
                    textAlign:
                      "center",
                    padding:
                      "30px",
                  }}
                >
                  No Visa Records Found
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* =================================================
          TICKET REPORT
      ================================================= */}

      <div className="report-table">

        <h3>
          ✈️ Airline Ticket Report
        </h3>

        <table className="customer-table">

          <thead>
            <tr>

              <th>
                Ticket
              </th>

              <th>
                Passenger
              </th>

              <th>
                Airline
              </th>

              <th>
                PNR
              </th>

              <th>
                Route
              </th>

              <th>
                Baggage
              </th>

              <th>
                Class
              </th>

              <th>
                Status
              </th>

              <th>
                Revenue
              </th>

              <th>
                Paid
              </th>

              <th>
                Balance
              </th>

            </tr>
          </thead>

          <tbody>

            {sortedRecords
              .filter(
                (item) =>
                  item.type ===
                  "Ticket"
              )
              .map(
                (item) => (
                  <tr
                    key={
                      item.id
                    }
                  >

                    <td>
                      {
                        item.ticketNumber ||
                        item.reference
                      }
                    </td>

                    <td>
                      {
                        item.customer
                      }
                    </td>

                    <td>
                      {
                        item.airline ||
                        "-"
                      }
                    </td>

                    <td>
                      {
                        item.pnr ||
                        "-"
                      }
                    </td>

                    <td>
                      {item.from &&
                      item.to
                        ? `${item.from} → ${item.to}`
                        : "-"}
                    </td>

                    <td>
                      {
                        item.baggage ||
                        "-"
                      }
                    </td>

                    <td>
                      {
                        item.travelClass ||
                        "-"
                      }
                    </td>

                    <td>
                      <span
                        className={`status-badge ${item.status
                          .toLowerCase()
                          .replace(
                            /\s+/g,
                            "-"
                          )}`}
                      >
                        {
                          item.status
                        }
                      </span>
                    </td>

                    <td>
                      {money(
                        item.revenue
                      )}
                    </td>

                    <td>
                      {money(
                        item.paid
                      )}
                    </td>

                    <td>
                      {money(
                        item.balance
                      )}
                    </td>

                  </tr>
                )
              )}

            {sortedRecords.filter(
              (item) =>
                item.type ===
                "Ticket"
            ).length === 0 && (
              <tr>
                <td
                  colSpan={11}
                  style={{
                    textAlign:
                      "center",
                    padding:
                      "30px",
                  }}
                >
                  No Ticket Records Found
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* =================================================
          INVOICE REPORT
      ================================================= */}

      <div className="report-table">

        <h3>
          🧾 Invoice Report
        </h3>

        <table className="customer-table">

          <thead>
            <tr>

              <th>
                Invoice
              </th>

              <th>
                Customer
              </th>

              <th>
                Service
              </th>

              <th>
                Date
              </th>

              <th>
                Status
              </th>

              <th>
                Payment
              </th>

              <th>
                Revenue
              </th>

              <th>
                Paid
              </th>

              <th>
                Balance
              </th>

            </tr>
          </thead>

          <tbody>

            {sortedRecords
              .filter(
                (item) =>
                  item.type ===
                  "Invoice"
              )
              .map(
                (item) => (
                  <tr
                    key={
                      item.id
                    }
                  >

                    <td>
                      {
                        item.reference
                      }
                    </td>

                    <td>
                      {
                        item.customer
                      }
                    </td>

                    <td>
                      {
                        item.service
                      }
                    </td>

                    <td>
                      {formatDateTime(
                        item.date
                      )}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${item.status
                          .toLowerCase()
                          .replace(
                            /\s+/g,
                            "-"
                          )}`}
                      >
                        {
                          item.status
                        }
                      </span>
                    </td>

                    <td>
                      {
                        item.paymentMethod ||
                        "-"
                      }
                    </td>

                    <td>
                      {money(
                        item.revenue
                      )}
                    </td>

                    <td>
                      {money(
                        item.paid
                      )}
                    </td>

                    <td>
                      {money(
                        item.balance
                      )}
                    </td>

                  </tr>
                )
              )}

            {sortedRecords.filter(
              (item) =>
                item.type ===
                "Invoice"
            ).length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  style={{
                    textAlign:
                      "center",
                    padding:
                      "30px",
                  }}
                >
                  No Invoice Records Found
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* =================================================
          OVERALL REPORT
      ================================================= */}

      <div className="results-count">

        Showing{" "}

        <strong>
          {
            sortedRecords.length
          }
        </strong>{" "}

        records

      </div>

      <div className="report-table">

        <h3>
          📋 Complete TravelOS Report
        </h3>

        <table className="customer-table">

          <thead>
            <tr>

              <th>
                Type
              </th>

              <th>
                Reference
              </th>

              <th>
                Customer
              </th>

              <th>
                Service
              </th>

              <th>
                Status
              </th>

              <th>
                Date
              </th>

              <th>
                Revenue
              </th>

              <th>
                Cost
              </th>

              <th>
                Profit
              </th>

              <th>
                Paid
              </th>

              <th>
                Balance
              </th>

            </tr>
          </thead>

          <tbody>

            {sortedRecords.map(
              (item) => (
                <tr
                  key={
                    `overall-${item.id}`
                  }
                >

                  <td>
                    <strong>
                      {
                        item.type
                      }
                    </strong>
                  </td>

                  <td>
                    {
                      item.reference
                    }
                  </td>

                  <td>
                    {
                      item.customer
                    }
                  </td>

                  <td>
                    {
                      item.service
                    }
                  </td>

                  <td>
                    <span
                      className={`status-badge ${item.status
                        .toLowerCase()
                        .replace(
                          /\s+/g,
                          "-"
                        )}`}
                    >
                      {
                        item.status
                      }
                    </span>
                  </td>

                  <td>
                    {formatDate(
                      item.date
                    )}
                  </td>

                  <td>
                    {money(
                      item.revenue
                    )}
                  </td>

                  <td>
                    {money(
                      item.cost
                    )}
                  </td>

                  <td>
                    {money(
                      item.profit
                    )}
                  </td>

                  <td>
                    {money(
                      item.paid
                    )}
                  </td>

                  <td>
                    {money(
                      item.balance
                    )}
                  </td>

                </tr>
              )
            )}

            {sortedRecords.length ===
              0 && (
              <tr>
                <td
                  colSpan={11}
                  style={{
                    textAlign:
                      "center",
                    padding:
                      "40px",
                  }}
                >
                  No Records Found
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}