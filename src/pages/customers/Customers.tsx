import "./Customers.css";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type CustomerStatus = "Active" | "Pending" | "Inactive";

type Customer = {
  customerId: string;
  photo: string;
  id: number;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  status: CustomerStatus;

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

type LinkedPassport = {
  id?: number;
  passportId?: string;
  customerId?: number | string;
  customerName?: string;
  passportNumber?: string;
  nationality?: string;
  gender?: string;
  dateOfBirth?: string;
  issueDate?: string;
  expiryDate?: string;
  cnic?: string;
  mobile?: string;
  email?: string;
  passportScan?: string;
  expiryStatus?: string;
};

type CustomerFormData = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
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

  status: CustomerStatus;
};

type SortField =
  | "id"
  | "fullName"
  | "email"
  | "phone"
  | "country"
  | "status";

type SortDirection = "asc" | "desc";

type Ticket = {
  id: number;

  ticket_no?: string;
  ticketNo?: string;

  passenger_name?: string;
  passenger?: string;

  passport_no?: string;

  mobile_no?: string;
  mobileNo?: string;

  email?: string;

  pnr?: string;
  airline?: string;

  from_city?: string;
  from?: string;

  to_city?: string;
  to?: string;

  travel_date?: string;
  travelDate?: string;

  trip_type?: string;
  travel_class?: string;
  ticket_type?: string;

  buying_price?: number;
  selling_price?: number;
  profit?: number;

  payment_status?: string;
  paymentStatus?: string;

  payment_method?: string;
  status?: string;

  refund_status?: string;
  refund_amount?: number;
  refund_date?: string;
  refund_reason?: string;

  remarks?: string;

  invoice_no?: string;
  invoiceNo?: string;

  receipt_no?: string;
  receiptNo?: string;

  customer_id?: number;
};

const STORAGE_KEY = "travelos_customers";

const EMPTY_FORM: CustomerFormData = {
  fullName: "",
  email: "",
  phone: "",
  country: "",

  status: "Active",

  photo: "",

  gender: "",
  dateOfBirth: "",
  cnic: "",

  city: "",
  address: "",

  passportNumber: "",
  passportIssueDate: "",
  passportExpiryDate: "",

  visaType: "",
  notes: "",
};

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 1,
    fullName: "Khan ShhhCustomer",
    email: "ali@gmail.com",
    phone: "03001234567",
    country: "Canada",
    status: "Active",
    customerId: "",
    photo: "",
  },
  {
    id: 2,
    fullName: "Ahmed AliCustomer",
    email: "ahmed@gmail.com",
    phone: "03111234567",
    country: "UK",
    status: "Active",
    customerId: "",
    photo: "",
  },
  {
    id: 3,
    fullName: "UsmanCustomer",
    email: "usman@gmail.com",
    phone: "03221234567",
    country: "UAE",
    status: "Pending",
    customerId: "",
    photo: "",
  },
];

