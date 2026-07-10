import PassportForm from "./PassportForm";
import "./Passport.css";
import { useState } from "react";

type Passport = {
  id: number;
  applicant: string;
  passportNo: string;
  country: string;
  issueDate: string;
  expiryDate: string;
  status: string;
  officer: string;
};

export default function Passport() {

  const [showForm, setShowForm] = useState(false);

  return (

    <div className="customer-page">

      <div className="customer-header">

        <div>

          <h2>Passport Management</h2>

          <p>Manage all passport records</p>

        </div>

        <button
          className="add-btn"
          onClick={() => setShowForm(true)}
        >
          + New Passport
        </button>
{showForm && (

  <PassportForm
    onClose={() => setShowForm(false)}
  />

)}
      </div>

      <input
        className="search-box"
        placeholder="Search Passport..."
      />

      <table className="customer-table">

        <thead>

          <tr>

            <th>ID</th>

            <th>Applicant</th>

            <th>Passport No</th>

            <th>Country</th>

            <th>Status</th>

            <th>Officer</th>

            <th>Action</th>

          </tr>

        </thead>

        <tbody>

          <tr>

            <td>PAS-0001</td>

            <td>Ali Khan</td>

            <td>AB123456</td>

            <td>Canada</td>

            <td>

              <span className="status-active">

                Valid

              </span>

            </td>

            <td>Waqar Ali</td>

            <td>

              <button className="edit-btn">

                ✏️ Edit

              </button>

              <button className="delete-btn">

                🗑 Delete

              </button>

            </td>

          </tr>

        </tbody>

      </table>

    </div>

  );

}