import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import { supabase } from "../lib/supabase";
import "./Tickets.css";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  Download,
} from "lucide-react";

type Passenger = {
  id: number;
  fullName: string;
  passportNo: string;
  nationality: string;
  dob: string;
  gender: string;
};

type RefundStatus =
  | "No Refund"
  | "Refund Requested"
  | "Refunded";

interface Ticket {
  id: number;

  ticketNo: string;

  passenger: string;

  passengers: Passenger[];

  mobileNo: string;

  email: string;

  passportNo: string;

  pnr: string;

  airline: string;

  bookingDate: string;

  travelDate: string;

  tripType: string;

  travelClass: string;

  ticketType: string;

  from: string;

  to: string;

  buying: number;

  selling: number;

  profit: number;

  status: string;

  paymentStatus: string;

  customerId: string;

  invoiceNo: string;

  receiptNo: string;

  remarks: string;

  paymentMethod: string;

  createdAt: string;

  updatedAt: string;

  refundStatus: RefundStatus;

  refundAmount: number;

  refundDate: string;

  refundReason: string;
}

export default function Tickets() {
  // =====================================================
  // BASIC STATES
  // =====================================================

  const [profit, setProfit] = useState(0);

  const [tickets, setTickets] = useState<Ticket[]>([]);

  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  const [airlineFilter, setAirlineFilter] = useState("All");

  const [airline, setAirline] = useState("");

  const [airlines, setAirlines] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("travelos_airlines");

      return saved
        ? JSON.parse(saved)
        : [
            "Emirates",
            "PIA",
            "Qatar Airways",
            "FlyDubai",
            "Turkish Airlines",
            "Etihad Airways",
          ];
    } catch {
      return [
        "Emirates",
        "PIA",
        "Qatar Airways",
        "FlyDubai",
        "Turkish Airlines",
        "Etihad Airways",
      ];
    }
  });

  const [fromDate, setFromDate] = useState("");

  const [toDate, setToDate] = useState("");

  const [sortBy, setSortBy] = useState("Newest");

  // =====================================================
  // FORM STATES
  // =====================================================

  const [bookingDate, setBookingDate] = useState("");

  const [travelDate, setTravelDate] = useState("");

  const [tripType, setTripType] = useState("One Way");

  const [ticketType, setTicketType] = useState("International");

  const [travelClass, setTravelClass] = useState("Economy");

  const [paymentStatus, setPaymentStatus] = useState("Paid");

  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const [remarks, setRemarks] = useState("");

  const [refundStatus, setRefundStatus] =
    useState<RefundStatus>("No Refund");

  const [refundAmount, setRefundAmount] = useState("");

  const [refundDate, setRefundDate] = useState("");

  const [refundReason, setRefundReason] = useState("");

  const [status, setStatus] = useState("Booked");

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [showTicketView, setShowTicketView] =
    useState(false);

  const [selectedTicket, setSelectedTicket] =
    useState<Ticket | null>(null);

  // =====================================================
  // CUSTOMER / PASSENGER STATES
  // =====================================================

  const [buyingPrice, setBuyingPrice] = useState("");

  const [sellingPrice, setSellingPrice] = useState("");

  const [passengerName, setPassengerName] = useState("");

  const [mobileNo, setMobileNo] = useState("");

  const [email, setEmail] = useState("");

  const [passportNo, setPassportNo] = useState("");

  const [nationality, setNationality] = useState("");

  const [dob, setDob] = useState("");

  const [passportExpiry, setPassportExpiry] =
    useState("");

  const [gender, setGender] = useState("Male");

  const [customerId, setCustomerId] = useState("");

  const [customers, setCustomers] =
    useState<any[]>([]);

  const [ticketNo, setTicketNo] = useState("");

  const [pnr, setPnr] = useState("");

  const [fromCity, setFromCity] = useState("");

  const [toCity, setToCity] = useState("");

  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {
    loadTickets();
    loadCustomers();

    const handleCustomerStorageChange = () => {
      loadCustomers();
    };

    window.addEventListener(
      "storage",
      handleCustomerStorageChange
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleCustomerStorageChange
      );
    };
  }, []);

  // =====================================================
  // LOAD CUSTOMERS
  // =====================================================

  const loadCustomers = () => {
    try {
      const savedCustomers =
        localStorage.getItem("travelos_customers");

      if (!savedCustomers) {
        setCustomers([]);
        return;
      }

      const parsedCustomers =
        JSON.parse(savedCustomers);

      if (Array.isArray(parsedCustomers)) {
        setCustomers(parsedCustomers);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error(
        "Customer loading error:",
        error
      );

      setCustomers([]);
    }
  };

  // =====================================================
  // LOAD TICKETS
  // =====================================================

  const loadTickets = async () => {
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .order("id", {
        ascending: false,
      });

    if (error) {
      console.error(
        "Ticket loading error:",
        error
      );
      return;
    }

    const formattedTickets: Ticket[] =
      (data ?? []).map((item: any) => ({
        id: item.id,

        ticketNo: item.ticket_no ?? "",

        passenger:
          item.passenger_name ?? "",

        passengers:
          Array.isArray(item.passengers)
            ? item.passengers
            : [],

        mobileNo:
          item.mobile_no ?? "",

        email:
          item.email ?? "",

        passportNo:
          item.passport_no ?? "",

        customerId:
          item.customer_id ?? "",

        invoiceNo:
          item.invoice_no ?? "",

        receiptNo:
          item.receipt_no ?? "",

        paymentMethod:
          item.payment_method ?? "Cash",

        remarks:
          item.remarks ?? "",

        pnr:
          item.pnr ?? "",

        airline:
          item.airline ?? "",

        bookingDate:
          item.booking_date ?? "",

        travelDate:
          item.travel_date ?? "",

        tripType:
          item.trip_type ?? "One Way",

        travelClass:
          item.travel_class ?? "Economy",

        ticketType:
          item.ticket_type ?? "International",

        from:
          item.from_city ?? "",

        to:
          item.to_city ?? "",

        buying:
          Number(item.buying_price ?? 0),

        selling:
          Number(item.selling_price ?? 0),

        profit:
          Number(item.profit ?? 0),

        status:
          item.status ?? "Booked",

        paymentStatus:
          item.payment_status ?? "Pending",

        refundStatus:
          (item.refund_status ??
            "No Refund") as RefundStatus,

        refundAmount:
          Number(item.refund_amount ?? 0),

        refundDate:
          item.refund_date ?? "",

        refundReason:
          item.refund_reason ?? "",

        createdAt:
          item.created_at ?? "",

        updatedAt:
          item.updated_at ?? "",
      }));

    setTickets(formattedTickets);
  };

  // =====================================================
  // CUSTOMER SELECT
  // =====================================================

  const handleCustomerSelect = (
    selectedId: string
  ) => {
    setCustomerId(selectedId);

    if (!selectedId) {
      setPassengerName("");
      setMobileNo("");
      setEmail("");
      setPassportNo("");
      setNationality("");
      setDob("");
      setPassportExpiry("");
      setGender("Male");

      return;
    }

    const customer = customers.find(
      (item: any) =>
        String(item.id) ===
        String(selectedId)
    );

    if (!customer) {
      return;
    }

    setPassengerName(
      customer.fullName ?? ""
    );

    setMobileNo(
      customer.phone ?? ""
    );

    setEmail(
      customer.email ?? ""
    );

    setPassportNo(
      customer.passportNumber ?? ""
    );

    setNationality(
      customer.country ?? ""
    );

    setPassportExpiry(
      customer.passportExpiryDate ?? ""
    );

    setDob(
      customer.dob ??
        customer.dateOfBirth ??
        ""
    );

    setGender(
      customer.gender ?? "Male"
    );
  };

  // =====================================================
  // GENERATE TICKET NUMBER
  // =====================================================

  const generateTicketNo = () => {
    if (tickets.length === 0) {
      return "TK-000001";
    }

    const maxNumber = Math.max(
      ...tickets.map((ticket) => {
        const num = Number(
          String(ticket.ticketNo ?? "")
            .replace(/\D/g, "")
        );

        return Number.isNaN(num) ? 0 : num;
      })
    );

    return `TK-${String(
      maxNumber + 1
    ).padStart(6, "0")}`;
  };

  // =====================================================
  // GENERATE INVOICE NUMBER
  // =====================================================

  const generateInvoiceNo = () => {
    if (tickets.length === 0) {
      return "INV-000001";
    }

    const maxNumber = Math.max(
      ...tickets.map((ticket) => {
        const number = Number(
          String(ticket.invoiceNo ?? "")
            .replace(/\D/g, "")
        );

        return Number.isNaN(number)
          ? 0
          : number;
      })
    );

    return `INV-${String(
      maxNumber + 1
    ).padStart(6, "0")}`;
  };

  // =====================================================
  // GENERATE RECEIPT NUMBER
  // =====================================================

  const generateReceiptNo = () => {
    if (tickets.length === 0) {
      return "REC-000001";
    }

    const maxNumber = Math.max(
      ...tickets.map((ticket) => {
        const number = Number(
          String(ticket.receiptNo ?? "")
            .replace(/\D/g, "")
        );

        return Number.isNaN(number)
          ? 0
          : number;
      })
    );

    return `REC-${String(
      maxNumber + 1
    ).padStart(6, "0")}`;
  };

  // =====================================================
  // SAVE TICKET
  // =====================================================

  const handleSaveTicket = async () => {
    // ---------------------------------------------------
    // REQUIRED FIELDS
    // ---------------------------------------------------

    const requiredFields = [
      {
        value: passengerName,
        message:
          "Passenger Name is required.",
      },

      {
        value: customerId,
        message:
          "Customer is required.",
      },

      {
        value: pnr,
        message:
          "PNR is required.",
      },

      {
        value: airline,
        message:
          "Airline is required.",
      },

      {
        value: fromCity,
        message:
          "Departure City is required.",
      },

      {
        value: toCity,
        message:
          "Destination City is required.",
      },

      {
        value: bookingDate,
        message:
          "Booking Date is required.",
      },

      {
        value: travelDate,
        message:
          "Travel Date is required.",
      },

      {
        value: buyingPrice,
        message:
          "Buying Price is required.",
      },

      {
        value: sellingPrice,
        message:
          "Selling Price is required.",
      },
    ];

    for (const field of requiredFields) {
      if (
        !String(field.value ?? "").trim()
      ) {
        alert(field.message);
        return;
      }
    }

    // ---------------------------------------------------
    // DUPLICATE TICKET NUMBER
    // ---------------------------------------------------

    const finalTicketNo =
      ticketNo.trim() === ""
        ? generateTicketNo()
        : ticketNo.trim();

    const duplicateTicket =
      tickets.find(
        (ticket) =>
          ticket.ticketNo
            .trim()
            .toLowerCase() ===
            finalTicketNo
              .trim()
              .toLowerCase() &&
          ticket.id !== editingId
      );

    if (duplicateTicket) {
      alert(
        "Ticket Number already exists."
      );
      return;
    }

    // ---------------------------------------------------
    // DUPLICATE PNR
    // ---------------------------------------------------

    const duplicatePNR =
      tickets.find(
        (ticket) =>
          ticket.pnr
            .trim()
            .toLowerCase() ===
            pnr
              .trim()
              .toLowerCase() &&
          ticket.id !== editingId
      );

    if (duplicatePNR) {
      alert("PNR already exists.");
      return;
    }

    // ---------------------------------------------------
    // MOBILE VALIDATION
    // ---------------------------------------------------

    if (
      mobileNo.trim() &&
      mobileNo.trim().length < 6
    ) {
      alert(
        "Please enter a valid Mobile Number."
      );
      return;
    }

    // ---------------------------------------------------
    // EMAIL VALIDATION
    // ---------------------------------------------------

    if (
      email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
      )
    ) {
      alert(
        "Invalid Email Address."
      );
      return;
    }

    // ---------------------------------------------------
    // PRICE / PROFIT
    // ---------------------------------------------------

    const buying =
      Number(buyingPrice || 0);

    const selling =
      Number(sellingPrice || 0);

    const refund =
      Number(refundAmount || 0);

    const calculatedProfit =
      selling - buying - refund;

    // ---------------------------------------------------
    // UPDATE EXISTING TICKET
    // ---------------------------------------------------

    if (editingId !== null) {
      const { error } = await supabase
        .from("tickets")
        .update({
          passenger_name:
            passengerName.trim(),

          ticket_no:
            finalTicketNo,

          pnr:
            pnr.trim(),

          airline:
            airline.trim(),

          customer_id:
            customerId || null,

          booking_date:
            bookingDate,

          travel_date:
            travelDate,

          trip_type:
            tripType,

          travel_class:
            travelClass,

          ticket_type:
            ticketType,

          from_city:
            fromCity.trim(),

          to_city:
            toCity.trim(),

          buying_price:
            buying,

          selling_price:
            selling,

          profit:
            calculatedProfit,

          status:
            status,

          payment_status:
            paymentStatus,

          payment_method:
            paymentMethod,

          mobile_no:
            mobileNo.trim(),

          email:
            email.trim(),

          passport_no:
            passportNo.trim(),

          remarks:
            remarks.trim(),

          refund_status:
            refundStatus,

          refund_amount:
            refund,

          refund_date:
            refundDate || null,

          refund_reason:
            refundReason.trim(),

          updated_at:
            new Date().toISOString(),
        })
        .eq("id", editingId);

      if (error) {
        console.error(
          "Ticket update error:",
          error
        );

        alert(error.message);
        return;
      }

      // -------------------------------------------------
      // UPDATE LOCAL STATE
      // -------------------------------------------------

      const updatedTickets =
        tickets.map((ticket) =>
          ticket.id === editingId
            ? {
                ...ticket,

                customerId:
                  customerId || "",

                ticketNo:
                  finalTicketNo,

                passenger:
                  passengerName.trim(),

                passengers: [
                  {
                    id: 1,

                    fullName:
                      passengerName.trim(),

                    passportNo:
                      passportNo.trim(),

                    nationality:
                      nationality,

                    dob:
                      dob,

                    gender:
                      gender,
                  },
                ],

                mobileNo:
                  mobileNo.trim(),

                email:
                  email.trim(),

                passportNo:
                  passportNo.trim(),

                pnr:
                  pnr.trim(),

                airline:
                  airline.trim(),

                bookingDate,

                travelDate,

                tripType,

                travelClass,

                ticketType,

                from:
                  fromCity.trim(),

                to:
                  toCity.trim(),

                buying,

                selling,

                profit:
                  calculatedProfit,

                status,

                paymentStatus,

                paymentMethod,

                remarks:
                  remarks.trim(),

                refundStatus,

                refundAmount:
                  refund,

                refundDate,

                refundReason:
                  refundReason.trim(),

                updatedAt:
                  new Date().toISOString(),
              }
            : ticket
        );

      setTickets(updatedTickets);

      localStorage.setItem(
        "tickets",
        JSON.stringify(
          updatedTickets
        )
      );

      // -------------------------------------------------
      // SAVE AIRLINE
      // -------------------------------------------------

      const airlineName =
        airline.trim();

      if (
        airlineName &&
        !airlines.some(
          (existingAirline) =>
            existingAirline
              .toLowerCase() ===
            airlineName.toLowerCase()
        )
      ) {
        const updatedAirlines = [
          ...airlines,
          airlineName,
        ];

        setAirlines(
          updatedAirlines
        );

        localStorage.setItem(
          "travelos_airlines",
          JSON.stringify(
            updatedAirlines
          )
        );
      }

      setEditingId(null);

      setShowForm(false);

      alert(
        "Ticket Updated Successfully"
      );

      return;
    }

    // ===================================================
    // NEW TICKET
    // ===================================================

    const generatedInvoiceNo =
      generateInvoiceNo();

    const generatedReceiptNo =
      generateReceiptNo();

    // ---------------------------------------------------
    // INSERT INTO SUPABASE
    // ---------------------------------------------------

    const { data: insertedData, error } =
      await supabase
        .from("tickets")
        .insert([
          {
            passenger_name:
              passengerName.trim(),

            ticket_no:
              finalTicketNo,

            pnr:
              pnr.trim(),

            airline:
              airline.trim(),

            booking_date:
              bookingDate,

            travel_date:
              travelDate,

            trip_type:
              tripType,

            travel_class:
              travelClass,

            ticket_type:
              ticketType,

            from_city:
              fromCity.trim(),

            to_city:
              toCity.trim(),

            buying_price:
              buying,

            selling_price:
              selling,

            profit:
              calculatedProfit,

            status:
              status,

            payment_status:
              paymentStatus,

            payment_method:
              paymentMethod,

            mobile_no:
              mobileNo.trim(),

            email:
              email.trim(),

            passport_no:
              passportNo.trim(),

            customer_id:
              customerId || null,

            invoice_no:
              generatedInvoiceNo,

            receipt_no:
              generatedReceiptNo,

            remarks:
              remarks.trim(),

            refund_status:
              refundStatus,

            refund_amount:
              refund,

            refund_date:
              refundDate || null,

            refund_reason:
              refundReason.trim(),
          },
        ])
        .select()
        .single();

    if (error) {
      console.error(
        "Ticket insert error:",
        error
      );

      alert(error.message);
      return;
    }

    // ---------------------------------------------------
    // SAVE AIRLINE
    // ---------------------------------------------------

    const airlineName =
      airline.trim();

    if (
      airlineName &&
      !airlines.some(
        (existingAirline) =>
          existingAirline
            .toLowerCase() ===
          airlineName.toLowerCase()
      )
    ) {
      const updatedAirlines = [
        ...airlines,
        airlineName,
      ];

      setAirlines(
        updatedAirlines
      );

      localStorage.setItem(
        "travelos_airlines",
        JSON.stringify(
          updatedAirlines
        )
      );
    }

    // ---------------------------------------------------
    // CREATE LOCAL TICKET
    // ---------------------------------------------------

    const newTicket: Ticket = {
      id:
        insertedData?.id ??
        Date.now(),

      ticketNo:
        finalTicketNo,

      passenger:
        passengerName.trim(),

      passengers: [
        {
          id: 1,

          fullName:
            passengerName.trim(),

          passportNo:
            passportNo.trim(),

          nationality:
            nationality,

          dob:
            dob,

          gender:
            gender,
        },
      ],

      mobileNo:
        mobileNo.trim(),

      email:
        email.trim(),

      passportNo:
        passportNo.trim(),

      pnr:
        pnr.trim(),

      airline:
        airline.trim(),

      bookingDate,

      travelDate,

      tripType,

      travelClass,

      ticketType,

      from:
        fromCity.trim(),

      to:
        toCity.trim(),

      buying,

      selling,

      profit:
        calculatedProfit,

      status,

      paymentStatus,

      customerId:
        customerId,

      invoiceNo:
        generatedInvoiceNo,

      receiptNo:
        generatedReceiptNo,

      paymentMethod,

      remarks:
        remarks.trim(),

      refundStatus,

      refundAmount:
        refund,

      refundDate,

      refundReason:
        refundReason.trim(),

      createdAt:
        insertedData?.created_at ??
        new Date().toISOString(),

      updatedAt:
        insertedData?.updated_at ??
        new Date().toISOString(),
    };

    // ---------------------------------------------------
    // UPDATE LOCAL STATE
    // ---------------------------------------------------

    const updatedTickets = [
      newTicket,
      ...tickets,
    ];

    setTickets(
      updatedTickets
    );

    localStorage.setItem(
      "tickets",
      JSON.stringify(
        updatedTickets
      )
    );

    // ---------------------------------------------------
    // RESET FORM
    // ---------------------------------------------------

    setCustomerId("");

    setPassengerName("");

    setMobileNo("");

    setEmail("");

    setPassportNo("");

    setNationality("");

    setDob("");

    setPassportExpiry("");

    setGender("Male");

    setPaymentMethod("Cash");

    setTicketNo("");

    setPnr("");

    setAirline("");

    setBookingDate("");

    setTravelDate("");

    setTripType("One Way");

    setTravelClass("Economy");

    setTicketType(
      "International"
    );

    setStatus("Booked");

    setPaymentStatus("Paid");

    setRemarks("");

    setRefundStatus(
      "No Refund"
    );

    setRefundAmount("");

    setRefundDate("");

    setRefundReason("");

    setFromCity("");

    setToCity("");

    setBuyingPrice("");

    setSellingPrice("");

    setProfit(0);

    setEditingId(null);

    setShowForm(false);

    alert(
      "Ticket Saved Successfully"
    );
  };

  // =====================================================
  // EXPORT PDF
  // =====================================================

  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const printDate =
      new Date().toLocaleString();

    const sortedTickets = [
      ...tickets,
    ].sort(
      (a, b) =>
        new Date(
          b.createdAt
        ).getTime() -
        new Date(
          a.createdAt
        ).getTime()
    );

    const pageWidth =
      doc.internal.pageSize.getWidth();

    // ---------------------------------------------------
    // HEADER
    // ---------------------------------------------------

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.setFontSize(24);

    doc.setTextColor(
      33,
      37,
      41
    );

    doc.text(
      "AMYRA TRAVELS",
      14,
      18
    );

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.setFontSize(11);

    doc.setTextColor(
      110,
      110,
      110
    );

    doc.text(
      "Professional Airline Ticket Report",
      14,
      26
    );

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.setFontSize(10);

    doc.setTextColor(
      60,
      60,
      60
    );

    doc.text(
      `Generated : ${printDate}`,
      pageWidth - 14,
      18,
      {
        align: "right",
      }
    );

    doc.text(
      `Total Tickets : ${sortedTickets.length}`,
      pageWidth - 14,
      26,
      {
        align: "right",
      }
    );

    doc.setDrawColor(
      47,
      95,
      215
    );

    doc.setLineWidth(0.8);

    doc.line(
      14,
      32,
      pageWidth - 14,
      32
    );

    // ---------------------------------------------------
    // TABLE
    // ---------------------------------------------------

    autoTable(doc, {
      startY: 36,

      theme: "grid",

      styles: {
        fontSize: 8,
        cellPadding: 2,
        valign: "middle",
        halign: "center",
        overflow: "linebreak",
      },

      headStyles: {
        fillColor: [
          47,
          95,
          215,
        ],
        textColor: 255,
        fontStyle: "bold",
        halign: "center",
      },

      alternateRowStyles: {
        fillColor: [
          248,
          248,
          248,
        ],
      },

      margin: {
        left: 5,
        right: 5,
      },

      tableWidth: "auto",

      columnStyles: {
        0: {
          cellWidth: 18,
        },

        1: {
          cellWidth: 28,
        },

        2: {
          cellWidth: 18,
        },

        3: {
          cellWidth: 24,
        },

        4: {
          cellWidth: 36,
        },

        5: {
          cellWidth: 20,
        },

        6: {
          cellWidth: 22,
        },

        7: {
          cellWidth: 22,
        },

        8: {
          cellWidth: 20,
        },

        9: {
          cellWidth: 18,
        },

        10: {
          cellWidth: 20,
        },

        11: {
          cellWidth: 21,
        },

        12: {
          cellWidth: 21,
        },
      },

      head: [
        [
          "Ticket",
          "Passenger",
          "PNR",
          "Airline",
          "Route",
          "Travel",
          "Buying",
          "Selling",
          "Profit",
          "Status",
          "Payment",
          "Invoice",
          "Receipt",
        ],
      ],

      body: sortedTickets.map(
        (ticket) => [
          ticket.ticketNo,

          ticket.passenger,

          ticket.pnr,

          ticket.airline,

          `${ticket.from.trim()}-${ticket.to.trim()}`,

          ticket.travelDate,

          `PKR ${ticket.buying.toLocaleString()}`,

          `PKR ${ticket.selling.toLocaleString()}`,

          `PKR ${ticket.profit.toLocaleString()}`,

          ticket.status,

          ticket.paymentStatus,

          ticket.invoiceNo,

          ticket.receiptNo,
        ]
      ),
    });

    const finalY =
      ((doc as any).lastAutoTable
        ?.finalY ?? 36) + 10;

    // ---------------------------------------------------
    // SUMMARY
    // ---------------------------------------------------

    doc.setDrawColor(
      30,
      64,
      175
    );

    doc.setFillColor(
      245,
      247,
      250
    );

    doc.roundedRect(
      12,
      finalY,
      85,
      32,
      3,
      3,
      "FD"
    );

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.setFontSize(12);

    doc.setTextColor(
      30,
      64,
      175
    );

    doc.text(
      "Financial Summary",
      16,
      finalY + 7
    );

    doc.setFont(
      "helvetica",
      "normal"
    );

    doc.setFontSize(10);

    doc.setTextColor(
      30
    );

    const totalRevenue =
      sortedTickets.reduce(
        (sum, ticket) =>
          sum + ticket.selling,
        0
      );

    const totalBuying =
      sortedTickets.reduce(
        (sum, ticket) =>
          sum + ticket.buying,
        0
      );

    const totalProfit =
      sortedTickets.reduce(
        (sum, ticket) =>
          sum + ticket.profit,
        0
      );

    doc.text(
      `Revenue : PKR ${totalRevenue.toLocaleString()}`,
      16,
      finalY + 15
    );

    doc.text(
      `Buying : PKR ${totalBuying.toLocaleString()}`,
      16,
      finalY + 22
    );

    doc.text(
      `Profit : PKR ${totalProfit.toLocaleString()}`,
      16,
      finalY + 29
    );

    doc.save(
      "Tickets_Report.pdf"
    );
  };

  // =====================================================
  // EXPORT CSV
  // =====================================================

  const handleExportCSV = () => {
    const headers = [
      "Ticket No",
      "Passenger",
      "Mobile",
      "Email",
      "Passport",
      "PNR",
      "Airline",
      "Booking Date",
      "Travel Date",
      "From",
      "To",
      "Buying",
      "Selling",
      "Profit",
      "Status",
      "Payment Status",
      "Payment Method",
      "Customer ID",
      "Invoice No",
      "Receipt No",
      "Remarks",
    ];

    const rows =
      tickets.map((ticket) => [
        ticket.ticketNo,
        ticket.passenger,
        ticket.mobileNo,
        ticket.email,
        ticket.passportNo,
        ticket.pnr,
        ticket.airline,
        ticket.bookingDate,
        ticket.travelDate,
        ticket.from,
        ticket.to,
        ticket.buying,
        ticket.selling,
        ticket.profit,
        ticket.status,
        ticket.paymentStatus,
        ticket.paymentMethod,
        ticket.customerId,
        ticket.invoiceNo,
        ticket.receiptNo,
        ticket.remarks,
      ]);

    const escapeCSV = (
      value: unknown
    ) => {
      const text =
        String(value ?? "");

      return `"${text.replace(
        /"/g,
        '""'
      )}"`;
    };

    const csv =
      [headers, ...rows]
        .map((row) =>
          row
            .map(escapeCSV)
            .join(",")
        )
        .join("\n");

    const blob = new Blob(
      [csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "Tickets_Report.csv";

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    URL.revokeObjectURL(url);
  };

  // =====================================================
  // EDIT TICKET
  // =====================================================

  const handleEditTicket = (
    ticket: Ticket
  ) => {
    setEditingId(ticket.id);

    setCustomerId(
      ticket.customerId ?? ""
    );

    setPassengerName(
      ticket.passenger ?? ""
    );

    setMobileNo(
      ticket.mobileNo ?? ""
    );

    setEmail(
      ticket.email ?? ""
    );

    setPassportNo(
      ticket.passportNo ?? ""
    );

    setTicketNo(
      ticket.ticketNo ?? ""
    );

    setPnr(
      ticket.pnr ?? ""
    );

    setAirline(
      ticket.airline ?? ""
    );

    setBookingDate(
      ticket.bookingDate ?? ""
    );

    setTravelDate(
      ticket.travelDate ?? ""
    );

    setTripType(
      ticket.tripType ?? "One Way"
    );

    setTravelClass(
      ticket.travelClass ?? "Economy"
    );

    setTicketType(
      ticket.ticketType ??
        "International"
    );

    setFromCity(
      ticket.from ?? ""
    );

    setToCity(
      ticket.to ?? ""
    );

    setBuyingPrice(
      String(
        ticket.buying ?? ""
      )
    );

    setSellingPrice(
      String(
        ticket.selling ?? ""
      )
    );

    setProfit(
      ticket.profit ?? 0
    );

    setStatus(
      ticket.status ?? "Booked"
    );

    setPaymentStatus(
      ticket.paymentStatus ??
        "Paid"
    );

    setPaymentMethod(
      ticket.paymentMethod ??
        "Cash"
    );

    setRemarks(
      ticket.remarks ?? ""
    );

    setRefundStatus(
      ticket.refundStatus ??
        "No Refund"
    );

    setRefundAmount(
      String(
        ticket.refundAmount ?? ""
      )
    );

    setRefundDate(
      ticket.refundDate ?? ""
    );

    setRefundReason(
      ticket.refundReason ?? ""
    );

    const passenger =
      ticket.passengers?.[0];

    setNationality(
      passenger?.nationality ??
        ""
    );

    setDob(
      passenger?.dob ?? ""
    );

    setGender(
      passenger?.gender ??
        "Male"
    );

    setShowForm(true);
  };

  // =====================================================
  // GENERATE QR CODE
  // =====================================================

  const generateQRCode = async (
    ticket: Ticket
  ) => {
    const qrData = `
AMYRA TRAVELS

Customer ID: ${ticket.customerId}
Invoice No: ${ticket.invoiceNo}
Receipt No: ${ticket.receiptNo}

Ticket No: ${ticket.ticketNo}
Passenger: ${ticket.passenger}
PNR: ${ticket.pnr}
Airline: ${ticket.airline}

Route: ${ticket.from} → ${ticket.to}
Travel Date: ${ticket.travelDate}

Status: ${ticket.status}
Payment: ${ticket.paymentStatus}
`;

    return await QRCode.toDataURL(
      qrData
    );
  };

  // =====================================================
  // GENERATE BARCODE
  // =====================================================

  const generateBarcode = (
    ticketNumber: string
  ) => {
    const canvas =
      document.createElement(
        "canvas"
      );

    JsBarcode(
      canvas,
      ticketNumber,
      {
        format: "CODE128",
        displayValue: true,
        fontSize: 16,
        width: 2,
        height: 50,
        margin: 0,
      }
    );

    return canvas.toDataURL(
      "image/png"
    );
  };

  // =====================================================
  // PRINT TICKET
  // =====================================================

  const handlePrintTicket =
    async (
      ticket: Ticket
    ) => {
      const qrImage =
        await generateQRCode(
          ticket
        );

      const barcodeImage =
        generateBarcode(
          ticket.ticketNo
        );

      const receiptWindow =
        window.open(
          "",
          "_blank"
        );

      if (!receiptWindow) {
        alert(
          "Please allow pop-ups in your browser to print the ticket."
        );
        return;
      }

      const printDate =
        new Date().toLocaleString();

      receiptWindow.document.write(`
        <html>
          <head>
            <title>
              Amyra Travels - Ticket
            </title>

            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 30px;
                color: #222;
                background: #fff;
              }

              .header {
                text-align: center;
                border-bottom: 2px solid #0b63ce;
                padding-bottom: 15px;
                margin-bottom: 20px;
              }

              .company {
                color: #0b63ce;
                font-size: 30px;
                font-weight: bold;
                margin: 0;
              }

              .subtitle {
                font-size: 13px;
                color: #555;
                margin: 5px 0;
              }

              h2 {
                text-align: center;
                margin: 20px 0;
              }

              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 15px;
              }

              td {
                border: 1px solid #ddd;
                padding: 9px;
                font-size: 13px;
              }

              .label {
                width: 30%;
                font-weight: bold;
                background: #f5f5f5;
              }

              .summary {
                width: 300px;
                margin-left: auto;
                margin-top: 20px;
                border: 2px solid #0b63ce;
                padding: 12px;
                border-radius: 8px;
              }

              .summary p {
                margin: 7px 0;
              }

              .profit {
                color: #0b63ce;
                font-size: 18px;
                font-weight: bold;
              }

              .terms {
                margin-top: 25px;
                font-size: 12px;
                color: #555;
                line-height: 20px;
              }

              .signatures {
                margin-top: 40px;
                display: flex;
                justify-content: space-between;
              }

              .signature {
                width: 40%;
                text-align: center;
              }

              .codes {
                text-align: center;
                margin-top: 30px;
              }

              .codes img {
                margin: 10px;
              }

              .footer {
                text-align: center;
                margin-top: 25px;
                font-size: 12px;
                color: #666;
              }
            </style>
          </head>

          <body>

            <div class="header">

              <h1 class="company">
                AMYRA TRAVELS
              </h1>

              <p class="subtitle">
                Office # 04, 1st floor plot 176 C,
                Al Murtaza Commercial, Lane 3 DHA Phase 8.
              </p>

              <p class="subtitle">
                Phone: +92 (021) 35170786 -
                +92 (021) 35240786
              </p>

              <p class="subtitle">
                Email: info@amyratravels.com
              </p>

            </div>

            <h2>
              AIRLINE TICKET INVOICE
            </h2>

            <p style="text-align:right;font-size:12px;color:#666;">
              Printed: ${printDate}
            </p>

            <table>

              <tr>
                <td class="label">
                  Passenger
                </td>
                <td>
                  ${ticket.passenger}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Customer ID
                </td>
                <td>
                  ${ticket.customerId}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Invoice No
                </td>
                <td>
                  ${ticket.invoiceNo}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Receipt No
                </td>
                <td>
                  ${ticket.receiptNo}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Mobile
                </td>
                <td>
                  ${ticket.mobileNo}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Email
                </td>
                <td>
                  ${ticket.email}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Passport
                </td>
                <td>
                  ${ticket.passportNo}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Ticket No
                </td>
                <td>
                  ${ticket.ticketNo}
                </td>
              </tr>

              <tr>
                <td class="label">
                  PNR
                </td>
                <td>
                  ${ticket.pnr}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Airline
                </td>
                <td>
                  ${ticket.airline}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Route
                </td>
                <td>
                  ${ticket.from} → ${ticket.to}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Travel Date
                </td>
                <td>
                  ${ticket.travelDate}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Ticket Type
                </td>
                <td>
                  ${ticket.ticketType}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Payment Method
                </td>
                <td>
                  ${ticket.paymentMethod}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Payment Status
                </td>
                <td>
                  ${ticket.paymentStatus}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Status
                </td>
                <td>
                  ${ticket.status}
                </td>
              </tr>

              <tr>
                <td class="label">
                  Remarks
                </td>
                <td>
                  ${ticket.remarks}
                </td>
              </tr>

            </table>

            <div class="summary">

              <p>
                <b>Buying Price:</b>
                PKR ${ticket.buying.toLocaleString()}
              </p>

              <p>
                <b>Selling Price:</b>
                PKR ${ticket.selling.toLocaleString()}
              </p>

              <p class="profit">
                Profit:
                PKR ${ticket.profit.toLocaleString()}
              </p>

            </div>

            <div class="terms">

              <b>Terms & Conditions</b>

              <ul>

                <li>
                  Ticket once issued is non-refundable
                  unless airline policy allows.
                </li>

                <li>
                  Please verify your passport and visa
                  before travelling.
                </li>

                <li>
                  Passenger must arrive at airport
                  at least 3 hours before departure.
                </li>

                <li>
                  Amyra Travels is not responsible for
                  airline schedule changes.
                </li>

              </ul>

            </div>

            <div class="signatures">

              <div class="signature">
                __________________________
                <br />
                Customer Signature
              </div>

              <div class="signature">
                __________________________
                <br />
                Authorized Signature
              </div>

            </div>

            <div class="codes">

              <img
                src="${qrImage}"
                width="120"
              />

              <br />

              <img
                src="${barcodeImage}"
                width="220"
              />

              <p>
                Scan to Verify Ticket
              </p>

            </div>

            <div class="footer">

              Thank you for choosing
              <b>Amyra Travels</b>

              <br />

              Have a Safe Journey ✈️

            </div>

          </body>
        </html>
      `);

      receiptWindow.document.close();

      receiptWindow.focus();

      setTimeout(() => {
        receiptWindow.print();
      }, 500);
    };

  // =====================================================
  // WHATSAPP TICKET
  // =====================================================

  const handleWhatsAppTicket = (
    ticket: Ticket
  ) => {
    const phone =
      ticket.mobileNo.replace(
        /\D/g,
        ""
      );

    if (!phone) {
      alert(
        "Customer mobile number is not available."
      );
      return;
    }

    const message = `
🎫 *AMYRA TRAVELS*

Passenger: ${ticket.passenger}

Customer ID: ${ticket.customerId}

Ticket No: ${ticket.ticketNo}

Invoice No: ${ticket.invoiceNo}

Receipt No: ${ticket.receiptNo}

PNR: ${ticket.pnr}

Airline: ${ticket.airline}

Route: ${ticket.from} → ${ticket.to}

Travel Date: ${ticket.travelDate}

Status: ${ticket.status}

Payment: ${ticket.paymentStatus}

Thank you for choosing Amyra Travels ✈️
`;

    // IMPORTANT:
    // This was one of the syntax errors in your old code.
    const whatsappUrl =
      `https://wa.me/${phone}?text=${encodeURIComponent(
        message
      )}`;

    window.open(
      whatsappUrl,
      "_blank"
    );
  };

  // =====================================================
  // EXPORT EXCEL
  // =====================================================

  const handleExportExcel = () => {
    const data =
      tickets.map((ticket) => ({
        "Ticket No":
          ticket.ticketNo,

        Passenger:
          ticket.passenger,

        Mobile:
          ticket.mobileNo,

        Email:
          ticket.email,

        Passport:
          ticket.passportNo,

        PNR:
          ticket.pnr,

        Airline:
          ticket.airline,

        "Booking Date":
          ticket.bookingDate,

        "Travel Date":
          ticket.travelDate,

        From:
          ticket.from,

        To:
          ticket.to,

        Buying:
          ticket.buying,

        Selling:
          ticket.selling,

        Profit:
          ticket.profit,

        Status:
          ticket.status,

        "Payment Status":
          ticket.paymentStatus,

        "Payment Method":
          ticket.paymentMethod,

        "Customer ID":
          ticket.customerId,

        "Invoice No":
          ticket.invoiceNo,

        "Receipt No":
          ticket.receiptNo,

        "Refund Status":
          ticket.refundStatus,

        "Refund Amount":
          ticket.refundAmount,

        "Refund Date":
          ticket.refundDate,

        "Refund Reason":
          ticket.refundReason,

        Remarks:
          ticket.remarks,
      }));

    const worksheet =
      XLSX.utils.json_to_sheet(
        data
      );

    const workbook =
      XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Tickets"
    );

    XLSX.writeFile(
      workbook,
      "Tickets_Report.xlsx"
    );
  };

  // =====================================================
  // VIEW TICKET
  // =====================================================

  const handleViewTicket = (
    ticket: Ticket
  ) => {
    setSelectedTicket(ticket);

    setShowTicketView(true);
  };

  // =====================================================
  // DELETE TICKET
  // =====================================================

  const handleDeleteTicket =
    async (
      id: number
    ) => {
      const confirmDelete =
        window.confirm(
          "Are you sure you want to delete this ticket?\n\nThis action cannot be undone."
        );

      if (!confirmDelete) {
        return;
      }

      const { error } =
        await supabase
          .from("tickets")
          .delete()
          .eq("id", id);

      if (error) {
        console.error(
          "Ticket delete error:",
          error
        );

        alert(error.message);
        return;
      }

      const updatedTickets =
        tickets.filter(
          (ticket) =>
            ticket.id !== id
        );

      setTickets(
        updatedTickets
      );

      localStorage.setItem(
        "tickets",
        JSON.stringify(
          updatedTickets
        )
      );

      alert(
        "Ticket Deleted Successfully"
      );
    };

  // =====================================================
  // DASHBOARD STATISTICS
  // =====================================================

  const totalTickets =
    tickets.length;

  const confirmedTickets =
    tickets.filter(
      (t) =>
        t.status === "Booked"
    ).length;

  const pendingTickets =
    tickets.filter(
      (t) =>
        t.status === "Pending"
    ).length;

  const cancelledTickets =
    tickets.filter(
      (t) =>
        t.status === "Cancelled"
    ).length;

  // =====================================================
  // MONTHLY REPORT
  // =====================================================

  const currentMonth =
    new Date().getMonth();

  const currentYear =
    new Date().getFullYear();

  const monthlyTickets =
    tickets.filter(
      (ticket) => {
        const d = new Date(
          ticket.bookingDate
        );

        return (
          d.getMonth() ===
            currentMonth &&
          d.getFullYear() ===
            currentYear
        );
      }
    );

  const monthlyRevenue =
    monthlyTickets.reduce(
      (sum, ticket) =>
        sum + ticket.selling,
      0
    );

  const monthlyBuying =
    monthlyTickets.reduce(
      (sum, ticket) =>
        sum + ticket.buying,
      0
    );

  const monthlyProfit =
    monthlyTickets.reduce(
      (sum, ticket) =>
        sum + ticket.profit,
      0
    );

  const paidTickets =
    monthlyTickets.filter(
      (t) =>
        t.paymentStatus ===
        "Paid"
    ).length;

  const pendingPayments =
    monthlyTickets.filter(
      (t) =>
        t.paymentStatus ===
        "Pending"
    ).length;

  const internationalTickets =
    monthlyTickets.filter(
      (t) =>
        t.ticketType ===
        "International"
    ).length;

  const domesticTickets =
    monthlyTickets.filter(
      (t) =>
        t.ticketType ===
        "Domestic"
    ).length;

  // =====================================================
  // FILTER TICKETS
  // =====================================================

  const filteredTickets =
    tickets.filter(
      (ticket) => {
        const searchText =
          search.toLowerCase();

        const matchesSearch =
          ticket.passenger
            .toLowerCase()
            .includes(
              searchText
            ) ||
          ticket.ticketNo
            .toLowerCase()
            .includes(
              searchText
            ) ||
          ticket.pnr
            .toLowerCase()
            .includes(
              searchText
            ) ||
          ticket.airline
            .toLowerCase()
            .includes(
              searchText
            );

        const matchesStatus =
          statusFilter ===
            "All" ||
          ticket.status ===
            statusFilter;

        const matchesAirline =
          airlineFilter ===
            "All" ||
          ticket.airline ===
            airlineFilter;

        const matchesDate =
          (!fromDate ||
            ticket.bookingDate >=
              fromDate) &&
          (!toDate ||
            ticket.bookingDate <=
              toDate);

        return (
          matchesSearch &&
          matchesStatus &&
          matchesAirline &&
          matchesDate
        );
      }
    );

  // =====================================================
  // SORT
  // =====================================================

  const sortedTickets =
    [
      ...filteredTickets,
    ].sort((a, b) => {
      if (
        sortBy === "Newest"
      ) {
        return (
          new Date(
            b.createdAt
          ).getTime() -
          new Date(
            a.createdAt
          ).getTime()
        );
      }

      if (
        sortBy === "Oldest"
      ) {
        return (
          new Date(
            a.createdAt
          ).getTime() -
          new Date(
            b.createdAt
          ).getTime()
        );
      }

      if (
        sortBy === "Profit High"
      ) {
        return (
          b.profit -
          a.profit
        );
      }

      if (
        sortBy === "Profit Low"
      ) {
        return (
          a.profit -
          b.profit
        );
      }

      return 0;
    });

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="tickets-page">

      {/* =================================================
          TICKET VIEW MODAL
      ================================================= */}

      {showTicketView &&
        selectedTicket && (
          <div className="ticket-view-overlay">

            <div className="ticket-view-modal">

              <div className="ticket-view-header">

                <h2>
                  🎫 Ticket Details
                </h2>

                <button
                  type="button"
                  className="close-btn"
                  onClick={() =>
                    setShowTicketView(
                      false
                    )
                  }
                >
                  ✖
                </button>

              </div>

              <div className="ticket-view-grid">

                <p>
                  <strong>
                    Passenger :
                  </strong>{" "}
                  {
                    selectedTicket.passenger
                  }
                </p>

                <p>
                  <strong>
                    Customer ID :
                  </strong>{" "}
                  {
                    selectedTicket.customerId
                  }
                </p>

                <p>
                  <strong>
                    Mobile :
                  </strong>{" "}
                  {
                    selectedTicket.mobileNo
                  }
                </p>

                <p>
                  <strong>
                    Email :
                  </strong>{" "}
                  {
                    selectedTicket.email
                  }
                </p>

                <p>
                  <strong>
                    Passport :
                  </strong>{" "}
                  {
                    selectedTicket.passportNo
                  }
                </p>

                <p>
                  <strong>
                    Ticket No :
                  </strong>{" "}
                  {
                    selectedTicket.ticketNo
                  }
                </p>

                <p>
                  <strong>
                    PNR :
                  </strong>{" "}
                  {
                    selectedTicket.pnr
                  }
                </p>

                <p>
                  <strong>
                    Airline :
                  </strong>{" "}
                  {
                    selectedTicket.airline
                  }
                </p>

                <p>
                  <strong>
                    Route :
                  </strong>{" "}
                  {
                    selectedTicket.from
                  }{" "}
                  →{" "}
                  {
                    selectedTicket.to
                  }
                </p>

                <p>
                  <strong>
                    Travel Date :
                  </strong>{" "}
                  {
                    selectedTicket.travelDate
                  }
                </p>

                <p>
                  <strong>
                    Buying :
                  </strong>{" "}
                  PKR{" "}
                  {selectedTicket.buying.toLocaleString()}
                </p>

                <p>
                  <strong>
                    Selling :
                  </strong>{" "}
                  PKR{" "}
                  {selectedTicket.selling.toLocaleString()}
                </p>

                <p>
                  <strong>
                    Profit :
                  </strong>{" "}
                  PKR{" "}
                  {selectedTicket.profit.toLocaleString()}
                </p>

                <p>
                  <strong>
                    Status :
                  </strong>{" "}
                  {
                    selectedTicket.status
                  }
                </p>

                <p>
                  <strong>
                    Payment :
                  </strong>{" "}
                  {
                    selectedTicket.paymentStatus
                  }
                </p>

                <p>
                  <strong>
                    Method :
                  </strong>{" "}
                  {
                    selectedTicket.paymentMethod
                  }
                </p>

                <p>
                  <strong>
                    Invoice :
                  </strong>{" "}
                  {
                    selectedTicket.invoiceNo
                  }
                </p>

                <p>
                  <strong>
                    Receipt :
                  </strong>{" "}
                  {
                    selectedTicket.receiptNo
                  }
                </p>

                <p>
                  <strong>
                    Remarks :
                  </strong>{" "}
                  {
                    selectedTicket.remarks
                  }
                </p>

              </div>

              <div className="ticket-view-footer">

                <button
                  type="button"
                  className="print-btn"
                  onClick={() =>
                    handlePrintTicket(
                      selectedTicket
                    )
                  }
                >
                  🖨 Print
                </button>

                <button
                  type="button"
                  className="edit-btn"
                  onClick={() => {
                    handleEditTicket(
                      selectedTicket
                    );

                    setShowTicketView(
                      false
                    );
                  }}
                >
                  ✏ Edit
                </button>

              </div>

            </div>

          </div>
        )}

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="tickets-header">

        <div className="header-left">

          <h1>
            🎫 Ticket Management
          </h1>

          <p>
            Manage Airlines, Customers,
            Profit, Payments, Printing
            & Reports
          </p>

        </div>

        <div className="header-buttons">

          <button
            type="button"
            className="excel-btn"
            onClick={
              handleExportExcel
            }
          >
            <FileSpreadsheet
              size={18}
            />

            Export Excel
          </button>

          <button
            type="button"
            className="pdf-btn"
            onClick={
              handleExportPDF
            }
          >
            <FileText
              size={18}
            />

            Export PDF
          </button>

          <button
            type="button"
            className="csv-btn"
            onClick={
              handleExportCSV
            }
          >
            <Download
              size={18}
            />

            Export CSV
          </button>

          <button
            type="button"
            className="new-ticket-btn"
            onClick={() => {
              setEditingId(null);

              setTicketNo(
                generateTicketNo()
              );

              setShowForm(true);
            }}
          >
            <Plus
              size={18}
            />

            New Ticket
          </button>

        </div>

      </div>

      {/* =================================================
          MONTHLY PERFORMANCE
      ================================================= */}

      <div className="dashboard-summary">

        <div className="summary-header">

          <h2>
            This Month Performance
          </h2>

          <span>
            Live Business Analytics
          </span>

        </div>

        <div className="summary-grid">

          <div className="summary-card revenue">
            <h5>
              Revenue
            </h5>

            <h2>
              PKR{" "}
              {monthlyRevenue.toLocaleString()}
            </h2>
          </div>

          <div className="summary-card buying">
            <h5>
              Buying
            </h5>

            <h2>
              PKR{" "}
              {monthlyBuying.toLocaleString()}
            </h2>
          </div>

          <div className="summary-card profit">
            <h5>
              Net Profit
            </h5>

            <h2>
              PKR{" "}
              {monthlyProfit.toLocaleString()}
            </h2>
          </div>

          <div className="summary-card tickets">
            <h5>
              Total Tickets
            </h5>

            <h2>
              {
                monthlyTickets.length
              }
            </h2>
          </div>

          <div className="summary-card intl">
            <h5>
              International
            </h5>

            <h2>
              {
                internationalTickets
              }
            </h2>
          </div>

          <div className="summary-card domestic">
            <h5>
              Domestic
            </h5>

            <h2>
              {
                domesticTickets
              }
            </h2>
          </div>

          <div className="summary-card paid">
            <h5>
              Paid
            </h5>

            <h2>
              {paidTickets}
            </h2>
          </div>

          <div className="summary-card pending">
            <h5>
              Pending
            </h5>

            <h2>
              {pendingPayments}
            </h2>
          </div>

        </div>

      </div>

      {/* =================================================
          TOOLBAR
      ================================================= */}

      <div className="toolbar">

        <div className="toolbar-item">

          <label>
            Search
          </label>

          <div className="search-box">

            <Search
              size={18}
            />

            <input
              type="text"
              placeholder="Search Passenger / PNR / Airline"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />

          </div>

        </div>

        <div className="toolbar-item">

          <label>
            Status
          </label>

          <select
            value={
              statusFilter
            }
            onChange={(e) =>
              setStatusFilter(
                e.target.value
              )
            }
          >
            <option value="All">
              All Status
            </option>

            <option value="Booked">
              Booked
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Cancelled">
              Cancelled
            </option>

            <option value="Refunded">
              Refunded
            </option>
          </select>

        </div>

        <div className="toolbar-item">

          <label>
            Airline
          </label>

          <select
            value={
              airlineFilter
            }
            onChange={(e) =>
              setAirlineFilter(
                e.target.value
              )
            }
          >
            <option value="All">
              All Airlines
            </option>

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

        </div>

        <div className="toolbar-item">

          <label>
            Booking From
          </label>

          <input
            type="date"
            value={fromDate}
            onChange={(e) =>
              setFromDate(
                e.target.value
              )
            }
          />

        </div>

        <div className="toolbar-item">

          <label>
            Booking To
          </label>

          <input
            type="date"
            value={toDate}
            onChange={(e) =>
              setToDate(
                e.target.value
              )
            }
          />

        </div>

        <div className="toolbar-item">

          <label>
            Sort By
          </label>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value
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
              Profit High
            </option>

            <option>
              Profit Low
            </option>
          </select>

        </div>

      </div>

      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="dashboard-stats">

        <div className="dashboard-card total">

          <div className="card-icon">
            🎫
          </div>

          <div className="card-info">

            <h2>
              {totalTickets}
            </h2>

            <p>
              Total Tickets
            </p>

          </div>

        </div>

        <div className="dashboard-card confirmed">

          <div className="card-icon">
            ✅
          </div>

          <div className="card-info">

            <h2>
              {
                confirmedTickets
              }
            </h2>

            <p>
              Confirmed
            </p>

          </div>

        </div>

        <div className="dashboard-card pending">

          <div className="card-icon">
            ⏳
          </div>

          <div className="card-info">

            <h2>
              {pendingTickets}
            </h2>

            <p>
              Pending
            </p>

          </div>

        </div>

        <div className="dashboard-card cancelled">

          <div className="card-icon">
            ❌
          </div>

          <div className="card-info">

            <h2>
              {
                cancelledTickets
              }
            </h2>

            <p>
              Cancelled
            </p>

          </div>

        </div>

      </div>

      {/* =================================================
          TICKETS TABLE
      ================================================= */}

      <div className="tickets-table">

        <table>

          <thead>

            <tr>

              <th>
                Ticket No
              </th>

              <th>
                Passenger
              </th>

              <th>
                PNR
              </th>

              <th>
                Airline
              </th>

              <th>
                Route
              </th>

              <th>
                Travel Date
              </th>

              <th>
                Buying
              </th>

              <th>
                Selling
              </th>

              <th>
                Profit
              </th>

              <th>
                Refund
              </th>

              <th>
                Status
              </th>

              <th>
                Payment
              </th>

              <th>
                Invoice
              </th>

              <th>
                Receipt
              </th>

              <th className="tickets-action-header">
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {sortedTickets.length ===
            0 ? (
              <tr>

                <td
                  colSpan={15}
                  className="empty-table"
                >
                  No Tickets Found
                </td>

              </tr>
            ) : (
              sortedTickets.map(
                (ticket) => (
                  <tr
                    key={
                      ticket.id
                    }
                  >

                    <td>
                      {
                        ticket.ticketNo
                      }
                    </td>

                    <td>
                      {
                        ticket.passenger
                      }
                    </td>

                    <td>
                      {ticket.pnr}
                    </td>

                    <td>
                      {
                        ticket.airline
                      }
                    </td>

                    <td>
                      {
                        ticket.from
                      }{" "}
                      →{" "}
                      {
                        ticket.to
                      }
                    </td>

                    <td>
                      {
                        ticket.travelDate
                      }
                    </td>

                    <td>
                      PKR{" "}
                      {ticket.buying.toLocaleString()}
                    </td>

                    <td>
                      PKR{" "}
                      {ticket.selling.toLocaleString()}
                    </td>

                    <td>
                      PKR{" "}
                      {ticket.profit.toLocaleString()}
                    </td>

                    <td>

                      <span
                        className={
                          ticket.refundStatus ===
                          "Refunded"
                            ? "refund-red"
                            : ticket.refundStatus ===
                              "Refund Requested"
                            ? "refund-yellow"
                            : "refund-green"
                        }
                      >
                        {
                          ticket.refundStatus
                        }
                      </span>

                    </td>

                    <td>
                      {
                        ticket.status
                      }
                    </td>

                    <td>

                      <span
                        className={`payment-badge ${
                          ticket.paymentStatus ===
                          "Paid"
                            ? "paid"
                            : ticket.paymentStatus ===
                              "Pending"
                            ? "pending"
                            : "partial"
                        }`}
                      >
                        {
                          ticket.paymentStatus
                        }
                      </span>

                    </td>

                    <td>
                      {
                        ticket.invoiceNo
                      }
                    </td>

                    <td>
                      {
                        ticket.receiptNo
                      }
                    </td>

                    <td>

                      <div className="action-buttons">

                        <button
                          type="button"
                          title="View Ticket"
                          aria-label="View Ticket"
                          onClick={() =>
                            handleViewTicket(
                              ticket
                            )
                          }
                        >
                          👁
                        </button>

                        <button
                          type="button"
                          title="Edit Ticket"
                          aria-label="Edit Ticket"
                          onClick={() =>
                            handleEditTicket(
                              ticket
                            )
                          }
                        >
                          ✏️
                        </button>

                        <button
                          type="button"
                          title="Delete Ticket"
                          aria-label="Delete Ticket"
                          onClick={() =>
                            handleDeleteTicket(
                              ticket.id
                            )
                          }
                        >
                          🗑
                        </button>

                        <button
                          type="button"
                          title="Print Ticket"
                          aria-label="Print Ticket"
                          onClick={() =>
                            handlePrintTicket(
                              ticket
                            )
                          }
                        >
                          🖨
                        </button>

                        <button
                          type="button"
                          title="Send Ticket on WhatsApp"
                          aria-label="Send Ticket on WhatsApp"
                          onClick={() =>
                            handleWhatsAppTicket(
                              ticket
                            )
                          }
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="19"
                            height="19"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.76.46 3.41 1.27 4.87L2 22l5.27-1.38A9.94 9.94 0 0 0 12.04 22C17.56 22 22 17.52 22 12S17.56 2 12.04 2zm0 18.18c-1.57 0-3.1-.42-4.45-1.22l-.32-.19-3.13.82.84-3.05-.21-.33A8.2 8.2 0 1 1 12.04 20.18zm4.5-6.15c-.25-.13-1.48-.73-1.71-.81-.23-.08-1.48-.73-1.71-.81-.23-.08-.4-.13-.57.13-.17.25-.65.81-.8.98-.15.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.24-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.39.11-.52.12-.12.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.57-1.37-.78-1.88-.2-.49-.41-.42-.57-.43h-.49c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.02 2.6c.13.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.48-.61 1.69-1.2.21-.59.21-1.1.15-1.2-.06-.1-.23-.16-.48-.29z" />
                          </svg>
                        </button>

                      </div>

                    </td>

                  </tr>
                )
              )
            )}

          </tbody>

        </table>

      </div>

      {/* =================================================
          NEW / EDIT TICKET POPUP
      ================================================= */}

      {showForm && (
        <div className="popup-overlay">

          <div className="ticket-popup">

            <div className="popup-header">

              <h2>
                {editingId !== null
                  ? "Edit Airline Ticket"
                  : "New Airline Ticket"}
              </h2>

              <button
                type="button"
                className="close-btn"
                onClick={() =>
                  setShowForm(
                    false
                  )
                }
              >
                ✕
              </button>

            </div>

            <div className="popup-body">

              <div className="ticket-form">

                {/* CUSTOMER */}

                <div className="form-group">

                  <label>
                    Customer
                  </label>

                  <select
                    value={
                      customerId
                    }
                    onChange={(e) =>
                      handleCustomerSelect(
                        e.target.value
                      )
                    }
                  >

                    <option value="">
                      Select Customer
                    </option>

                    {customers.map(
                      (
                        customer: any
                      ) => (
                        <option
                          key={
                            customer.id
                          }
                          value={
                            customer.id
                          }
                        >
                          {
                            customer.fullName
                          }

                          {customer.customerId
                            ? ` (${customer.customerId})`
                            : ""}
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* PASSENGER */}

                <div className="form-group">

                  <label>
                    Passenger Name
                  </label>

                  <input
                    type="text"
                    placeholder="Enter Passenger Name"
                    value={
                      passengerName
                    }
                    onChange={(e) =>
                      setPassengerName(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* PASSPORT */}

                <div className="form-group">

                  <label>
                    Passport Number
                  </label>

                  <input
                    type="text"
                    placeholder="AB1234567"
                    value={
                      passportNo
                    }
                    onChange={(e) =>
                      setPassportNo(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* MOBILE */}

                <div className="form-group">

                  <label>
                    Mobile Number
                  </label>

                  <input
                    type="text"
                    placeholder="03XXXXXXXXX"
                    value={
                      mobileNo
                    }
                    onChange={(e) =>
                      setMobileNo(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* EMAIL */}

                <div className="form-group">

                  <label>
                    Email Address
                  </label>

                  <input
                    type="email"
                    placeholder="example@gmail.com"
                    value={
                      email
                    }
                    onChange={(e) =>
                      setEmail(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* NATIONALITY / GENDER */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Nationality
                    </label>

                    <input
                      type="text"
                      placeholder="Pakistani"
                      value={
                        nationality
                      }
                      onChange={(e) =>
                        setNationality(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Gender
                    </label>

                    <select
                      value={
                        gender
                      }
                      onChange={(e) =>
                        setGender(
                          e.target.value
                        )
                      }
                    >

                      <option>
                        Male
                      </option>

                      <option>
                        Female
                      </option>

                    </select>

                  </div>

                </div>

                {/* DOB / PASSPORT EXPIRY */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Date of Birth
                    </label>

                    <input
                      type="date"
                      value={
                        dob
                      }
                      onChange={(e) =>
                        setDob(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Passport Expiry
                    </label>

                    <input
                      type="date"
                      value={
                        passportExpiry
                      }
                      onChange={(e) =>
                        setPassportExpiry(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* TICKET NUMBER */}

                <div className="form-group">

                  <label>
                    Ticket No
                  </label>

                  <input
                    type="text"
                    placeholder="Auto / Manual"
                    value={
                      ticketNo
                    }
                    onChange={(e) =>
                      setTicketNo(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* PNR */}

                <div className="form-group">

                  <label>
                    PNR
                  </label>

                  <input
                    type="text"
                    placeholder="ABC123"
                    value={
                      pnr
                    }
                    onChange={(e) =>
                      setPnr(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* AIRLINE */}

                <div className="form-group">

                  <label>
                    Airline
                  </label>

                  <input
                    type="text"
                    placeholder="Enter Airline Name"
                    value={
                      airline
                    }
                    onChange={(e) =>
                      setAirline(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* STATUS */}

                <div className="form-group">

                  <label>
                    Status
                  </label>

                  <select
                    value={
                      status
                    }
                    onChange={(e) =>
                      setStatus(
                        e.target.value
                      )
                    }
                  >

                    <option>
                      Booked
                    </option>

                    <option>
                      Pending
                    </option>

                    <option>
                      Cancelled
                    </option>

                  </select>

                </div>

                {/* BOOKING DATE / TRIP TYPE */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Booking Date
                    </label>

                    <input
                      type="date"
                      value={
                        bookingDate
                      }
                      onChange={(e) =>
                        setBookingDate(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Trip Type
                    </label>

                    <select
                      value={
                        tripType
                      }
                      onChange={(e) =>
                        setTripType(
                          e.target.value
                        )
                      }
                    >

                      <option>
                        One Way
                      </option>

                      <option>
                        Round Trip
                      </option>

                      <option>
                        Multi City
                      </option>

                    </select>

                  </div>

                </div>

                {/* TRAVEL DATE / CLASS */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Travel Date
                    </label>

                    <input
                      type="date"
                      value={
                        travelDate
                      }
                      onChange={(e) =>
                        setTravelDate(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Class
                    </label>

                    <select
                      value={
                        travelClass
                      }
                      onChange={(e) =>
                        setTravelClass(
                          e.target.value
                        )
                      }
                    >

                      <option>
                        Economy
                      </option>

                      <option>
                        Premium Economy
                      </option>

                      <option>
                        Business
                      </option>

                      <option>
                        First Class
                      </option>

                    </select>

                  </div>

                </div>

                {/* FROM / TO */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      From
                    </label>

                    <input
                      type="text"
                      placeholder="Karachi"
                      value={
                        fromCity
                      }
                      onChange={(e) =>
                        setFromCity(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      To
                    </label>

                    <input
                      type="text"
                      placeholder="Dubai"
                      value={
                        toCity
                      }
                      onChange={(e) =>
                        setToCity(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* PRICES */}

                <div className="form-row">

                  <div className="form-group">

                    <label>
                      Buying Price
                    </label>

                    <input
                      type="number"
                      placeholder="0"
                      value={
                        buyingPrice
                      }
                      onChange={(e) => {
                        const value =
                          e.target.value;

                        setBuyingPrice(
                          value
                        );

                        const buy =
                          Number(
                            value
                          );

                        const sell =
                          Number(
                            sellingPrice
                          );

                        const calculatedProfit =
                          sell -
                          buy -
                          Number(
                            refundAmount ||
                              0
                          );

                        setProfit(
                          calculatedProfit
                        );
                      }}
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Selling Price
                    </label>

                    <input
                      type="number"
                      placeholder="0"
                      value={
                        sellingPrice
                      }
                      onChange={(e) => {
                        const value =
                          e.target.value;

                        setSellingPrice(
                          value
                        );

                        const buy =
                          Number(
                            buyingPrice
                          );

                        const sell =
                          Number(
                            value
                          );

                        const calculatedProfit =
                          sell -
                          buy -
                          Number(
                            refundAmount ||
                              0
                          );

                        setProfit(
                          calculatedProfit
                        );
                      }}
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Profit
                    </label>

                    <input
                      type="number"
                      value={
                        profit
                      }
                      readOnly
                    />

                  </div>

                  <div className="form-group">

                    <label>
                      Payment Method
                    </label>

                    <select
                      value={
                        paymentMethod
                      }
                      onChange={(e) =>
                        setPaymentMethod(
                          e.target.value
                        )
                      }
                    >

                      <option>
                        Cash
                      </option>

                      <option>
                        Bank Transfer
                      </option>

                      <option>
                        Credit Card
                      </option>

                      <option>
                        JazzCash
                      </option>

                      <option>
                        EasyPaisa
                      </option>

                    </select>

                  </div>

                </div>

                {/* REMARKS */}

                <div className="form-group">

                  <label>
                    Remarks
                  </label>

                  <textarea
                    rows={3}
                    placeholder="Write any notes..."
                    value={
                      remarks
                    }
                    onChange={(e) =>
                      setRemarks(
                        e.target.value
                      )
                    }
                  />

                </div>

                {/* REFUND STATUS */}

                <div className="form-group">

                  <label>
                    Refund Status
                  </label>

                  <select
                    value={
                      refundStatus
                    }
                    onChange={(e) =>
                      setRefundStatus(
                        e.target.value as RefundStatus
                      )
                    }
                  >

                    <option value="No Refund">
                      No Refund
                    </option>

                    <option value="Refund Requested">
                      Refund Requested
                    </option>

                    <option value="Refunded">
                      Refunded
                    </option>

                  </select>

                </div>

                {/* REFUND DETAILS */}

                {refundStatus !==
                  "No Refund" && (
                  <>
                    <div className="form-row">

                      <div className="form-group">

                        <label>
                          Refund Amount
                        </label>

                        <input
                          type="number"
                          placeholder="Refund Amount"
                          value={
                            refundAmount
                          }
                          onChange={(e) => {
                            const value =
                              e.target.value;

                            setRefundAmount(
                              value
                            );

                            const buy =
                              Number(
                                buyingPrice
                              );

                            const sell =
                              Number(
                                sellingPrice
                              );

                            const refund =
                              Number(
                                value ||
                                  0
                              );

                            setProfit(
                              sell -
                                buy -
                                refund
                            );
                          }}
                        />

                      </div>

                      <div className="form-group">

                        <label>
                          Refund Date
                        </label>

                        <input
                          type="date"
                          value={
                            refundDate
                          }
                          onChange={(e) =>
                            setRefundDate(
                              e.target.value
                            )
                          }
                        />

                      </div>

                    </div>

                    <div className="form-group">

                      <label>
                        Refund Reason
                      </label>

                      <textarea
                        rows={3}
                        placeholder="Refund Reason..."
                        value={
                          refundReason
                        }
                        onChange={(e) =>
                          setRefundReason(
                            e.target.value
                          )
                        }
                      />

                    </div>
                  </>
                )}

                {/* TICKET TYPE */}

                <div className="form-group">

                  <label>
                    Ticket Type
                  </label>

                  <select
                    value={
                      ticketType
                    }
                    onChange={(e) =>
                      setTicketType(
                        e.target.value
                      )
                    }
                  >

                    <option>
                      International
                    </option>

                    <option>
                      Domestic
                    </option>

                  </select>

                </div>

                {/* FOOTER */}

                <div className="popup-footer">

                  <button
                    type="button"
                    className="close-ticket-btn"
                    onClick={() =>
                      setShowForm(
                        false
                      )
                    }
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="save-ticket-btn"
                    onClick={
                      handleSaveTicket
                    }
                  >
                    {editingId !==
                    null
                      ? "Update Ticket"
                      : "Save Ticket"}
                  </button>

                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}