export default function Customers() {
  /* =====================================================
     CUSTOMERS
  ===================================================== */

  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          return parsed.map((customer: Customer) => ({
            ...customer,
            customerId:
              customer.customerId ||
              `CUS-${String(customer.id).padStart(4, "0")}`,
          }));
        }
      }
    } catch (error) {
      console.error("Customer loading error:", error);
    }

    return DEFAULT_CUSTOMERS;
  });

  /* =====================================================
     SEARCH / FILTER
  ===================================================== */

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | CustomerStatus>("All");

  const [countryFilter, setCountryFilter] = useState("All");

  /* =====================================================
     SORT
  ===================================================== */

  const [sortField, setSortField] =
    useState<SortField>("id");

  const [sortDirection, setSortDirection] =
    useState<SortDirection>("asc");

  /* =====================================================
     MODALS
  ===================================================== */

  const [showForm, setShowForm] = useState(false);

  const [editingCustomer, setEditingCustomer] =
    useState<Customer | null>(null);

  const [viewCustomer, setViewCustomer] =
    useState<Customer | null>(null);

  const [deleteCustomer, setDeleteCustomer] =
    useState<Customer | null>(null);

  /* =====================================================
     TICKET VIEW
  ===================================================== */

  const [selectedCustomerTicket, setSelectedCustomerTicket] =
    useState<Ticket | null>(null);

  const [showCustomerTicketView, setShowCustomerTicketView] =
    useState(false);

  const [customerTickets, setCustomerTickets] =
    useState<Ticket[]>([]);

  /* =====================================================
     FORM
  ===================================================== */

  const [formData, setFormData] =
    useState<CustomerFormData>(EMPTY_FORM);

  /* =====================================================
     LINKED PASSPORT
  ===================================================== */

  const getLinkedPassport = (
    customer: Customer
  ): LinkedPassport | null => {
    try {
      const saved = localStorage.getItem(
        "travelos_passports_v1"
      );

      if (!saved) {
        return null;
      }

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        return null;
      }

      const customerId =
        `CUS-${String(customer.id).padStart(4, "0")}`;

      const linkedPassport = parsed.find(
        (passport: LinkedPassport) => {
          const passportCustomerId =
            String(passport.customerId ?? "");

          const passportCustomerName =
            (passport.customerName || "")
              .trim()
              .toLowerCase();

          const currentCustomerName =
            customer.fullName
              .trim()
              .toLowerCase();

          return (
            passportCustomerId ===
              String(customer.id) ||
            passportCustomerId === customerId ||
            passportCustomerName ===
              currentCustomerName
          );
        }
      );

      return linkedPassport || null;
    } catch (error) {
      console.error(
        "Passport loading error:",
        error
      );

      return null;
    }
  };

  /* =====================================================
     SAVE CUSTOMERS TO LOCAL STORAGE
  ===================================================== */

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(customers)
      );
    } catch (error) {
      console.error(
        "Customer saving error:",
        error
      );
    }
  }, [customers]);

  /* =====================================================
     COUNTS
  ===================================================== */

  const totalCustomers = customers.length;

  const activeCustomers = customers.filter(
    (customer) =>
      customer.status === "Active"
  ).length;

  const pendingCustomers = customers.filter(
    (customer) =>
      customer.status === "Pending"
  ).length;

  const inactiveCustomers = customers.filter(
    (customer) =>
      customer.status === "Inactive"
  ).length;

  /* =====================================================
     COUNTRIES
  ===================================================== */

  const countryOptions = useMemo(() => {
    return Array.from(
      new Set(
        customers
          .map((customer) =>
            customer.country.trim()
          )
          .filter(Boolean)
      )
    ).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [customers]);

  /* =====================================================
     ADD CUSTOMER
  ===================================================== */

  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setFormData({ ...EMPTY_FORM });
    setShowForm(true);
  };

  /* =====================================================
     EDIT CUSTOMER
  ===================================================== */

  const handleEditCustomer = (
    customer: Customer
  ) => {
    setEditingCustomer(customer);

    setFormData({
      fullName: customer.fullName || "",
      email: customer.email || "",
      phone: customer.phone || "",
      country: customer.country || "",

      status:
        customer.status || "Active",

      photo: customer.photo || "",

      gender:
        customer.gender || "",

      dateOfBirth:
        customer.dateOfBirth || "",

      cnic:
        customer.cnic || "",

      city:
        customer.city || "",

      address:
        customer.address || "",

      passportNumber:
        customer.passportNumber || "",

      passportIssueDate:
        customer.passportIssueDate || "",

      passportExpiryDate:
        customer.passportExpiryDate || "",

      visaType:
        customer.visaType || "",

      notes:
        customer.notes || "",
    });

    setShowForm(true);
  };

  /* =====================================================
     CLOSE FORM
  ===================================================== */

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setFormData({ ...EMPTY_FORM });
  };

  /* =====================================================
     FORM INPUT
  ===================================================== */

  const updateField = (
    field: keyof CustomerFormData,
    value: string
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /* =====================================================
     PHOTO
  ===================================================== */

  const handlePhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert(
        "Please select an image file."
      );
      return;
    }

    if (
      file.size >
      2 * 1024 * 1024
    ) {
      alert(
        "Image size should be less than 2 MB."
      );
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((current) => ({
        ...current,
        photo: String(
          reader.result || ""
        ),
      }));
    };

    reader.readAsDataURL(file);
  };

  /* =====================================================
     SAVE CUSTOMER
  ===================================================== */

  const handleSaveCustomer = async () => {
    if (!formData.fullName.trim()) {
      alert(
        "Please enter customer name."
      );
      return;
    }

    if (!formData.email.trim()) {
      alert(
        "Please enter customer email."
      );
      return;
    }

    if (!formData.phone.trim()) {
      alert(
        "Please enter customer phone."
      );
      return;
    }

    if (!formData.country.trim()) {
      alert(
        "Please select customer country."
      );
      return;
    }

    /* ===================================================
       UPDATE
    =================================================== */

    if (editingCustomer) {
      const updatedCustomer = {
        fullName:
          formData.fullName.trim(),

        email:
          formData.email.trim(),

        phone:
          formData.phone.trim(),

        country:
          formData.country.trim(),

        status:
          formData.status,

        photo:
          formData.photo,

        gender:
          formData.gender.trim(),

        dateOfBirth:
          formData.dateOfBirth,

        cnic:
          formData.cnic.trim(),

        city:
          formData.city.trim(),

        address:
          formData.address.trim(),

        passportNumber:
          formData.passportNumber.trim(),

        passportIssueDate:
          formData.passportIssueDate,

        passportExpiryDate:
          formData.passportExpiryDate,

        visaType:
          formData.visaType.trim(),

        notes:
          formData.notes.trim(),
      };

      const { error } =
        await supabase
          .from("customers")
          .update({
            full_name:
              updatedCustomer.fullName,

            email:
              updatedCustomer.email,

            phone:
              updatedCustomer.phone,

            country:
              updatedCustomer.country,

            status:
              updatedCustomer.status,

            gender:
              updatedCustomer.gender,

            date_of_birth:
              updatedCustomer.dateOfBirth,

            cnic:
              updatedCustomer.cnic,

            city:
              updatedCustomer.city,

            address:
              updatedCustomer.address,

            passport_number:
              updatedCustomer.passportNumber,

            visa_type:
              updatedCustomer.visaType,

            notes:
              updatedCustomer.notes,
          })
          .eq(
            "id",
            editingCustomer.id
          );

      if (error) {
        console.error(
          "Customer update error:",
          error
        );

        alert(error.message);
        return;
      }

      const savedCustomer: Customer = {
        ...editingCustomer,
        ...updatedCustomer,
      };

      setCustomers(
        (currentCustomers) =>
          currentCustomers.map(
            (customer) =>
              customer.id ===
              editingCustomer.id
                ? savedCustomer
                : customer
          )
      );

      setViewCustomer(
        (currentViewCustomer) =>
          currentViewCustomer?.id ===
          editingCustomer.id
            ? savedCustomer
            : currentViewCustomer
      );

      handleCloseForm();

      return;
    }

    /* ===================================================
       CREATE NEW
    =================================================== */

    const nextId =
      customers.length > 0
        ? Math.max(
            ...customers.map(
              (customer) =>
                customer.id
            )
          ) + 1
        : 1;

    const newCustomer: Customer = {
      id: nextId,

      customerId:
        `CUS-${String(nextId).padStart(
          4,
          "0"
        )}`,

      fullName:
        formData.fullName.trim(),

      email:
        formData.email.trim(),

      phone:
        formData.phone.trim(),

      country:
        formData.country.trim(),

      status:
        formData.status,

      photo:
        formData.photo,

      gender:
        formData.gender.trim(),

      dateOfBirth:
        formData.dateOfBirth,

      cnic:
        formData.cnic.trim(),

      city:
        formData.city.trim(),

      address:
        formData.address.trim(),

      passportNumber:
        formData.passportNumber.trim(),

      passportIssueDate:
        formData.passportIssueDate,

      passportExpiryDate:
        formData.passportExpiryDate,

      visaType:
        formData.visaType.trim(),

      notes:
        formData.notes.trim(),
    };

    setCustomers(
      (currentCustomers) => [
        ...currentCustomers,
        newCustomer,
      ]
    );

    handleCloseForm();
  };

  /* =====================================================
     VIEW CUSTOMER
  ===================================================== */

  const handleViewCustomer = (
    customer: Customer
  ) => {
    setViewCustomer(customer);
  };

  /* =====================================================
     LOAD CUSTOMER TICKETS
  ===================================================== */

  const loadCustomerTickets =
    async (
      customerId: number
    ) => {
      try {
        const {
          data,
          error,
        } = await supabase
          .from("tickets")
          .select("*")
          .eq(
            "customer_id",
            customerId
          )
          .order("id", {
            ascending: false,
          });

        if (error) {
          console.error(
            "Customer tickets loading error:",
            error
          );

          setCustomerTickets([]);
          return;
        }

        setCustomerTickets(
          (data as Ticket[]) || []
        );
      } catch (error) {
        console.error(
          "Customer tickets error:",
          error
        );

        setCustomerTickets([]);
      }
    };

  /* =====================================================
     LOAD TICKETS WHEN CUSTOMER OPENS
  ===================================================== */

  useEffect(() => {
    if (!viewCustomer) {
      setCustomerTickets([]);
      return;
    }

    loadCustomerTickets(
      viewCustomer.id
    );
  }, [viewCustomer]);

  /* =====================================================
     CLOSE TICKET VIEW
  ===================================================== */

  const closeCustomerTicketView =
    () => {
      setShowCustomerTicketView(false);
      setSelectedCustomerTicket(null);
    };

  /* =====================================================
     EDIT TICKET
  ===================================================== */

  const handleEditTicketFromCustomer =
    (ticket: Ticket) => {
      console.log(
        "Edit ticket:",
        ticket
      );

      closeCustomerTicketView();

      setViewCustomer(null);

      window.dispatchEvent(
        new CustomEvent(
          "travelos-edit-ticket",
          {
            detail: ticket,
          }
        )
      );
    };

  /* =====================================================
     PRINT TICKET
  ===================================================== */

  const handlePrintTicketFromCustomer =
    (ticket: Ticket) => {
      const ticketNo =
        ticket.ticket_no ||
        ticket.ticketNo ||
        "-";

      const passenger =
        ticket.passenger_name ||
        ticket.passenger ||
        "-";

      const passport =
        ticket.passport_no ||
        "-";

      const mobile =
        ticket.mobile_no ||
        ticket.mobileNo ||
        viewCustomer?.phone ||
        "-";

      const email =
        ticket.email ||
        viewCustomer?.email ||
        "-";

      const pnr =
        ticket.pnr ||
        "-";

      const airline =
        ticket.airline ||
        "-";

      const from =
        ticket.from_city ||
        ticket.from ||
        "-";

      const to =
        ticket.to_city ||
        ticket.to ||
        "-";

      const travelDate =
        ticket.travel_date ||
        ticket.travelDate ||
        "-";

      const tripType =
        ticket.trip_type ||
        "-";

      const travelClass =
        ticket.travel_class ||
        "-";

      const ticketType =
        ticket.ticket_type ||
        "-";

      const sellingPrice =
        Number(
          ticket.selling_price || 0
        ).toLocaleString();

      const paymentStatus =
        ticket.payment_status ||
        ticket.paymentStatus ||
        "-";

      const paymentMethod =
        ticket.payment_method ||
        "-";

      const status =
        ticket.status ||
        "-";

      const printWindow =
        window.open(
          "",
          "_blank",
          "width=900,height=700"
        );

      if (!printWindow) {
        alert(
          "Please allow pop-ups in your browser to print the ticket."
        );
        return;
      }

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Ticket ${ticketNo}</title>

          <style>
            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              padding: 40px;
              font-family: Arial, Helvetica, sans-serif;
              color: #111827;
              background: #ffffff;
            }

            .ticket {
              max-width: 850px;
              margin: 0 auto;
              border: 1px solid #d1d5db;
              border-radius: 14px;
              overflow: hidden;
            }

            .header {
              background: #111827;
              color: white;
              padding: 25px 30px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }

            .header h1 {
              margin: 0 0 6px;
              font-size: 24px;
            }

            .header p {
              margin: 0;
              opacity: .8;
            }

            .ticket-number {
              font-size: 18px;
              font-weight: 700;
            }

            .section {
              padding: 25px 30px;
              border-bottom: 1px solid #e5e7eb;
            }

            .section h2 {
              margin: 0 0 18px;
              font-size: 17px;
            }

            .grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 18px;
            }

            .item span {
              display: block;
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 5px;
            }

            .item strong {
              font-size: 14px;
            }

            .footer {
              padding: 22px 30px;
              text-align: center;
              font-size: 12px;
              color: #6b7280;
            }

            @media print {
              body {
                padding: 0;
              }

              .ticket {
                border: 1px solid #999;
              }
            }
          </style>
        </head>

        <body>

          <div class="ticket">

            <div class="header">
              <div>
                <h1>🎫 Airline Ticket</h1>
                <p>TravelOS</p>
              </div>

              <div class="ticket-number">
                ${ticketNo}
              </div>
            </div>

            <div class="section">

              <h2>Passenger Information</h2>

              <div class="grid">

                <div class="item">
                  <span>Passenger Name</span>
                  <strong>${passenger}</strong>
                </div>

                <div class="item">
                  <span>Passport Number</span>
                  <strong>${passport}</strong>
                </div>

                <div class="item">
                  <span>Mobile Number</span>
                  <strong>${mobile}</strong>
                </div>

                <div class="item">
                  <span>Email</span>
                  <strong>${email}</strong>
                </div>

              </div>

            </div>

            <div class="section">

              <h2>Flight Information</h2>

              <div class="grid">

                <div class="item">
                  <span>PNR</span>
                  <strong>${pnr}</strong>
                </div>

                <div class="item">
                  <span>Airline</span>
                  <strong>${airline}</strong>
                </div>

                <div class="item">
                  <span>From</span>
                  <strong>${from}</strong>
                </div>

                <div class="item">
                  <span>To</span>
                  <strong>${to}</strong>
                </div>

                <div class="item">
                  <span>Travel Date</span>
                  <strong>${travelDate}</strong>
                </div>

                <div class="item">
                  <span>Trip Type</span>
                  <strong>${tripType}</strong>
                </div>

                <div class="item">
                  <span>Class</span>
                  <strong>${travelClass}</strong>
                </div>

                <div class="item">
                  <span>Ticket Type</span>
                  <strong>${ticketType}</strong>
                </div>

              </div>

            </div>

            <div class="section">

              <h2>Payment Information</h2>

              <div class="grid">

                <div class="item">
                  <span>Selling Price</span>
                  <strong>PKR ${sellingPrice}</strong>
                </div>

                <div class="item">
                  <span>Payment Status</span>
                  <strong>${paymentStatus}</strong>
                </div>

                <div class="item">
                  <span>Payment Method</span>
                  <strong>${paymentMethod}</strong>
                </div>

                <div class="item">
                  <span>Status</span>
                  <strong>${status}</strong>
                </div>

              </div>

            </div>

            <div class="footer">
              Thank you for choosing TravelOS.
            </div>

          </div>

          <script>
            window.onload = function() {
              window.print();

              setTimeout(function() {
                window.close();
              }, 500);
            };
          </script>

        </body>
        </html>
      `);

      printWindow.document.close();
    };

  /* =====================================================
     WHATSAPP TICKET
  ===================================================== */

  const handleWhatsAppTicketFromCustomer =
    (ticket: Ticket) => {
      const mobile =
        ticket.mobile_no ||
        ticket.mobileNo ||
        viewCustomer?.phone ||
        "";

      const cleanMobile =
        String(mobile).replace(
          /\D/g,
          ""
        );

      if (!cleanMobile) {
        alert(
          "Customer mobile number is not available."
        );
        return;
      }

      let whatsappMobile =
        cleanMobile;

      /*
       * Pakistan number:
       * 03001234567
       *
       * WhatsApp requires:
       * 923001234567
       */

      if (
        whatsappMobile.startsWith("0") &&
        whatsappMobile.length === 11
      ) {
        whatsappMobile =
          "92" +
          whatsappMobile.substring(1);
      }

      const ticketNo =
        ticket.ticket_no ||
        ticket.ticketNo ||
        "-";

      const passenger =
        ticket.passenger_name ||
        ticket.passenger ||
        "-";

      const pnr =
        ticket.pnr ||
        "-";

      const airline =
        ticket.airline ||
        "-";

      const from =
        ticket.from_city ||
        ticket.from ||
        "-";

      const to =
        ticket.to_city ||
        ticket.to ||
        "-";

      const travelDate =
        ticket.travel_date ||
        ticket.travelDate ||
        "-";

      const paymentStatus =
        ticket.payment_status ||
        ticket.paymentStatus ||
        "-";

      const sellingPrice =
        Number(
          ticket.selling_price || 0
        ).toLocaleString();

      const message =
        `🎫 *TravelOS Ticket Details*\n\n` +
        `👤 *Passenger:* ${passenger}\n` +
        `🎟 *Ticket No:* ${ticketNo}\n` +
        `🔖 *PNR:* ${pnr}\n` +
        `✈️ *Airline:* ${airline}\n` +
        `🛫 *From:* ${from}\n` +
        `🛬 *To:* ${to}\n` +
        `📅 *Travel Date:* ${travelDate}\n` +
        `💰 *Selling Price:* PKR ${sellingPrice}\n` +
        `💳 *Payment:* ${paymentStatus}\n\n` +
        `Thank you for choosing TravelOS.`;

      const whatsappUrl =
        `https://wa.me/${whatsappMobile}` +
        `?text=${encodeURIComponent(
          message
        )}`;

      window.open(
        whatsappUrl,
        "_blank",
        "noopener,noreferrer"
      );
    };

  /* =====================================================
     DELETE
  ===================================================== */

  const handleDeleteCustomer = (
    customer: Customer
  ) => {
    setDeleteCustomer(customer);
  };

  const handleCancelDelete = () => {
    setDeleteCustomer(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteCustomer) {
      return;
    }

    setCustomers(
      (currentCustomers) =>
        currentCustomers.filter(
          (customer) =>
            customer.id !==
            deleteCustomer.id
        )
    );

    setDeleteCustomer(null);
  };

  /* =====================================================
     SORT
  ===================================================== */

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

  const getSortIcon = (
    field: SortField
  ) => {
    if (sortField !== field) {
      return "↕";
    }

    return sortDirection === "asc"
      ? "↑"
      : "↓";
  };

  /* =====================================================
     FILTER + SORT
  ===================================================== */

  const filteredCustomers =
    useMemo(() => {
      const searchText =
        search
          .trim()
          .toLowerCase();

      const result =
        customers.filter(
          (customer) => {
            const matchesSearch =
              !searchText ||
              customer.fullName
                .toLowerCase()
                .includes(
                  searchText
                ) ||
              customer.email
                .toLowerCase()
                .includes(
                  searchText
                ) ||
              customer.phone
                .toLowerCase()
                .includes(
                  searchText
                ) ||
              customer.country
                .toLowerCase()
                .includes(
                  searchText
                ) ||
              customer.status
                .toLowerCase()
                .includes(
                  searchText
                ) ||
              customer.customerId
                .toLowerCase()
                .includes(
                  searchText
                );

            const matchesStatus =
              statusFilter === "All" ||
              customer.status ===
                statusFilter;

            const matchesCountry =
              countryFilter === "All" ||
              customer.country ===
                countryFilter;

            return (
              matchesSearch &&
              matchesStatus &&
              matchesCountry
            );
          }
        );

      return [...result].sort(
        (a, b) => {
          let comparison = 0;

          switch (sortField) {
            case "id":
              comparison =
                a.id - b.id;
              break;

            case "fullName":
              comparison =
                a.fullName.localeCompare(
                  b.fullName
                );
              break;

            case "email":
              comparison =
                a.email.localeCompare(
                  b.email
                );
              break;

            case "phone":
              comparison =
                a.phone.localeCompare(
                  b.phone
                );
              break;

            case "country":
              comparison =
                a.country.localeCompare(
                  b.country
                );
              break;

            case "status":
              comparison =
                a.status.localeCompare(
                  b.status
                );
              break;
          }

          return sortDirection ===
            "asc"
            ? comparison
            : -comparison;
        }
      );
    }, [
      customers,
      search,
      statusFilter,
      countryFilter,
      sortField,
      sortDirection,
    ]);

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCountryFilter("All");
  };

  /* =====================================================
     LINKED PASSPORT
  ===================================================== */

  const linkedPassport =
    viewCustomer
      ? getLinkedPassport(
          viewCustomer
        )
      : null;

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="customer-page">

      {/* =================================================
          CUSTOMER TICKET VIEW MODAL
      ================================================= */}

      {showCustomerTicketView &&
        selectedCustomerTicket && (
          <div
            className="customer-ticket-view-overlay"
            onClick={(event) => {
              if (
                event.target ===
                event.currentTarget
              ) {
                closeCustomerTicketView();
              }
            }}
          >

            <div className="customer-ticket-view-modal">

              {/* HEADER */}

              <div className="customer-ticket-view-header">

                <div>
                  <span>
                    Airline Ticket
                  </span>

                  <h2>
                    🎫 Ticket Details
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={
                    closeCustomerTicketView
                  }
                >
                  ✕
                </button>

              </div>

              {/* BODY */}

              <div className="customer-ticket-view-body">

                {/* TICKET NUMBER */}

                <div className="customer-ticket-view-number">

                  <span>
                    Ticket Number
                  </span>

                  <strong>
                    {selectedCustomerTicket.ticket_no ||
                      selectedCustomerTicket.ticketNo ||
                      "-"}
                  </strong>

                </div>

                {/* PASSENGER */}

                <div className="customer-ticket-view-section">

                  <h3>
                    Passenger Information
                  </h3>

                  <div className="customer-ticket-view-grid">

                    <div>
                      <span>
                        Passenger Name
                      </span>

                      <strong>
                        {selectedCustomerTicket.passenger_name ||
                          selectedCustomerTicket.passenger ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Passport Number
                      </span>

                      <strong>
                        {selectedCustomerTicket.passport_no ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Mobile Number
                      </span>

                      <strong>
                        {selectedCustomerTicket.mobile_no ||
                          selectedCustomerTicket.mobileNo ||
                          viewCustomer?.phone ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Email
                      </span>

                      <strong>
                        {selectedCustomerTicket.email ||
                          viewCustomer?.email ||
                          "-"}
                      </strong>
                    </div>

                  </div>

                </div>

                {/* FLIGHT */}

                <div className="customer-ticket-view-section">

                  <h3>
                    Flight Information
                  </h3>

                  <div className="customer-ticket-view-grid">

                    <div>
                      <span>
                        PNR
                      </span>

                      <strong>
                        {selectedCustomerTicket.pnr ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Airline
                      </span>

                      <strong>
                        {selectedCustomerTicket.airline ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        From
                      </span>

                      <strong>
                        {selectedCustomerTicket.from_city ||
                          selectedCustomerTicket.from ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        To
                      </span>

                      <strong>
                        {selectedCustomerTicket.to_city ||
                          selectedCustomerTicket.to ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Travel Date
                      </span>

                      <strong>
                        {selectedCustomerTicket.travel_date ||
                          selectedCustomerTicket.travelDate ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Trip Type
                      </span>

                      <strong>
                        {selectedCustomerTicket.trip_type ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Class
                      </span>

                      <strong>
                        {selectedCustomerTicket.travel_class ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Ticket Type
                      </span>

                      <strong>
                        {selectedCustomerTicket.ticket_type ||
                          "-"}
                      </strong>
                    </div>

                  </div>

                </div>

                {/* PAYMENT */}

                <div className="customer-ticket-view-section">

                  <h3>
                    Payment Information
                  </h3>

                  <div className="customer-ticket-view-grid">

                    <div>
                      <span>
                        Buying Price
                      </span>

                      <strong>
                        PKR{" "}
                        {Number(
                          selectedCustomerTicket.buying_price ||
                            0
                        ).toLocaleString()}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Selling Price
                      </span>

                      <strong>
                        PKR{" "}
                        {Number(
                          selectedCustomerTicket.selling_price ||
                            0
                        ).toLocaleString()}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Profit
                      </span>

                      <strong>
                        PKR{" "}
                        {Number(
                          selectedCustomerTicket.profit ||
                            0
                        ).toLocaleString()}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Payment Status
                      </span>

                      <strong>
                        {selectedCustomerTicket.payment_status ||
                          selectedCustomerTicket.paymentStatus ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Payment Method
                      </span>

                      <strong>
                        {selectedCustomerTicket.payment_method ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Status
                      </span>

                      <strong>
                        {selectedCustomerTicket.status ||
                          "-"}
                      </strong>
                    </div>

                  </div>

                </div>

                {/* REFUND */}

                <div className="customer-ticket-view-section">

                  <h3>
                    Refund Information
                  </h3>

                  <div className="customer-ticket-view-grid">

                    <div>
                      <span>
                        Refund Status
                      </span>

                      <strong>
                        {selectedCustomerTicket.refund_status ||
                          "No Refund"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Refund Amount
                      </span>

                      <strong>
                        PKR{" "}
                        {Number(
                          selectedCustomerTicket.refund_amount ||
                            0
                        ).toLocaleString()}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Refund Date
                      </span>

                      <strong>
                        {selectedCustomerTicket.refund_date ||
                          "-"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Refund Reason
                      </span>

                      <strong>
                        {selectedCustomerTicket.refund_reason ||
                          "-"}
                      </strong>
                    </div>

                  </div>

                </div>

                {/* REMARKS */}

                <div className="customer-ticket-view-section">

                  <h3>
                    Remarks
                  </h3>

                  <div className="customer-ticket-view-remarks">

                    {selectedCustomerTicket.remarks ||
                      "No remarks available."}

                  </div>

                </div>

              </div>

              {/* =================================================
                  FOOTER — IMPORTANT
              ================================================= */}

              <div className="customer-ticket-view-footer">

                <button
                  type="button"
                  onClick={
                    closeCustomerTicketView
                  }
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePrintTicketFromCustomer(
                      selectedCustomerTicket
                    )
                  }
                >
                  🖨️ Print
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleEditTicketFromCustomer(
                      selectedCustomerTicket
                    )
                  }
                >
                  ✏️ Edit
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleWhatsAppTicketFromCustomer(
                      selectedCustomerTicket
                    )
                  }
                >
                  💬 WhatsApp
                </button>

              </div>

            </div>

          </div>
        )}

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="customer-header">

        <div className="customer-header-left">

          <h1>
            Customers
          </h1>

          <p>
            Manage customer information,
            contact details and travel records.
          </p>

        </div>

        <button
          type="button"
          className="add-btn"
          onClick={
            handleAddCustomer
          }
        >
          + Add Customer
        </button>

      </div>

      {/* =================================================
          STAT CARDS
      ================================================= */}

      <div className="customer-stats">

        <div className="customer-stat-card">
          <span>
            👥 Total Customers
          </span>

          <strong>
            {totalCustomers}
          </strong>
        </div>

        <div className="customer-stat-card active">
          <span>
            ✓ Active
          </span>

          <strong>
            {activeCustomers}
          </strong>
        </div>

        <div className="customer-stat-card pending">
          <span>
            ⏳ Pending
          </span>

          <strong>
            {pendingCustomers}
          </strong>
        </div>

        <div className="customer-stat-card inactive">
          <span>
            ○ Inactive
          </span>

          <strong>
            {inactiveCustomers}
          </strong>
        </div>

      </div>

      {/* =================================================
          TOOLBAR
      ================================================= */}

      <div className="customer-toolbar">

        <div className="customer-search-wrapper">

          <span className="customer-search-icon">
            🔍
          </span>

          <input
            type="text"
            className="search-box"
            placeholder="Search customer, email, phone, country or ID..."
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
          />

          {search && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() =>
                setSearch("")
              }
            >
              ×
            </button>
          )}

        </div>

        <select
          className="customer-filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value as
                | "All"
                | CustomerStatus
            )
          }
        >
          <option value="All">
            All Status
          </option>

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

        <select
          className="customer-filter"
          value={countryFilter}
          onChange={(event) =>
            setCountryFilter(
              event.target.value
            )
          }
        >
          <option value="All">
            All Countries
          </option>

          {countryOptions.map(
            (country) => (
              <option
                key={country}
                value={country}
              >
                {country}
              </option>
            )
          )}
        </select>

        <button
          type="button"
          className="customer-reset-btn"
          onClick={
            resetFilters
          }
        >
          Reset
        </button>

        <div className="customer-result-count">
          Showing{" "}
          <strong>
            {filteredCustomers.length}
          </strong>{" "}
          of{" "}
          <strong>
            {customers.length}
          </strong>
        </div>

      </div>

      {/* =================================================
          TABLE
      ================================================= */}

      <div className="customer-table-wrapper">

        <table className="customer-table">

          <thead>
            <tr>

              <th
                onClick={() =>
                  handleSort("id")
                }
              >
                ID{" "}
                <span>
                  {getSortIcon("id")}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "fullName"
                  )
                }
              >
                Customer{" "}
                <span>
                  {getSortIcon(
                    "fullName"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort("email")
                }
              >
                Email{" "}
                <span>
                  {getSortIcon(
                    "email"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort("phone")
                }
              >
                Phone{" "}
                <span>
                  {getSortIcon(
                    "phone"
                  )}
                </span>
              </th>

              <th
                onClick={() =>
                  handleSort(
                    "country"
                  )
                }
              >
                Country{" "}
                <span>
                  {getSortIcon(
                    "country"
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

              <th>
                Actions
              </th>

            </tr>
          </thead>

          <tbody>

            {filteredCustomers.length ===
            0 ? (
              <tr>

                <td
                  colSpan={7}
                  className="customer-empty"
                >

                  <div className="customer-empty-content">

                    <div className="customer-empty-icon">
                      👤
                    </div>

                    <strong>
                      No Customers Found
                    </strong>

                    <span>
                      Try changing your
                      search or filters.
                    </span>

                    <button
                      type="button"
                      className="empty-add-btn"
                      onClick={
                        handleAddCustomer
                      }
                    >
                      + Add Customer
                    </button>

                  </div>

                </td>

              </tr>
            ) : (
              filteredCustomers.map(
                (customer) => (
                  <tr
                    key={
                      customer.id
                    }
                  >

                    <td>
                      <span className="customer-id">
                        {`CUS-${String(
                          customer.id
                        ).padStart(
                          4,
                          "0"
                        )}`}
                      </span>
                    </td>

                    <td>

                      <div className="customer-name-cell">

                        <div className="customer-avatar">

                          {customer.photo ? (
                            <img
                              src={
                                customer.photo
                              }
                              alt={
                                customer.fullName
                              }
                            />
                          ) : (
                            customer.fullName
                              .charAt(0)
                              .toUpperCase()
                          )}

                        </div>

                        <div className="customer-name-info">

                          <strong>
                            {
                              customer.fullName
                            }
                          </strong>

                          <span>
                            Customer
                          </span>

                        </div>

                      </div>

                    </td>

                    <td>
                      {
                        customer.email ||
                        "-"
                      }
                    </td>

                    <td>
                      {
                        customer.phone ||
                        "-"
                      }
                    </td>

                    <td>
                      {
                        customer.country ||
                        "-"
                      }
                    </td>

                    <td>

                      <span
                        className={
                          customer.status ===
                          "Active"
                            ? "status-active"
                            : customer.status ===
                              "Pending"
                            ? "status-pending"
                            : "status-inactive"
                        }
                      >

                        <span className="status-dot" />

                        {
                          customer.status
                        }

                      </span>

                    </td>

                    <td>

                      <div className="customer-actions">

                        <button
                          type="button"
                          className="view-btn"
                          title="View Customer"
                          onClick={() =>
                            handleViewCustomer(
                              customer
                            )
                          }
                        >
                          👁
                        </button>

                        <button
                          type="button"
                          className="edit-btn"
                          title="Edit Customer"
                          onClick={() =>
                            handleEditCustomer(
                              customer
                            )
                          }
                        >
                          ✏️
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          title="Delete Customer"
                          onClick={() =>
                            handleDeleteCustomer(
                              customer
                            )
                          }
                        >
                          🗑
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
          ADD / EDIT CUSTOMER MODAL
      ================================================= */}

      {showForm && (
        <div
          className="customer-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              handleCloseForm();
            }
          }}
        >

          <div className="customer-form-modal">

            <div className="customer-modal-header">

              <div className="customer-modal-title">

                <div className="customer-modal-avatar">

                  {formData.photo ? (
                    <img
                      src={
                        formData.photo
                      }
                      alt="Customer"
                    />
                  ) : (
                    formData.fullName
                      ? formData.fullName
                          .charAt(0)
                          .toUpperCase()
                      : "👤"
                  )}

                </div>

                <div>

                  <h2>
                    {editingCustomer
                      ? "Edit Customer"
                      : "Add New Customer"}
                  </h2>

                  <p>
                    {editingCustomer
                      ? "Update customer information"
                      : "Create a new customer record"}
                  </p>

                </div>

              </div>

              <button
                type="button"
                className="customer-close-btn"
                onClick={
                  handleCloseForm
                }
              >
                ×
              </button>

            </div>

            <div className="customer-form-body">

              <div className="customer-photo-section">

                <div className="customer-photo-preview">

                  {formData.photo ? (
                    <img
                      src={
                        formData.photo
                      }
                      alt="Customer"
                    />
                  ) : (
                    <span>
                      👤
                    </span>
                  )}

                </div>

                <div className="customer-photo-content">

                  <strong>
                    Customer Photo
                  </strong>

                  <span>
                    JPG, PNG or WEBP — Max 2 MB
                  </span>

                  <label className="customer-upload-btn">

                    Choose Photo

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={
                        handlePhotoChange
                      }
                    />

                  </label>

                  {formData.photo && (
                    <button
                      type="button"
                      className="remove-photo-btn"
                      onClick={() =>
                        updateField(
                          "photo",
                          ""
                        )
                      }
                    >
                      Remove Photo
                    </button>
                  )}

                </div>

              </div>

              <div className="customer-form-section">

                <h3>
                  Personal Information
                </h3>

                <div className="customer-form-grid">

                  <div className="customer-form-group">

                    <label>
                      Full Name *
                    </label>

                    <input
                      type="text"
                      value={
                        formData.fullName
                      }
                      placeholder="Enter full name"
                      onChange={(event) =>
                        updateField(
                          "fullName",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Gender
                    </label>

                    <select
                      value={
                        formData.gender
                      }
                      onChange={(event) =>
                        updateField(
                          "gender",
                          event.target.value
                        )
                      }
                    >

                      <option value="">
                        Select Gender
                      </option>

                      <option value="Male">
                        Male
                      </option>

                      <option value="Female">
                        Female
                      </option>

                      <option value="Other">
                        Other
                      </option>

                    </select>

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Date of Birth
                    </label>

                    <input
                      type="date"
                      value={
                        formData.dateOfBirth
                      }
                      onChange={(event) =>
                        updateField(
                          "dateOfBirth",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      CNIC
                    </label>

                    <input
                      type="text"
                      maxLength={15}
                      placeholder="XXXXX-XXXXXXX-X"
                      value={
                        formData.cnic
                      }
                      onChange={(event) =>
                        updateField(
                          "cnic",
                          event.target.value
                        )
                      }
                    />

                  </div>

                </div>

              </div>

              <div className="customer-form-section">

                <h3>
                  Contact Information
                </h3>

                <div className="customer-form-grid">

                  <div className="customer-form-group">

                    <label>
                      Email *
                    </label>

                    <input
                      type="email"
                      placeholder="customer@email.com"
                      value={
                        formData.email
                      }
                      onChange={(event) =>
                        updateField(
                          "email",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Phone *
                    </label>

                    <input
                      type="text"
                      maxLength={11}
                      placeholder="03001234567"
                      value={
                        formData.phone
                      }
                      onChange={(event) =>
                        updateField(
                          "phone",
                          event.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Country *
                    </label>

                    <input
                      type="text"
                      placeholder="Enter country"
                      value={
                        formData.country
                      }
                      onChange={(event) =>
                        updateField(
                          "country",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      City
                    </label>

                    <input
                      type="text"
                      placeholder="Enter city"
                      value={
                        formData.city
                      }
                      onChange={(event) =>
                        updateField(
                          "city",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group customer-form-full">

                    <label>
                      Address
                    </label>

                    <textarea
                      rows={3}
                      placeholder="Enter complete address"
                      value={
                        formData.address
                      }
                      onChange={(event) =>
                        updateField(
                          "address",
                          event.target.value
                        )
                      }
                    />

                  </div>

                </div>

              </div>

              <div className="customer-form-section">

                <h3>
                  Travel Information
                </h3>

                <div className="customer-form-grid">

                  <div className="customer-form-group">

                    <label>
                      Passport Number
                    </label>

                    <input
                      type="text"
                      placeholder="Passport number"
                      value={
                        formData.passportNumber
                      }
                      onChange={(event) =>
                        updateField(
                          "passportNumber",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Passport Issue Date
                    </label>

                    <input
                      type="date"
                      value={
                        formData.passportIssueDate
                      }
                      onChange={(event) =>
                        updateField(
                          "passportIssueDate",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Passport Expiry Date
                    </label>

                    <input
                      type="date"
                      value={
                        formData.passportExpiryDate
                      }
                      onChange={(event) =>
                        updateField(
                          "passportExpiryDate",
                          event.target.value
                        )
                      }
                    />

                  </div>

                  <div className="customer-form-group">

                    <label>
                      Visa Type
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. Visit Visa"
                      value={
                        formData.visaType
                      }
                      onChange={(event) =>
                        updateField(
                          "visaType",
                          event.target.value
                        )
                      }
                    />

                  </div>

                </div>

              </div>

              <div className="customer-form-section">

                <h3>
                  Customer Status
                </h3>

                <div className="customer-status-options">

                  {(
                    [
                      "Active",
                      "Pending",
                      "Inactive",
                    ] as CustomerStatus[]
                  ).map((status) => (
                    <label key={status}>

                      <input
                        type="radio"
                        name="customer-status"
                        checked={
                          formData.status ===
                          status
                        }
                        onChange={() =>
                          setFormData(
                            (current) => ({
                              ...current,
                              status,
                            })
                          )
                        }
                      />

                      <span>
                        {status}
                      </span>

                    </label>
                  ))}

                </div>

              </div>

              <div className="customer-form-section">

                <h3>
                  Notes
                </h3>

                <textarea
                  rows={4}
                  placeholder="Additional customer notes..."
                  value={
                    formData.notes
                  }
                  onChange={(event) =>
                    updateField(
                      "notes",
                      event.target.value
                    )
                  }
                />

              </div>

            </div>

            <div className="customer-modal-footer">

              <button
                type="button"
                className="customer-modal-close"
                onClick={
                  handleCloseForm
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="customer-modal-edit"
                onClick={
                  handleSaveCustomer
                }
              >
                {editingCustomer
                  ? "Update Customer"
                  : "Save Customer"}
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =================================================
          VIEW CUSTOMER MODAL
      ================================================= */}

      {viewCustomer && (
        <div
          className="customer-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setViewCustomer(null);
            }
          }}
        >

          <div className="customer-view-modal">

            <div className="customer-modal-header">

              <div className="customer-modal-title">

                <div className="customer-modal-avatar">

                  {viewCustomer.photo ? (
                    <img
                      src={
                        viewCustomer.photo
                      }
                      alt={
                        viewCustomer.fullName
                      }
                    />
                  ) : (
                    viewCustomer.fullName
                      .charAt(0)
                      .toUpperCase()
                  )}

                </div>

                <div>

                  <h2>
                    Customer Details
                  </h2>

                  <p>
                    {`CUS-${String(
                      viewCustomer.id
                    ).padStart(
                      4,
                      "0"
                    )}`}
                  </p>

                </div>

              </div>

              <button
                type="button"
                className="customer-close-btn"
                onClick={() =>
                  setViewCustomer(null)
                }
              >
                ×
              </button>

            </div>

            <div className="customer-view-body">

              {/* TICKET HISTORY */}

              <div className="customer-view-section">

                <h3>
                  Ticket History
                </h3>

                <div className="customer-ticket-summary">

                  <div className="customer-ticket-stat">

                    <span>
                      Total Tickets
                    </span>

                    <strong>
                      {
                        customerTickets.length
                      }
                    </strong>

                  </div>

                  <div className="customer-ticket-stat">

                    <span>
                      Total Selling
                    </span>

                    <strong>
                      PKR{" "}
                      {customerTickets
                        .reduce(
                          (
                            sum,
                            ticket
                          ) =>
                            sum +
                            Number(
                              ticket.selling_price ??
                                0
                            ),
                          0
                        )
                        .toLocaleString()}
                    </strong>

                  </div>

                  <div className="customer-ticket-stat">

                    <span>
                      Total Profit
                    </span>

                    <strong>
                      PKR{" "}
                      {customerTickets
                        .reduce(
                          (
                            sum,
                            ticket
                          ) =>
                            sum +
                            Number(
                              ticket.profit ??
                                0
                            ),
                          0
                        )
                        .toLocaleString()}
                    </strong>

                  </div>

                </div>

                {customerTickets.length ===
                0 ? (
                  <div className="customer-no-tickets">
                    No tickets found for this customer.
                  </div>
                ) : (
                  <div className="customer-ticket-history">

                    {customerTickets.map(
                      (ticket) => (
                        <div
                          className="customer-ticket-card"
                          key={
                            ticket.id
                          }
                        >

                          <div className="customer-ticket-top">

                            <strong>
                              {
                                ticket.ticket_no ||
                                ticket.ticketNo ||
                                "-"
                              }
                            </strong>

                            <span
                              className={
                                ticket.status ===
                                "Booked"
                                  ? "ticket-status-booked"
                                  : ticket.status ===
                                    "Cancelled"
                                  ? "ticket-status-cancelled"
                                  : "ticket-status-pending"
                              }
                            >
                              {
                                ticket.status ||
                                "-"
                              }
                            </span>

                          </div>

                          <div className="customer-ticket-info">

                            <div>
                              <span>
                                PNR
                              </span>

                              <strong>
                                {
                                  ticket.pnr ||
                                  "-"
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                Airline
                              </span>

                              <strong>
                                {
                                  ticket.airline ||
                                  "-"
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                Route
                              </span>

                              <strong>
                                {
                                  ticket.from_city ||
                                  ticket.from ||
                                  "-"
                                }
                                {" → "}
                                {
                                  ticket.to_city ||
                                  ticket.to ||
                                  "-"
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                Travel Date
                              </span>

                              <strong>
                                {
                                  ticket.travel_date ||
                                  ticket.travelDate ||
                                  "-"
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                Selling
                              </span>

                              <strong>
                                PKR{" "}
                                {Number(
                                  ticket.selling_price ??
                                    0
                                ).toLocaleString()}
                              </strong>
                            </div>

                            <div>
                              <span>
                                Payment
                              </span>

                              <strong>
                                {
                                  ticket.payment_status ||
                                  ticket.paymentStatus ||
                                  "-"
                                }
                              </strong>
                            </div>

                          </div>

                          {/* =================================================
                              TICKET ACTION BUTTONS
                          ================================================= */}

                          <div
                            className="customer-ticket-actions"
                            style={{
                              display:
                                "flex",
                              gap:
                                "8px",
                              marginTop:
                                "15px",
                              flexWrap:
                                "wrap",
                            }}
                          >

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCustomerTicket(
                                  ticket
                                );

                                setShowCustomerTicketView(
                                  true
                                );
                              }}
                            >
                              👁 View
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleEditTicketFromCustomer(
                                  ticket
                                )
                              }
                            >
                              ✏️ Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handlePrintTicketFromCustomer(
                                  ticket
                                )
                              }
                            >
                              🖨️ Print
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleWhatsAppTicketFromCustomer(
                                  ticket
                                )
                              }
                            >
                              💬 WhatsApp
                            </button>

                          </div>

                        </div>
                      )
                    )}

                  </div>
                )}

              </div>

              {/* CONTACT */}

              <div className="customer-view-section">

                <h3>
                  Contact Information
                </h3>

                <div className="customer-view-grid">

                  <div className="customer-detail-item">
                    <span>
                      Email
                    </span>

                    <strong>
                      {
                        viewCustomer.email ||
                        "-"
                      }
                    </strong>
                  </div>

                  <div className="customer-detail-item">
                    <span>
                      Phone
                    </span>

                    <strong>
                      {
                        viewCustomer.phone ||
                        "-"
                      }
                    </strong>
                  </div>

                  <div className="customer-detail-item">
                    <span>
                      Country
                    </span>

                    <strong>
                      {
                        viewCustomer.country ||
                        "-"
                      }
                    </strong>
                  </div>

                  <div className="customer-detail-item">
                    <span>
                      City
                    </span>

                    <strong>
                      {
                        viewCustomer.city ||
                        "-"
                      }
                    </strong>
                  </div>

                  <div className="customer-detail-item customer-detail-full">

                    <span>
                      Address
                    </span>

                    <strong>
                      {
                        viewCustomer.address ||
                        "-"
                      }
                    </strong>

                  </div>

                </div>

              </div>

              {/* TRAVEL */}

              <div className="customer-view-section">

                <h3>
                  Travel Information
                </h3>

                <div className="customer-view-grid">

                  <div className="customer-detail-item">

                    <span>
                      Passport Number
                    </span>

                    <strong>
                      {
                        viewCustomer.passportNumber ||
                        "-"
                      }
                    </strong>

                  </div>

                  <div className="customer-detail-item">

                    <span>
                      Nationality
                    </span>

                    <strong>
                      {
                        linkedPassport?.nationality ||
                        "-"
                      }
                    </strong>

                  </div>

                  <div className="customer-detail-item">

                    <span>
                      Passport Issue Date
                    </span>

                    <strong>
                      {
                        linkedPassport?.issueDate ||
                        viewCustomer.passportIssueDate ||
                        "-"
                      }
                    </strong>

                  </div>

                  <div className="customer-detail-item">

                    <span>
                      Passport Expiry Date
                    </span>

                    <strong>
                      {
                        linkedPassport?.expiryDate ||
                        viewCustomer.passportExpiryDate ||
                        "-"
                      }
                    </strong>

                  </div>

                  <div className="customer-detail-item">

                    <span>
                      Passport Status
                    </span>

                    <strong>
                      {
                        linkedPassport?.expiryStatus ||
                        "-"
                      }
                    </strong>

                  </div>

                  <div className="customer-detail-item">

                    <span>
                      Visa Type
                    </span>

                    <strong>
                      {
                        viewCustomer.visaType ||
                        "-"
                      }
                    </strong>

                  </div>

                </div>

              </div>

              {/* STATUS */}

              <div className="customer-view-section">

                <h3>
                  Status
                </h3>

                <span
                  className={
                    viewCustomer.status ===
                    "Active"
                      ? "status-active"
                      : viewCustomer.status ===
                        "Pending"
                      ? "status-pending"
                      : "status-inactive"
                  }
                >

                  <span className="status-dot" />

                  {
                    viewCustomer.status
                  }

                </span>

              </div>

              {/* NOTES */}

              {viewCustomer.notes && (
                <div className="customer-view-section">

                  <h3>
                    Notes
                  </h3>

                  <div className="customer-notes">
                    {
                      viewCustomer.notes
                    }
                  </div>

                </div>
              )}

            </div>

            <div className="customer-modal-footer">

              <button
                type="button"
                className="customer-modal-close"
                onClick={() =>
                  setViewCustomer(null)
                }
              >
                Close
              </button>

              <button
                type="button"
                className="customer-modal-edit"
                onClick={() => {
                  const customer =
                    viewCustomer;

                  setViewCustomer(
                    null
                  );

                  handleEditCustomer(
                    customer
                  );
                }}
              >
                ✏️ Edit Customer
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {deleteCustomer && (
        <div
          className="customer-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              handleCancelDelete();
            }
          }}
        >

          <div className="customer-delete-modal">

            <div className="delete-icon">
              🗑
            </div>

            <h2>
              Delete Customer?
            </h2>

            <p>
              Are you sure you want to
              delete{" "}
              <strong>
                {
                  deleteCustomer.fullName
                }
              </strong>
              ?
            </p>

            <span className="delete-warning">
              This action cannot be undone.
            </span>

            <div className="customer-delete-actions">

              <button
                type="button"
                className="cancel-delete-btn"
                onClick={
                  handleCancelDelete
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete-btn"
                onClick={
                  handleConfirmDelete
                }
              >
                Delete Customer
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}