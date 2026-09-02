import "./InvoiceView.css";

type InvoiceItem = {
  id?: number | string;
  type?: "Ticket" | "Visa" | string;
  description?: string;
  passengerName?: string;
  passportNumber?: string;
  airline?: string;
  route?: string;
  travelDate?: string;
  visaType?: string;
  quantity?: number;
  unitPrice?: number;
  amount?: number;
  notes?: string;
};

export type Invoice = {
  id: number | string;
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;

  customerId?: number | string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerCountry?: string;

  items?: InvoiceItem[];

  subtotal?: number;
  discount?: number;
  tax?: number;
  total?: number;

  paidAmount?: number;
  balance?: number;

  paymentStatus?:
    | "Paid"
    | "Partial Paid"
    | "Unpaid"
    | "Pending"
    | string;

  paymentMethod?: string;
  currency?: string;

  notes?: string;
};

type InvoiceViewProps = {
  invoice: Invoice | null;
  onClose: () => void;
  onEdit?: (invoice: Invoice) => void;
};

const formatMoney = (
  value: number | undefined,
  currency = "PKR"
) => {
  const amount = Number(value || 0);

  return `${currency} ${amount.toLocaleString(
    "en-PK",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }
  )}`;
};

const formatDate = (
  value?: string
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const getItemAmount = (
  item: InvoiceItem
) => {
  if (
    typeof item.amount === "number"
  ) {
    return item.amount;
  }

  return (
    Number(item.quantity || 1) *
    Number(item.unitPrice || 0)
  );
};

const getStatusClass = (
  status?: string
) => {
  const normalized =
    String(status || "")
      .toLowerCase()
      .replace(/\s+/g, "");

  if (normalized === "paid") {
    return "invoice-view-status-paid";
  }

  if (
    normalized === "partialpaid" ||
    normalized === "partial"
  ) {
    return "invoice-view-status-partial";
  }

  if (normalized === "pending") {
    return "invoice-view-status-pending";
  }

  return "invoice-view-status-unpaid";
};

const getItemTypeClass = (
  type?: string
) => {
  return String(type || "")
    .toLowerCase()
    .includes("visa")
    ? "invoice-view-item-type-visa"
    : "invoice-view-item-type-ticket";
};

export default function InvoiceView({
  invoice,
  onClose,
  onEdit,
}: InvoiceViewProps) {
  if (!invoice) {
    return null;
  }

  const currency =
    invoice.currency || "PKR";

  const items =
    Array.isArray(invoice.items)
      ? invoice.items
      : [];

  const subtotal =
    typeof invoice.subtotal ===
    "number"
      ? invoice.subtotal
      : items.reduce(
          (total, item) =>
            total + getItemAmount(item),
          0
        );

  const discount =
    Number(invoice.discount || 0);

  const tax =
    Number(invoice.tax || 0);

  const total =
    typeof invoice.total === "number"
      ? invoice.total
      : Math.max(
          subtotal -
            discount +
            tax,
          0
        );

  const paidAmount =
    Number(invoice.paidAmount || 0);

  const calculatedBalance =
    Math.max(
      total - paidAmount,
      0
    );

  const balance =
    typeof invoice.balance ===
    "number"
      ? Math.max(
          invoice.balance,
          0
        )
      : calculatedBalance;

  const paymentStatus =
    invoice.paymentStatus ||
    (balance <= 0
      ? "Paid"
      : paidAmount > 0
      ? "Partial Paid"
      : "Unpaid");

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="invoice-view-overlay"
      onClick={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <div className="invoice-view-modal">

        {/* =================================================
            TOP HEADER
        ================================================= */}

        <div className="invoice-view-header">

          <div className="invoice-view-header-left">

            <div className="invoice-view-logo">
              TO
            </div>

            <div>
              <h2>
                Invoice
              </h2>

              <p>
                Customer billing
                document
              </p>
            </div>

          </div>

          <div className="invoice-view-header-actions">

            <button
              type="button"
              className="invoice-view-print-btn"
              onClick={
                handlePrint
              }
            >
              🖨 Print
            </button>

            {onEdit && (
              <button
                type="button"
                className="invoice-view-edit-btn"
                onClick={() =>
                  onEdit(invoice)
                }
              >
                ✏️ Edit
              </button>
            )}

            <button
              type="button"
              className="invoice-view-close-btn"
              onClick={onClose}
              aria-label="Close invoice"
            >
              ×
            </button>

          </div>

        </div>

        {/* =================================================
            INVOICE CONTENT
        ================================================= */}

        <div className="invoice-view-body">

          {/* =================================================
              INVOICE META
          ================================================= */}

          <div className="invoice-view-meta">

            <div className="invoice-view-meta-left">

              <span>
                Invoice Number
              </span>

              <strong>
                {invoice.invoiceNumber ||
                  `INV-${String(
                    invoice.id
                  ).padStart(
                    5,
                    "0"
                  )}`}
              </strong>

            </div>

            <div className="invoice-view-meta-item">

              <span>
                Invoice Date
              </span>

              <strong>
                {formatDate(
                  invoice.invoiceDate
                )}
              </strong>

            </div>

            <div className="invoice-view-meta-item">

              <span>
                Due Date
              </span>

              <strong>
                {formatDate(
                  invoice.dueDate
                )}
              </strong>

            </div>

            <div className="invoice-view-meta-item">

              <span>
                Payment Status
              </span>

              <strong
                className={
                  getStatusClass(
                    paymentStatus
                  )
                }
              >
                <span className="invoice-view-status-dot" />

                {paymentStatus}
              </strong>

            </div>

          </div>

          {/* =================================================
              CUSTOMER
          ================================================= */}

          <div className="invoice-view-customer-section">

            <div className="invoice-view-section-heading">
              Customer Information
            </div>

            <div className="invoice-view-customer-card">

              <div className="invoice-view-customer-avatar">
                {(
                  invoice.customerName ||
                  "C"
                )
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="invoice-view-customer-info">

                <strong>
                  {invoice.customerName ||
                    "Customer"}
                </strong>

                <div className="invoice-view-customer-details">

                  <span>
                    📧{" "}
                    {invoice.customerEmail ||
                      "-"}
                  </span>

                  <span>
                    📞{" "}
                    {invoice.customerPhone ||
                      "-"}
                  </span>

                  <span>
                    🌍{" "}
                    {invoice.customerCountry ||
                      "-"}
                  </span>

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              SERVICES
          ================================================= */}

          <div className="invoice-view-items-section">

            <div className="invoice-view-section-heading">
              Invoice Items
            </div>

            {items.length === 0 ? (

              <div className="invoice-view-no-items">
                No invoice items found.
              </div>

            ) : (

              <div className="invoice-view-items-table-wrapper">

                <table className="invoice-view-items-table">

                  <thead>

                    <tr>

                      <th>
                        #
                      </th>

                      <th>
                        Type
                      </th>

                      <th>
                        Description
                      </th>

                      <th>
                        Passenger
                      </th>

                      <th>
                        Details
                      </th>

                      <th className="invoice-view-align-right">
                        Qty
                      </th>

                      <th className="invoice-view-align-right">
                        Unit Price
                      </th>

                      <th className="invoice-view-align-right">
                        Amount
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {items.map(
                      (
                        item,
                        index
                      ) => (

                        <tr
                          key={
                            item.id ??
                            index
                          }
                        >

                          <td>
                            <span className="invoice-view-row-number">
                              {index +
                                1}
                            </span>
                          </td>

                          <td>

                            <span
                              className={`invoice-view-item-type ${getItemTypeClass(
                                item.type
                              )}`}
                            >
                              {item.type ||
                                "Service"}
                            </span>

                          </td>

                          <td>

                            <div className="invoice-view-description">

                              <strong>
                                {item.description ||
                                  item.visaType ||
                                  item.route ||
                                  "Service"}
                              </strong>

                              {item.notes && (
                                <span>
                                  {
                                    item.notes
                                  }
                                </span>
                              )}

                            </div>

                          </td>

                          <td>
                            {item.passengerName ||
                              "-"}
                          </td>

                          <td>

                            <div className="invoice-view-detail-stack">

                              {item.type ===
                                "Ticket" &&
                                item.airline && (
                                  <span>
                                    Airline:{" "}
                                    <strong>
                                      {
                                        item.airline
                                      }
                                    </strong>
                                  </span>
                                )}

                              {item.route && (
                                <span>
                                  Route:{" "}
                                  <strong>
                                    {
                                      item.route
                                    }
                                  </strong>
                                </span>
                              )}

                              {item.travelDate && (
                                <span>
                                  Travel:{" "}
                                  <strong>
                                    {formatDate(
                                      item.travelDate
                                    )}
                                  </strong>
                                </span>
                              )}

                              {item.passportNumber && (
                                <span>
                                  Passport:{" "}
                                  <strong>
                                    {
                                      item.passportNumber
                                    }
                                  </strong>
                                </span>
                              )}

                              {item.visaType && (
                                <span>
                                  Visa:{" "}
                                  <strong>
                                    {
                                      item.visaType
                                    }
                                  </strong>
                                </span>
                              )}

                              {!item.airline &&
                                !item.route &&
                                !item.travelDate &&
                                !item.passportNumber &&
                                !item.visaType && (
                                  <span>
                                    -
                                  </span>
                                )}

                            </div>

                          </td>

                          <td className="invoice-view-align-right">
                            {Number(
                              item.quantity ||
                                1
                            )}
                          </td>

                          <td className="invoice-view-align-right">
                            {formatMoney(
                              item.unitPrice ||
                                0,
                              currency
                            )}
                          </td>

                          <td className="invoice-view-align-right">

                            <strong>
                              {formatMoney(
                                getItemAmount(
                                  item
                                ),
                                currency
                              )}
                            </strong>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </div>

          {/* =================================================
              TOTALS
          ================================================= */}

          <div className="invoice-view-bottom-section">

            <div className="invoice-view-payment-info">

              <div className="invoice-view-section-heading">
                Payment Information
              </div>

              <div className="invoice-view-payment-grid">

                <div className="invoice-view-payment-card">

                  <span>
                    Payment Method
                  </span>

                  <strong>
                    {invoice.paymentMethod ||
                      "Not specified"}
                  </strong>

                </div>

                <div className="invoice-view-payment-card">

                  <span>
                    Payment Status
                  </span>

                  <strong
                    className={
                      getStatusClass(
                        paymentStatus
                      )
                    }
                  >
                    {paymentStatus}
                  </strong>

                </div>

                <div className="invoice-view-payment-card">

                  <span>
                    Paid Amount
                  </span>

                  <strong className="invoice-view-paid-amount">
                    {formatMoney(
                      paidAmount,
                      currency
                    )}
                  </strong>

                </div>

                <div className="invoice-view-payment-card">

                  <span>
                    Remaining Balance
                  </span>

                  <strong
                    className={
                      balance > 0
                        ? "invoice-view-balance-due"
                        : "invoice-view-paid-amount"
                    }
                  >
                    {formatMoney(
                      balance,
                      currency
                    )}
                  </strong>

                </div>

              </div>

            </div>

            <div className="invoice-view-summary">

              <div className="invoice-view-summary-row">

                <span>
                  Subtotal
                </span>

                <strong>
                  {formatMoney(
                    subtotal,
                    currency
                  )}
                </strong>

              </div>

              <div className="invoice-view-summary-row">

                <span>
                  Discount
                </span>

                <strong className="invoice-view-discount">
                  -{" "}
                  {formatMoney(
                    discount,
                    currency
                  )}
                </strong>

              </div>

              <div className="invoice-view-summary-row">

                <span>
                  Tax
                </span>

                <strong>
                  {formatMoney(
                    tax,
                    currency
                  )}
                </strong>

              </div>

              <div className="invoice-view-summary-divider" />

              <div className="invoice-view-summary-total">

                <span>
                  Grand Total
                </span>

                <strong>
                  {formatMoney(
                    total,
                    currency
                  )}
                </strong>

              </div>

            </div>

          </div>

          {/* =================================================
              NOTES
          ================================================= */}

          {invoice.notes && (
            <div className="invoice-view-notes-section">

              <div className="invoice-view-section-heading">
                Notes
              </div>

              <div className="invoice-view-notes">
                {invoice.notes}
              </div>

            </div>
          )}

          {/* =================================================
              TERMS
          ================================================= */}

          <div className="invoice-view-terms">

            <strong>
              Thank you for your business.
            </strong>

            <span>
              This invoice is generated
              for customer billing and
              office record purposes.
            </span>

          </div>

        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="invoice-view-footer">

          <div className="invoice-view-footer-left">

            <span>
              Invoice
            </span>

            <strong>
              {invoice.invoiceNumber ||
                `INV-${String(
                  invoice.id
                ).padStart(
                  5,
                  "0"
                )}`}
            </strong>

          </div>

          <div className="invoice-view-footer-actions">

            <button
              type="button"
              className="invoice-view-footer-close"
              onClick={onClose}
            >
              Close
            </button>

            <button
              type="button"
              className="invoice-view-footer-print"
              onClick={handlePrint}
            >
              🖨 Print Invoice
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}