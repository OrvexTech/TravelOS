
import "./Customers.css";
import { useState } from "react";
import CustomerForm from "./CustomerForm";

export default function Customers() {

  const [showForm, setShowForm] = useState(false);

  return (
    <div className="customer-page">

      <div className="customer-header">

        <h2>Customers</h2>

        <button
          className="add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          + Add Customer
        </button>

      </div>

      {showForm && (
  <CustomerForm
    onClose={() => setShowForm(false)}
  />
)}

      <input
        type="text"
        placeholder="Search Customer..."
        className="search-box"
      />

      <table className="customer-table">

        <thead>

          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Country</th>
            <th>Status</th>
          </tr>

        </thead>

        <tbody>

          <tr>
            <td>1</td>
            <td>Ali Khan</td>
            <td>ali@gmail.com</td>
            <td>03001234567</td>
            <td>Canada</td>
            <td>Active</td>
          </tr>

          <tr>
            <td>2</td>
            <td>Ahmed Ali</td>
            <td>ahmed@gmail.com</td>
            <td>03111234567</td>
            <td>UK</td>
            <td>Active</td>
          </tr>

          <tr>
            <td>3</td>
            <td>Usman</td>
            <td>usman@gmail.com</td>
            <td>03221234567</td>
            <td>UAE</td>
            <td>Pending</td>
          </tr>

        </tbody>

      </table>

    </div>
  );
}