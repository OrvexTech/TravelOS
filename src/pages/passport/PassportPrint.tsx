import { useEffect } from "react";
import type { PassportRecord } from "./Passport";
import "./PassportPrint.css";

type Props = {
  passport: PassportRecord;
  onClose: () => void;
};

export default function PassportPrint({
  passport,
  onClose,
}: Props) {
  useEffect(() => {
    const printWindow = window.open(
      "",
      "_blank",
      "width=1200,height=900"
    );

    if (!printWindow) {
      onClose();
      return;
    }

    const safe = (value: unknown) => {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return "-";
      }

      return String(value);
    };

    const expiryStatus =
      passport.expiryStatus;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
          <title>
            Passport Report - ${safe(
              passport.passportId
            )}
          </title>

          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 30px;
              color: #222;
            }

            .report {
              max-width: 1000px;
              margin: auto;
            }

            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 3px solid #2563eb;
              padding-bottom: 18px;
              margin-bottom: 25px;
            }

            .company h1 {
              margin: 0;
              font-size: 25px;
            }

            .company p {
              margin: 5px 0 0;
              color: #666;
            }

            .title {
              text-align: right;
            }

            .title h2 {
              margin: 0;
              font-size: 22px;
            }

            .section {
              margin-bottom: 22px;
            }

            .section-title {
              background: #2563eb;
              color: white;
              padding: 10px 14px;
              font-size: 16px;
              font-weight: bold;
              margin-bottom: 10px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
            }

            td {
              border: 1px solid #ddd;
              padding: 10px;
              font-size: 14px;
            }

            .label {
              background: #f4f6f8;
              font-weight: bold;
              width: 22%;
            }

            .status {
              font-weight: bold;
            }

            .warning {
              color: #b45309;
            }

            .expired {
              color: #dc2626;
            }

            .normal {
              color: #15803d;
            }

            .footer {
              margin-top: 40px;
              padding-top: 15px;
              border-top: 1px solid #ddd;
              text-align: center;
              color: #666;
              font-size: 12px;
            }

            @media print {
              body {
                padding: 15px;
              }
            }
          </style>
        </head>

        <body>
          <div class="report">

            <div class="header">

              <div class="company">
                <h1>
                  AMYRA TRAVEL & TOURS
                </h1>

                <p>
                  TravelOS CRM
                </p>

                <p>
                  Karachi • Pakistan
                </p>
              </div>

              <div class="title">
                <h2>
                  PASSPORT REPORT
                </h2>

                <p>
                  ${safe(passport.passportId)}
                </p>
              </div>

            </div>

            <div class="section">

              <div class="section-title">
                Passport Information
              </div>

              <table>

                <tr>
                  <td class="label">
                    Passport Number
                  </td>

                  <td>
                    ${safe(
                      passport.passportNumber
                    )}
                  </td>

                  <td class="label">
                    Customer Name
                  </td>

                  <td>
                    ${safe(
                      passport.customerName
                    )}
                  </td>
                </tr>

                <tr>
                  <td class="label">
                    Nationality
                  </td>

                  <td>
                    ${safe(
                      passport.nationality
                    )}
                  </td>

                  <td class="label">
                    Gender
                  </td>

                  <td>
                    ${safe(passport.gender)}
                  </td>
                </tr>

                <tr>
                  <td class="label">
                    Date of Birth
                  </td>

                  <td>
                    ${safe(
                      passport.dateOfBirth
                    )}
                  </td>

                  <td class="label">
                    Issue Date
                  </td>

                  <td>
                    ${safe(
                      passport.issueDate
                    )}
                  </td>
                </tr>

                <tr>
                  <td class="label">
                    Expiry Date
                  </td>

                  <td>
                    ${safe(
                      passport.expiryDate
                    )}
                  </td>

                  <td class="label">
                    Status
                  </td>

                  <td
                    class="status ${
                      expiryStatus ===
                      "Expired"
                        ? "expired"
                        : expiryStatus ===
                          "Expiring Soon"
                        ? "warning"
                        : "normal"
                    }"
                  >
                    ${safe(expiryStatus)}
                  </td>
                </tr>

              </table>

            </div>

            <div class="section">

              <div class="section-title">
                Customer Information
              </div>

              <table>

                <tr>
                  <td class="label">
                    CNIC
                  </td>

                  <td>
                    ${safe(passport.cnic)}
                  </td>

                  <td class="label">
                    Mobile
                  </td>

                  <td>
                    ${safe(passport.mobile)}
                  </td>
                </tr>

                <tr>
                  <td class="label">
                    Email
                  </td>

                  <td colspan="3">
                    ${safe(passport.email)}
                  </td>
                </tr>

                <tr>
                  <td class="label">
                    Address
                  </td>

                  <td colspan="3">
                    ${safe("-")}
                  </td>
                </tr>

              </table>

            </div>

            <div class="section">

              <div class="section-title">
                Record Information
              </div>

              <table>

                <tr>
                  <td class="label">
                    Created Date
                  </td>

                  <td>
                    ${safe(
                      passport.createdDate
                    )}
                  </td>

                  <td class="label">
                    Updated Date
                  </td>

                  <td>
                    ${safe(
                      passport.updatedDate
                    )}
                  </td>
                </tr>

              </table>

            </div>

            <div class="footer">
              <strong>
                AMYRA TRAVEL & TOURS
              </strong>

              <br />

              Professional Travel Management System

              <br />

              This report is automatically
              generated by TravelOS CRM.
            </div>

          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    const printTimer =
      window.setTimeout(() => {
        printWindow.print();

        window.setTimeout(() => {
          printWindow.close();
          onClose();
        }, 500);
      }, 500);

    return () => {
      window.clearTimeout(printTimer);
    };
  }, [passport, onClose]);

  return null;
}