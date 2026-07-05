import type { Customer } from "./Customer";

type Props = {
  customers: Customer[];
};

export default function CustomerTable({ customers }: Props) {
  return (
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

        {customers.map((customer, index) => (

          <tr key={customer.id}>

            <td>{index + 1}</td>

            <td>{customer.fullName}</td>

            <td>{customer.email}</td>

            <td>{customer.phone}</td>

            <td>{customer.country}</td>

            <td>{customer.status}</td>

          </tr>

        ))}

      </tbody>

    </table>
  );
}