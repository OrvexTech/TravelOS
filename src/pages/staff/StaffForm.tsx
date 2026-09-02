import { useEffect, useState } from "react";
import type { Staff } from "./Staff";

type Props = {
  staff: Staff | null;
  onClose: () => void;
  onSave: (
    data: Omit<
      Staff,
      | "id"
      | "employeeId"
      | "createdDate"
      | "updatedDate"
      | "lastLogin"
      | "lastPasswordChange"
    >
  ) => void;
};

export default function StaffForm({
  staff,
  onClose,
  onSave,
}: Props) {

  const [form, setForm] = useState({
    fullName: "",
    fatherName: "",
    cnic: "",
    passport: "",
    gender: "",
    dob: "",
    mobile: "",
    email: "",
    address: "",
    designation: "",
    joiningDate: "",
    status: "Active",
    username: "",
    password: "",
    emailVerified: false,
    phoneVerified: false,
    cnicScan: "",
    passportScan: "",
  });

  useEffect(() => {

    if (staff) {

      setForm({
        fullName: staff.fullName,
        fatherName: staff.fatherName,
        cnic: staff.cnic,
        passport: staff.passport,
        gender: staff.gender,
        dob: staff.dob,
        mobile: staff.mobile,
        email: staff.email,
        address: staff.address,
        designation: staff.designation,
        joiningDate: staff.joiningDate,
        status: staff.status,
        username: staff.username,
        password: staff.password,
        emailVerified: staff.emailVerified,
        phoneVerified: staff.phoneVerified,
        cnicScan: staff.cnicScan,
        passportScan: staff.passportScan,
      });

    }

  }, [staff]);

  const updateField = (
    field: keyof typeof form,
    value: string | boolean
  ) => {

    setForm((current) => ({
      ...current,
      [field]: value,
    }));

  };

    const handleSubmit = () => {

    if (!form.fullName.trim()) {

      alert("Please enter staff full name.");

      return;

    }

    if (!form.designation.trim()) {

      alert("Please enter designation.");

      return;

    }

    if (!form.mobile.trim()) {

      alert("Please enter mobile number.");

      return;

    }

    if (!form.email.trim()) {

      alert("Please enter email address.");

      return;

    }

    onSave(form);

  };

  return (
    <div className="form-overlay">

      <div className="form-modal">

        <div className="form-header">

          <h2>
            {staff
              ? "Edit Staff"
              : "New Staff"}
          </h2>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        <div className="form-body">

          <div className="section-title">
            Staff Information
          </div>

          <div>
            <label>Full Name</label>

            <input
              type="text"
              value={form.fullName}
              onChange={(e) =>
                updateField(
                  "fullName",
                  e.target.value
                )
              }
              placeholder="Full Name"
            />
          </div>

          <div>
            <label>Father Name</label>

            <input
              type="text"
              value={form.fatherName}
              onChange={(e) =>
                updateField(
                  "fatherName",
                  e.target.value
                )
              }
              placeholder="Father Name"
            />
          </div>

          <div>
            <label>CNIC</label>

            <input
              type="text"
              value={form.cnic}
              onChange={(e) =>
                updateField(
                  "cnic",
                  e.target.value
                )
              }
              placeholder="Optional"
            />
          </div>

          <div>
            <label>Passport</label>

            <input
              type="text"
              value={form.passport}
              onChange={(e) =>
                updateField(
                  "passport",
                  e.target.value
                )
              }
              placeholder="Passport Number"
            />
          </div>

          <div>
            <label>Gender</label>

            <select
              value={form.gender}
              onChange={(e) =>
                updateField(
                  "gender",
                  e.target.value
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
            </select>
          </div>

          <div>
            <label>Date of Birth</label>

            <input
              type="date"
              value={form.dob}
              onChange={(e) =>
                updateField(
                  "dob",
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label>Mobile</label>

            <input
              type="tel"
              value={form.mobile}
              onChange={(e) =>
                updateField(
                  "mobile",
                  e.target.value
                )
              }
              placeholder="03XX-XXXXXXX"
            />
          </div>

          <div>
            <label>Email</label>

            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                updateField(
                  "email",
                  e.target.value
                )
              }
              placeholder="staff@example.com"
            />
          </div>

                    <div>
            <label>Address</label>

            <textarea
              value={form.address}
              onChange={(e) =>
                updateField(
                  "address",
                  e.target.value
                )
              }
              placeholder="Current Address"
              rows={3}
            />
          </div>

          <div className="section-title">
            Office Information
          </div>

          <div>
            <label>Designation</label>

            <input
              type="text"
              value={form.designation}
              onChange={(e) =>
                updateField(
                  "designation",
                  e.target.value
                )
              }
              placeholder="Designation"
            />
          </div>

          <div>
            <label>Joining Date</label>

            <input
              type="date"
              value={form.joiningDate}
              onChange={(e) =>
                updateField(
                  "joiningDate",
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label>Status</label>

            <select
              value={form.status}
              onChange={(e) =>
                updateField(
                  "status",
                  e.target.value
                )
              }
            >
              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>
            </select>
          </div>

          <div className="section-title">
            Login Access
          </div>

          <div>
            <label>Username</label>

            <input
              type="text"
              value={form.username}
              onChange={(e) =>
                updateField(
                  "username",
                  e.target.value
                )
              }
              placeholder="Username"
            />
          </div>

          {!staff && (
            <div>
              <label>Password</label>

              <input
                type="password"
                value={form.password}
                onChange={(e) =>
                  updateField(
                    "password",
                    e.target.value
                  )
                }
                placeholder="Password"
              />
            </div>
          )}

          <div>
            <label>Email Verification</label>

            <select
              value={
                form.emailVerified
                  ? "Verified"
                  : "Not Verified"
              }
              onChange={(e) =>
                updateField(
                  "emailVerified",
                  e.target.value === "Verified"
                )
              }
            >
              <option value="Not Verified">
                Not Verified
              </option>

              <option value="Verified">
                Verified
              </option>
            </select>
          </div>

          <div>
            <label>Phone Verification</label>

            <select
              value={
                form.phoneVerified
                  ? "Verified"
                  : "Not Verified"
              }
              onChange={(e) =>
                updateField(
                  "phoneVerified",
                  e.target.value === "Verified"
                )
              }
            >
              <option value="Not Verified">
                Not Verified
              </option>

              <option value="Verified">
                Verified
              </option>
            </select>
          </div>

                    <div className="section-title">
            Documents
          </div>

          <div>
            <label>CNIC Scan</label>

            <input
              type="text"
              value={form.cnicScan}
              onChange={(e) =>
                updateField(
                  "cnicScan",
                  e.target.value
                )
              }
              placeholder="CNIC document path or reference"
            />
          </div>

          <div>
            <label>Passport Scan</label>

            <input
              type="text"
              value={form.passportScan}
              onChange={(e) =>
                updateField(
                  "passportScan",
                  e.target.value
                )
              }
              placeholder="Passport document path or reference"
            />
          </div>

        </div>

        <div className="form-footer">

          <button
            type="button"
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="add-btn"
            onClick={handleSubmit}
          >
            {staff
              ? "Update Staff"
              : "Save Staff"}
          </button>

        </div>

      </div>

    </div>
  );
}