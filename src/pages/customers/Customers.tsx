import "./Customers.css";
import { useEffect, useState } from "react";
import CustomerForm from "./CustomerForm";

type Customer = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  status: string;
};

export default function Customers() {

  const [showForm, setShowForm] = useState(false);
  
  const [search, setSearch] = useState("");
  const [editingCustomer, setEditingCustomer] =
  useState<Customer | null>(null);

  const [customers, setCustomers] = useState<Customer[]>(() => {

  const savedCustomers = localStorage.getItem("customers");

  if (savedCustomers) {

    return JSON.parse(savedCustomers);

  }

  return [
    {
      id: 1,
      fullName: "Ali Khan",
      email: "ali@gmail.com",
      phone: "03001234567",
      country: "Canada",
      status: "Active",
    },

    {
      id: 2,
      fullName: "Ahmed Ali",
      email: "ahmed@gmail.com",
      phone: "03111234567",
      country: "UK",
      status: "Active",
    },
    {
      id: 3,
      fullName: "Usman",
      email: "usman@gmail.com",
      phone: "03221234567",
      country: "UAE",
      status: "Pending",
    },
  ];
});
useEffect(() => {

  localStorage.setItem(
    "customers",
    JSON.stringify(customers)
  );

}, [customers]);
const handleEditCustomer = (customer: Customer) => {

  setEditingCustomer(customer);

  setShowForm(true);

};
const handleDeleteCustomer = (id: number) => {

  const confirmDelete = window.confirm(
    "Delete this customer?"
  );

  if (!confirmDelete) {
    return;
  }

  const updatedCustomers = customers.filter(
    (customer) => customer.id !== id
  );

  setCustomers(updatedCustomers);

  localStorage.setItem(
    "customers",
    JSON.stringify(updatedCustomers)
  );

};
  const handleAddCustomer = (customer: { 
    
    fullName: string;
    email: string;
    phone: string;
    country: string;
  }) => {
if (editingCustomer) {

  const updatedCustomers = customers.map((item) =>
    item.id === editingCustomer.id
      ? {
          ...item,
          fullName: customer.fullName,
          email: customer.email,
          phone: customer.phone,
          country: customer.country,
        }
      : item
  );

  setCustomers(updatedCustomers);

  localStorage.setItem(
    "customers",
    JSON.stringify(updatedCustomers)
  );

  setEditingCustomer(null);

  setShowForm(false);

  return;
}
    const newCustomer: Customer = {
      id: customers.length + 1,
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      country: customer.country,
      status: "Active",
    };

    const updatedCustomers = [...customers, newCustomer];

setCustomers(updatedCustomers);

localStorage.setItem(
  "customers",
  JSON.stringify(updatedCustomers)
);

    setShowForm(false);

  };

  return (
    <div className="customer-page">

      <div className="customer-header">

        <div>

  <h2>Customers</h2>

  <p
    style={{
      color: "#64748b",
      marginTop: "5px",
      fontSize: "14px",
    }}
  >
    Total Customers : {customers.length}
  </p>

</div>

        <button
          className="add-btn"
          onClick={() => setShowForm(true)}
        >
          + Add Customer
        </button>

      </div>

      {showForm && (
  <CustomerForm
    onClose={() => {
      setShowForm(false);
      setEditingCustomer(null);
    }}
    onSave={handleAddCustomer}
    customer={editingCustomer}
  />
)}

      <input
  type="text"
  placeholder="Search Customer..."
  className="search-box"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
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
            <th>Action</th>
          </tr>

        </thead>

        <tbody>

          {customers
  .filter((customer) => {
    const text = search.toLowerCase();

    return (
      customer.fullName.toLowerCase().includes(text) ||
      customer.email.toLowerCase().includes(text) ||
      customer.phone.includes(text) ||
      customer.country.toLowerCase().includes(text) ||
      customer.status.toLowerCase().includes(text)
    );
  })
  .map((customer) => (

            <tr key={customer.id}>

              <td>
  {`CUS-${String(customer.id).padStart(4, "0")}`}
</td>

              <td>{customer.fullName}</td>

              <td>{customer.email}</td>

              <td>{customer.phone}</td>

              <td>{customer.country}</td>

              <td>
  <span
    className={
      customer.status === "Active"
        ? "status-active"
        : customer.status === "Pending"
        ? "status-pending"
        : "status-rejected"
    }
  >
    {customer.status}
  </span>
</td>
              <td>

  <button
  className="edit-btn"
  onClick={() => handleEditCustomer(customer)}
>
  ✏️ Edit
</button>

  <button
  className="delete-btn"
  onClick={() => handleDeleteCustomer(customer.id)}
>
  🗑 Delete
</button>

</td>

            </tr>

          ))}

        </tbody>

      </table>
    </div>
  );
}